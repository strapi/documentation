#!/usr/bin/env node
//
// Validates the issue-triage agent's output before the act job publishes it:
// the decision, every string, and every edited file. Runs from a checkout of
// main and never executes anything the agent wrote.
//
// Usage:
//   node validate-output.mjs <decision.json> <candidate-docs-dir> <repo-root>
//
// <candidate-docs-dir> is the agent's copy of docusaurus/docs. Files the agent
// changed are copied into <repo-root>/docusaurus/docs only when the decision is
// create-pr and every check passes.
//
// Prints one JSON object on stdout:
//   { "decision": "...", "reason": "...", ... , "refused": "<why>" | "" }
// A create-pr that fails a check comes back as needs-writing, with `refused`
// saying why, so the maintainer still hears about the issue.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { textRuleProblem } from '../lib/text-rules.mjs';

export const LIMITS = {
  maxFiles: 3,
  maxChangedLines: 50,
  maxTitle: 80,
  maxSummary: 600,
  maxReason: 300,
  maxSlug: 50,
  maxSuggestedPages: 3,
};

export const DECISIONS = ['create-pr', 'needs-writing', 'not-docs'];
export const NOT_DOCS_KINDS = ['product', 'feature-request', 'usage-question', 'injection'];

export const DOC_PATH = /^(?!.*(?:^|\/)\.)(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9/_.-]*\.mdx?$/;
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Strings shaped like API keys or GitHub tokens. Output containing one is not
// published.
export const SECRET = /(sk-ant-[A-Za-z0-9_-]{10,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/;
// Public text (PR title, PR body) must not ping people, reference or close
// other issues, or carry links.
const PUBLIC_TEXT_FORBIDDEN = [
  [/@/, 'contains @'],
  [/#\d/, 'references an issue or PR number'],
  [/https?:|www\./i, 'contains a link'],
  [/\b(close[sd]?|fix(e[sd])?|resolve[sd]?)\b\s*:?\s*[\w./-]*#/i, 'contains a closing keyword'],
];

// Absolute and protocol-relative links, in Markdown or HTML. Relative links
// between doc pages are not matched and stay allowed.
const LINK = /\bhttps?:\/\/[^\s)<>"'`\]]+|(?:\]\(|href=["']?)\/\/[^\s)<>"'`]+/gi;

// Links present in the agent's version of a page but not in the original.
// Moving or keeping an existing link is fine; adding one is not, because a
// link is the one thing in a docs edit that can send readers somewhere else.
export function newLinks(original, edited) {
  const before = new Set(original.match(LINK) ?? []);
  return [...new Set(edited.match(LINK) ?? [])].filter((l) => !before.has(l));
}

export function stripControl(s, { keepNewlines = false } = {}) {
  const re = keepNewlines ? /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g
                          : /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g;
  return s.replace(re, keepNewlines ? '' : ' ');
}

function str(value) {
  return typeof value === 'string' ? value : '';
}

export function publicTextProblem(text) {
  for (const [re, why] of PUBLIC_TEXT_FORBIDDEN) {
    if (re.test(text)) return why;
  }
  return '';
}

// Branch prefix follows the repo convention: cms/ or cloud/ when every file is
// in that tree, repo/ otherwise.
export function branchPrefix(files) {
  if (files.every((f) => f.startsWith('cms/'))) return 'cms';
  if (files.every((f) => f.startsWith('cloud/'))) return 'cloud';
  return 'repo';
}

// Checks the shape of the decision. Returns { decision, errors } where
// `decision` holds only sanitized fields.
export function validateDecision(raw) {
  const errors = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { decision: null, errors: ['decision is not a JSON object'] };
  }

  const decision = str(raw.decision);
  if (!DECISIONS.includes(decision)) {
    return { decision: null, errors: [`unknown decision: ${JSON.stringify(raw.decision)}`] };
  }

  const out = {
    decision,
    reason: stripControl(str(raw.reason)).trim().slice(0, LIMITS.maxReason) || 'no reason given',
    not_docs_kind: '',
    files: [],
    suggested_pages: [],
    title: '',
    summary: '',
    branch: '',
  };

  if (decision === 'not-docs') {
    const kind = str(raw.not_docs_kind);
    if (!NOT_DOCS_KINDS.includes(kind)) errors.push(`invalid not_docs_kind: ${JSON.stringify(raw.not_docs_kind)}`);
    out.not_docs_kind = kind;
  }

  if (decision === 'needs-writing') {
    const pages = Array.isArray(raw.suggested_pages) ? raw.suggested_pages : [];
    out.suggested_pages = pages
      .filter((p) => typeof p === 'string' && DOC_PATH.test(p.replace(/^docusaurus\/docs\//, '')))
      .slice(0, LIMITS.maxSuggestedPages);
  }

  if (decision === 'create-pr') {
    const files = Array.isArray(raw.files) ? raw.files : [];
    if (files.length === 0) errors.push('no files listed');
    if (files.length > LIMITS.maxFiles) errors.push(`${files.length} files listed, at most ${LIMITS.maxFiles} allowed`);
    for (const f of files) {
      if (typeof f !== 'string' || !DOC_PATH.test(f)) errors.push(`invalid file path: ${JSON.stringify(f)}`);
    }
    out.files = [...new Set(files.filter((f) => typeof f === 'string'))];

    const title = stripControl(str(raw.title)).trim();
    if (!title) errors.push('empty title');
    if (title.length > LIMITS.maxTitle) errors.push(`title longer than ${LIMITS.maxTitle} characters`);
    if (title.startsWith('-')) errors.push('title starts with -');
    const titleProblem = publicTextProblem(title);
    if (titleProblem) errors.push(`title ${titleProblem}`);
    out.title = title;

    const summary = stripControl(str(raw.summary), { keepNewlines: true }).trim();
    if (!summary.startsWith('This PR')) errors.push('summary does not start with "This PR"');
    if (summary.length > LIMITS.maxSummary) errors.push(`summary longer than ${LIMITS.maxSummary} characters`);
    const summaryProblem = publicTextProblem(summary);
    if (summaryProblem) errors.push(`summary ${summaryProblem}`);
    out.summary = summary;

    const slug = str(raw.branch_slug);
    if (!SLUG.test(slug) || slug.length > LIMITS.maxSlug) errors.push(`invalid branch_slug: ${JSON.stringify(raw.branch_slug)}`);
    if (errors.length === 0) out.branch = `${branchPrefix(out.files)}/${slug}`;
  }

  return { decision: out, errors };
}

export function walk(dir, base = dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(base, full).split(path.sep).join('/');
    if (entry.isSymbolicLink()) {
      acc.push({ rel, kind: 'symlink' });
    } else if (entry.isDirectory()) {
      walk(full, base, acc);
    } else if (entry.isFile()) {
      acc.push({ rel, kind: 'file' });
    } else {
      acc.push({ rel, kind: 'other' });
    }
  }
  return acc;
}

// Compares the agent's copy of the docs with the trusted checkout. Returns the
// files whose content differs, or errors for anything that is not a plain edit
// of an existing page. Files missing from the candidate are ignored: the agent
// has no tool that deletes, and nothing missing is ever applied.
export function diffCandidate(candidateDir, docsDir) {
  const errors = [];
  const changed = [];
  if (!fs.existsSync(candidateDir)) return { changed, errors: ['agent output has no docs directory'] };

  for (const { rel, kind } of walk(candidateDir)) {
    if (kind !== 'file') {
      errors.push(`${rel} is a ${kind}, not a regular file`);
      continue;
    }
    const target = path.join(docsDir, rel);
    if (!fs.existsSync(target)) {
      errors.push(`${rel} is a new file; only existing pages can be edited`);
      continue;
    }
    const a = fs.readFileSync(path.join(candidateDir, rel));
    const b = fs.readFileSync(target);
    if (!a.equals(b)) changed.push(rel);
  }
  return { changed: changed.sort(), errors };
}

function countChangedLines(repoRoot, files) {
  const out = execFileSync(
    'git',
    ['diff', '--numstat', '--no-ext-diff', '--no-textconv', '--', ...files.map((f) => `docusaurus/docs/${f}`)],
    { cwd: repoRoot, encoding: 'utf8' },
  );
  let total = 0;
  for (const line of out.trim().split('\n').filter(Boolean)) {
    const [add, del] = line.split('\t');
    if (add === '-' || del === '-') return Infinity; // binary
    total += Number(add) + Number(del);
  }
  return total;
}

// Full check. Mutates <repo-root>/docusaurus/docs only for an accepted create-pr.
export function validate({ rawText, candidateDir, repoRoot }) {
  if (SECRET.test(rawText)) {
    return { result: null, fatal: 'agent output contains something shaped like a credential; nothing published' };
  }

  let raw;
  try {
    raw = JSON.parse(rawText);
  } catch {
    return { result: null, fatal: 'agent output is not valid JSON' };
  }

  const { decision, errors } = validateDecision(raw);
  if (!decision) return { result: null, fatal: errors.join('; ') };

  const refuse = (why) => ({
    result: {
      ...decision,
      decision: 'needs-writing',
      files: [],
      title: '',
      summary: '',
      branch: '',
      suggested_pages: decision.files.slice(0, LIMITS.maxSuggestedPages),
      refused: why,
    },
    fatal: '',
  });

  if (decision.decision === 'not-docs' && errors.length) return { result: null, fatal: errors.join('; ') };
  if (decision.decision !== 'create-pr') return { result: { ...decision, refused: '' }, fatal: '' };
  if (errors.length) return refuse(errors.join('; '));

  const docsDir = path.join(repoRoot, 'docusaurus', 'docs');
  const { changed, errors: diffErrors } = diffCandidate(candidateDir, docsDir);
  if (diffErrors.length) return refuse(diffErrors.join('; '));

  for (const rel of changed) {
    const edited = fs.readFileSync(path.join(candidateDir, rel), 'utf8');
    if (SECRET.test(edited)) {
      return { result: null, fatal: `${rel} contains something shaped like a credential; nothing published` };
    }
    const added = newLinks(fs.readFileSync(path.join(docsDir, rel), 'utf8'), edited);
    if (added.length) return refuse(`${rel} adds links not in the original page: ${added.join(', ')}`);
    const problem = textRuleProblem(path.join(docsDir, rel), path.join(candidateDir, rel));
    if (problem) return refuse(`${rel} ${problem}`);
  }

  const listed = [...decision.files].sort();
  if (changed.length === 0) return refuse('the agent chose create-pr but changed no file');
  if (JSON.stringify(changed) !== JSON.stringify(listed)) {
    return refuse(`files changed (${changed.join(', ')}) differ from files listed (${listed.join(', ')})`);
  }

  for (const rel of changed) {
    fs.copyFileSync(path.join(candidateDir, rel), path.join(docsDir, rel));
  }
  const lines = countChangedLines(repoRoot, changed);
  if (lines > LIMITS.maxChangedLines) {
    execFileSync('git', ['checkout', '--', ...changed.map((f) => `docusaurus/docs/${f}`)], { cwd: repoRoot });
    return refuse(`${lines} changed lines, at most ${LIMITS.maxChangedLines} allowed`);
  }

  return { result: { ...decision, refused: '' }, fatal: '' };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [decisionFile, candidateDir, repoRoot] = process.argv.slice(2);
  if (!decisionFile || !candidateDir || !repoRoot) {
    console.error('usage: validate-output.mjs <decision.json> <candidate-docs-dir> <repo-root>');
    process.exit(2);
  }
  const rawText = fs.existsSync(decisionFile) ? fs.readFileSync(decisionFile, 'utf8') : '';
  if (!rawText.trim()) {
    console.log(JSON.stringify({ fatal: 'the agent returned no decision' }));
    process.exit(0);
  }
  const { result, fatal } = validate({ rawText, candidateDir, repoRoot });
  console.log(JSON.stringify(fatal ? { fatal } : result));
}
