#!/usr/bin/env node
//
// Validates one self-healing draft before the publish job opens its PR: the
// agent's answer and the docs files it changed or created. Runs from a
// checkout of main and never executes anything the agent wrote.
//
// Usage:
//   node validate-draft.mjs <draft.json> <candidate-docs-dir> <repo-root> <source-pr-number>
//
// <candidate-docs-dir> is the agent's copy of docusaurus/docs. Accepted files
// are copied into <repo-root>/docusaurus/docs; nothing is copied otherwise.
//
// Prints one JSON object on stdout:
//   { "status": "ok" | "refused" | "error", "number": N, "title": "...",
//     "summary": "...", "branch": "...", "files": [...], "preview_url": "...",
//     "slug_length": N, "reason": "..." }
// `error` is the agent reporting it could not draft; `refused` is a draft
// that failed a check here.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  DOC_PATH,
  SLUG,
  SECRET,
  stripControl,
  publicTextProblem,
  branchPrefix,
  walk,
} from '../issue-triage/validate-output.mjs';
import { textRuleProblem } from '../lib/text-rules.mjs';

export const LIMITS = {
  maxFiles: 10,
  maxChangedLines: 1500,
  maxTitle: 80,
  maxSummary: 1500,
  maxSlug: 50,
  maxNotes: 1000,
  // Vercel truncates preview hosts whose branch slug is longer than this.
  vercelSlug: 35,
};

const str = (v) => (typeof v === 'string' ? v : '');

// Compares the agent's copy of the docs with the trusted checkout. New pages
// are allowed (create_page targets); anything that is not a regular Markdown
// file under the docs tree is refused. Files missing from the candidate are
// ignored: nothing missing is ever applied.
export function diffDocs(candidateDir, docsDir) {
  const errors = [];
  const changed = [];
  const created = [];
  if (!fs.existsSync(candidateDir)) return { changed, created, errors: ['draft has no docs directory'] };

  for (const { rel, kind } of walk(candidateDir)) {
    if (kind !== 'file') {
      errors.push(`${rel} is a ${kind}, not a regular file`);
      continue;
    }
    const target = path.join(docsDir, rel);
    const exists = fs.existsSync(target);
    if (exists && fs.readFileSync(path.join(candidateDir, rel)).equals(fs.readFileSync(target))) continue;
    if (!DOC_PATH.test(rel)) {
      errors.push(`${rel} is not a Markdown page path`);
      continue;
    }
    (exists ? changed : created).push(rel);
  }
  return { changed: changed.sort(), created: created.sort(), errors };
}

export function previewUrl(branch, files, created) {
  const slug = branch.replace(/\//g, '-');
  const primary = created[0] ?? files[0];
  const page = primary ? `/${primary.replace(/\.mdx?$/, '')}` : '';
  return {
    preview_url: page ? `https://documentation-git-${slug}-strapijs.vercel.app${page}` : '',
    slug_length: slug.length,
  };
}

function countLines(repoRoot, changed, created, docsDir) {
  let total = 0;
  if (changed.length) {
    const out = execFileSync(
      'git',
      ['diff', '--numstat', '--no-ext-diff', '--no-textconv', '--', ...changed.map((f) => `docusaurus/docs/${f}`)],
      { cwd: repoRoot, encoding: 'utf8' },
    );
    for (const line of out.trim().split('\n').filter(Boolean)) {
      const [add, del] = line.split('\t');
      if (add === '-' || del === '-') return Infinity;
      total += Number(add) + Number(del);
    }
  }
  for (const rel of created) {
    total += fs.readFileSync(path.join(docsDir, rel), 'utf8').split('\n').length;
  }
  return total;
}

export function validateDraft({ rawText, candidateDir, repoRoot, number }) {
  const base = { number, title: '', summary: '', branch: '', files: [], preview_url: '', slug_length: 0 };
  const result = (status, reason, extra = {}) => ({ ...base, ...extra, status, reason });

  if (!Number.isInteger(number) || number <= 0) return result('refused', 'invalid source PR number');
  if (!rawText.trim()) return result('error', 'the drafter returned no answer');
  if (SECRET.test(rawText)) return result('refused', 'draft contains something shaped like a credential');

  let raw;
  try {
    raw = JSON.parse(rawText);
  } catch {
    return result('refused', 'draft answer is not valid JSON');
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result('refused', 'draft answer is not an object');

  if (raw.status === 'error') {
    return result('error', stripControl(str(raw.error)).trim().slice(0, LIMITS.maxNotes) || 'the drafter reported an error');
  }
  if (raw.status !== 'drafted') return result('refused', `unknown status ${JSON.stringify(raw.status)}`);

  const errors = [];
  const title = stripControl(str(raw.title)).trim();
  if (!title) errors.push('empty title');
  if (title.length > LIMITS.maxTitle) errors.push(`title longer than ${LIMITS.maxTitle} characters`);
  if (title.startsWith('-')) errors.push('title starts with -');
  const titleProblem = publicTextProblem(title);
  if (titleProblem) errors.push(`title ${titleProblem}`);

  const summary = stripControl(str(raw.summary), { keepNewlines: true }).trim();
  if (!summary.startsWith('This PR')) errors.push('summary does not start with "This PR"');
  if (summary.length > LIMITS.maxSummary) errors.push(`summary longer than ${LIMITS.maxSummary} characters`);
  const summaryProblem = publicTextProblem(summary);
  if (summaryProblem) errors.push(`summary ${summaryProblem}`);

  const slug = str(raw.branch_slug);
  if (!SLUG.test(slug) || slug.length > LIMITS.maxSlug) errors.push(`invalid branch_slug: ${JSON.stringify(raw.branch_slug)}`);

  const listed = Array.isArray(raw.files) ? raw.files : [];
  for (const f of listed) {
    if (typeof f !== 'string' || !DOC_PATH.test(f)) errors.push(`invalid file path: ${JSON.stringify(f)}`);
  }
  if (errors.length) return result('refused', errors.join('; '));

  const docsDir = path.join(repoRoot, 'docusaurus', 'docs');
  const { changed, created, errors: diffErrors } = diffDocs(candidateDir, docsDir);
  if (diffErrors.length) return result('refused', diffErrors.join('; '));

  const files = [...changed, ...created].sort();
  if (files.length === 0) return result('refused', 'the drafter reported a draft but changed no file');
  if (files.length > LIMITS.maxFiles) return result('refused', `${files.length} files changed, at most ${LIMITS.maxFiles} allowed`);
  const listedSorted = [...new Set(listed)].sort();
  if (JSON.stringify(files) !== JSON.stringify(listedSorted)) {
    return result('refused', `files changed (${files.join(', ')}) differ from files listed (${listedSorted.join(', ')})`);
  }

  for (const rel of files) {
    if (SECRET.test(fs.readFileSync(path.join(candidateDir, rel), 'utf8'))) {
      return result('refused', `${rel} contains something shaped like a credential`);
    }
  }

  for (const rel of files) {
    const original = changed.includes(rel) ? path.join(docsDir, rel) : null;
    const problem = textRuleProblem(original, path.join(candidateDir, rel));
    if (problem) return result('refused', `${rel} ${problem}`);
  }

  for (const rel of files) {
    fs.mkdirSync(path.dirname(path.join(docsDir, rel)), { recursive: true });
    fs.copyFileSync(path.join(candidateDir, rel), path.join(docsDir, rel));
  }
  const lines = countLines(repoRoot, changed, created, docsDir);
  if (lines > LIMITS.maxChangedLines) {
    if (changed.length) execFileSync('git', ['checkout', '--', ...changed.map((f) => `docusaurus/docs/${f}`)], { cwd: repoRoot });
    for (const rel of created) fs.rmSync(path.join(docsDir, rel));
    return result('refused', `${lines} changed lines, at most ${LIMITS.maxChangedLines} allowed`);
  }

  const branch = `${branchPrefix(files)}/${slug}`;
  return result('ok', '', { title, summary, branch, files, ...previewUrl(branch, files, created) });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [draftFile, candidateDir, repoRoot, numberArg] = process.argv.slice(2);
  if (!draftFile || !candidateDir || !repoRoot || !numberArg) {
    console.error('usage: validate-draft.mjs <draft.json> <candidate-docs-dir> <repo-root> <source-pr-number>');
    process.exit(2);
  }
  const rawText = fs.existsSync(draftFile) ? fs.readFileSync(draftFile, 'utf8') : '';
  const number = /^\d+$/.test(numberArg) ? Number(numberArg) : NaN;
  console.log(JSON.stringify(validateDraft({ rawText, candidateDir, repoRoot, number })));
}
