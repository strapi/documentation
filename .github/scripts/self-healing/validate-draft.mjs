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
// that is unsafe to publish. Anything else is normalized rather than refused:
// the PR is reviewed, and the auto-merge gate runs its own checks.

import fs from 'node:fs';
import path from 'node:path';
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
  maxTitle: 80,
  maxSummary: 1500,
  maxSlug: 50,
  maxNotes: 1000,
  // Vercel truncates preview hosts whose branch slug is longer than this.
  vercelSlug: 35,
};

const str = (v) => (typeof v === 'string' ? v : '');

// PR titles and bodies must not ping people, reference or close issues, or
// carry links: the offending characters are dropped.
export function neutralize(text) {
  return text
    .replace(/https?:\/\/\S*|www\.\S*/gi, '')
    .replace(/https?:/gi, '')
    .replace(/@/g, '')
    .replace(/#(?=\d)/g, '')
    .replace(/[ \t]{2,}/g, ' ');
}

export function toSlug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, LIMITS.maxSlug).replace(/^-+|-+$/g, '');
}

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

  const title =
    neutralize(stripControl(str(raw.title)))
      .replace(/^[\s-]+/, '')
      .slice(0, LIMITS.maxTitle)
      .trim() || `Update the docs for strapi/strapi PR ${number}`;
  const summary =
    neutralize(stripControl(str(raw.summary), { keepNewlines: true }))
      .slice(0, LIMITS.maxSummary)
      .trim() || 'This PR updates the docs.';
  if (publicTextProblem(title) || publicTextProblem(summary)) {
    return result('refused', 'title or summary still pings, links or references issues');
  }

  const slug = toSlug(str(raw.branch_slug)) || toSlug(title) || `strapi-pr-${number}`;
  if (!SLUG.test(slug)) return result('refused', `invalid branch slug: ${JSON.stringify(slug)}`);

  const docsDir = path.join(repoRoot, 'docusaurus', 'docs');
  const { changed, created, errors: diffErrors } = diffDocs(candidateDir, docsDir);
  if (diffErrors.length) return result('refused', diffErrors.join('; '));

  // The files actually changed are published, whatever the answer lists.
  const files = [...changed, ...created].sort();
  if (files.length === 0) return result('error', 'the drafter reported a draft but changed no file');

  for (const rel of files) {
    if (SECRET.test(fs.readFileSync(path.join(candidateDir, rel), 'utf8'))) {
      return result('refused', `${rel} contains something shaped like a credential`);
    }
  }

  // Only text MDX would run is refused here. External links are left to the
  // reviewer and to the auto-merge gate.
  for (const rel of files) {
    const original = changed.includes(rel) ? path.join(docsDir, rel) : null;
    const problem = textRuleProblem(original, path.join(candidateDir, rel), { links: false, emptyBraces: true });
    if (problem) return result('refused', `${rel} ${problem}`);
  }

  for (const rel of files) {
    fs.mkdirSync(path.dirname(path.join(docsDir, rel)), { recursive: true });
    fs.copyFileSync(path.join(candidateDir, rel), path.join(docsDir, rel));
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
