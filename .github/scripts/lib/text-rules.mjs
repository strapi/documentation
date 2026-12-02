// Shared text rules used by the validators. Mirrors check-no-executable-mdx.sh
// and check-no-external-links.sh in ../automerge.

import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

// [.] rather than \. for the same reason as in check-no-external-links.sh.
export const DEFAULT_ALLOWED_LINK_HOSTS =
  'strapi[.]io|docs[.]strapi[.]io|github[.]com/strapi|market[.]strapi[.]io|cloud[.]strapi[.]io';

const SPACE = '[ \\t\\n\\v\\f\\r]'; // awk [[:space:]]
const URL = /(https?:|\/\/)[^\] ")><'`]+/g;

function allowedLink(allowed) {
  return new RegExp(`^(https?:)?//(www[.])?(${allowed})(:[0-9]+)?([/?#]|$)`);
}

// URLs on the given lines that are not on an allowed host, lowercased.
export function externalLinks(lines, allowed = process.env.AUTOMERGE_ALLOWED_LINK_HOSTS || DEFAULT_ALLOWED_LINK_HOSTS) {
  const ok = allowedLink(allowed);
  const found = [];
  for (const line of lines) {
    for (const [match] of line.toLowerCase().matchAll(URL)) {
      const url = match.replace(/[.,;:!?]+$/, '');
      if (!ok.test(url)) found.push(url);
    }
  }
  return found;
}

const LEADING_SPACE = new RegExp(`^${SPACE}+`);
const HEADING_ID = new RegExp(`${SPACE}*\\{#[A-Za-z0-9_-]+\\}${SPACE}*$`);
const TAG = new RegExp(`<(script|iframe|object|embed|style)(${SPACE}|[>/]|$)`);
const HANDLER = new RegExp(`<[a-z][^>]*${SPACE}on[a-z]+${SPACE}*=`);
const EMPTY_BRACES = new RegExp(`\\{${SPACE}*\\}`, 'g');

// Lines MDX would treat as more than text, among the 1-based line numbers in
// `added`. Fences are tracked over the whole content. `emptyBraces` lets
// `{ }` through: an empty expression renders nothing.
export function executableMdx(content, added, { emptyBraces = false } = {}) {
  const hits = [];
  let inFence = false;
  content.split('\n').forEach((raw, i) => {
    const probe = raw.replace(LEADING_SPACE, '');
    if (/^(```|~~~)/.test(probe)) {
      inFence = !inFence;
      return;
    }
    if (inFence || !added.has(i + 1)) return;

    // Inline code is rendered as text; heading IDs are not code.
    let line = raw.replace(/`[^`]*`/g, '');
    if (probe.startsWith('#')) line = line.replace(HEADING_ID, '');
    if (emptyBraces) line = line.replace(EMPTY_BRACES, '');
    const lower = line.toLowerCase();

    if (/[{}]/.test(line)) hits.push(`braces: ${probe}`);
    else if (TAG.test(lower)) hits.push(`tag: ${probe}`);
    else if (/(javascript|vbscript):|data:text\/html/.test(lower)) hits.push(`script URL: ${probe}`);
    else if (HANDLER.test(lower)) hits.push(`event handler: ${probe}`);
  });
  return hits;
}

// 1-based line numbers, in `editedPath`, of the lines a diff from
// `originalPath` adds, or null when git did not produce a line diff.
export function addedLineNumbers(originalPath, editedPath) {
  let out = '';
  try {
    execFileSync(
      'git',
      ['diff', '--no-index', '--no-color', '--no-ext-diff', '--no-textconv', '-U0', '--', originalPath, editedPath],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
    return new Set(); // exit 0: identical
  } catch (err) {
    if (err.status !== 1) throw err; // 1 means the files differ
    out = err.stdout;
  }
  const added = new Set();
  let n = null;
  for (const line of out.split('\n')) {
    const hunk = line.match(/^@@ -\S+ \+(\d+)/);
    if (hunk) n = Number(hunk[1]);
    else if (n === null) {
      if (/^Binary files /.test(line)) return null;
    } else if (line.startsWith('+')) added.add(n++);
    else if (line.startsWith(' ')) n++;
  }
  return n === null ? null : added;
}

// The file as text, or why it is not: a NUL byte or invalid UTF-8.
export function readText(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.includes(0)) return { text: null, problem: 'contains a NUL byte' };
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), problem: '' };
  } catch {
    return { text: null, problem: 'is not valid UTF-8' };
  }
}

// Why the edit from `originalPath` (null for a new file) to `editedPath` would
// fail the auto-merge text rules, or '' when it would not. `links: false`
// skips the external link rule; `emptyBraces` is passed to executableMdx.
export function textRuleProblem(originalPath, editedPath, { links = true, emptyBraces = false } = {}) {
  const { text: content, problem } = readText(editedPath);
  if (problem) return problem;
  const lines = content.split('\n');

  let added;
  if (originalPath === null) {
    added = new Set(lines.map((_, i) => i + 1));
  } else {
    added = addedLineNumbers(originalPath, editedPath);
    if (added === null) return 'could not be compared line by line with the original';
  }
  if (added.size === 0) return '';

  const mdx = executableMdx(content, added, { emptyBraces });
  if (mdx.length) return `adds ${mdx.length} line(s) MDX would run, first: ${mdx[0].slice(0, 80)}`;

  if (!links) return '';
  const found = externalLinks([...added].map((n) => lines[n - 1] ?? ''));
  if (found.length) return `adds ${found.length} external link(s), first: ${found[0]}`;

  return '';
}
