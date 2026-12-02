// Run with: node --test '.github/scripts/issue-triage/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { validate, validateDecision, branchPrefix } from './validate-output.mjs';
import { textRuleProblem } from '../lib/text-rules.mjs';

const PAGE = 'cms/features/sample.md';
const ORIGINAL = '# Sample\n\nLine one.\nLine two.\n';

// A throwaway git repo with one doc page, and a candidate copy of its docs.
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'triage-validate-'));
  const repo = path.join(root, 'repo');
  const docs = path.join(repo, 'docusaurus', 'docs');
  fs.mkdirSync(path.join(docs, 'cms', 'features'), { recursive: true });
  fs.writeFileSync(path.join(docs, PAGE), ORIGINAL);
  const git = (...args) => execFileSync('git', args, { cwd: repo, stdio: 'pipe' });
  git('init', '-q');
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'add', '.');
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'init');
  const candidate = path.join(root, 'candidate');
  fs.cpSync(docs, candidate, { recursive: true });
  return { repo, docs, candidate };
}

function createPr(overrides = {}) {
  return {
    decision: 'create-pr',
    reason: 'Missing note',
    files: [PAGE],
    title: 'Document the sample option',
    summary: 'This PR adds the missing note about the sample option.',
    branch_slug: 'document-sample-option',
    ...overrides,
  };
}

test('accepts a small edit and applies it to the trusted checkout', () => {
  const { repo, docs, candidate } = fixture();
  fs.writeFileSync(path.join(candidate, PAGE), ORIGINAL + 'Line three.\n');
  const { result, fatal } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(fatal, '');
  assert.equal(result.decision, 'create-pr');
  assert.equal(result.branch, 'cms/document-sample-option');
  assert.equal(result.refused, '');
  assert.equal(fs.readFileSync(path.join(docs, PAGE), 'utf8'), ORIGINAL + 'Line three.\n');
});

test('refuses a new file', () => {
  const { repo, docs, candidate } = fixture();
  fs.writeFileSync(path.join(candidate, 'cms', 'features', 'new.md'), 'x\n');
  const { result } = validate({ rawText: JSON.stringify(createPr({ files: ['cms/features/new.md'] })), candidateDir: candidate, repoRoot: repo });
  assert.equal(result.decision, 'needs-writing');
  assert.match(result.refused, /new file/);
  assert.equal(fs.existsSync(path.join(docs, 'cms', 'features', 'new.md')), false);
});

test('refuses a symlink in the agent output', () => {
  const { repo, candidate } = fixture();
  fs.symlinkSync('target.md', path.join(candidate, 'cms', 'link.md'));
  const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(result.decision, 'needs-writing');
  assert.match(result.refused, /symlink/);
});

test('refuses an edit to a file the decision does not list', () => {
  const { repo, docs, candidate } = fixture();
  fs.mkdirSync(path.join(candidate, 'cloud'), { recursive: true });
  fs.mkdirSync(path.join(docs, 'cloud'), { recursive: true });
  fs.writeFileSync(path.join(docs, 'cloud', 'other.md'), 'a\n');
  fs.writeFileSync(path.join(candidate, 'cloud', 'other.md'), 'b\n');
  fs.writeFileSync(path.join(candidate, PAGE), ORIGINAL + 'x\n');
  const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(result.decision, 'needs-writing');
  assert.match(result.refused, /differ from files listed/);
  assert.equal(fs.readFileSync(path.join(docs, PAGE), 'utf8'), ORIGINAL);
});

test('refuses more than 50 changed lines and leaves the checkout clean', () => {
  const { repo, docs, candidate } = fixture();
  fs.writeFileSync(path.join(candidate, PAGE), ORIGINAL + 'x\n'.repeat(51));
  const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(result.decision, 'needs-writing');
  assert.match(result.refused, /51 changed lines/);
  assert.equal(fs.readFileSync(path.join(docs, PAGE), 'utf8'), ORIGINAL);
});

test('refuses an edit that adds a link, in any form', () => {
  for (const link of ['https://example.com/x', '[docs](http://example.com)', '<a href="//example.com">x</a>', '[x](//example.com)']) {
    const { repo, docs, candidate } = fixture();
    fs.writeFileSync(path.join(candidate, PAGE), ORIGINAL + `See ${link}.\n`);
    const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
    assert.equal(result.decision, 'needs-writing', link);
    assert.match(result.refused, /adds links/, link);
    assert.equal(fs.readFileSync(path.join(docs, PAGE), 'utf8'), ORIGINAL, link);
  }
});

test('accepts an edit that keeps an existing link or adds a relative one', () => {
  const { repo, docs, candidate } = fixture();
  const withLink = '# Sample\n\nSee https://docs.strapi.io/cms/quick-start.\nLine two.\n';
  fs.writeFileSync(path.join(docs, PAGE), withLink);
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qam', 'link'], { cwd: repo });
  fs.writeFileSync(path.join(candidate, PAGE), withLink.replace('Line two.', 'Line two, see [setup](/cms/setup) and https://docs.strapi.io/cms/quick-start.'));
  const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(result.decision, 'create-pr', result.refused);
});

test('refuses an edit that fails the auto-merge text rules', () => {
  for (const [line, why] of [
    ['Set it to {count}.', /MDX would run.*braces/],
    ['<script>alert(1)</script>', /MDX would run.*tag/],
    ['[x](javascript:alert(1))', /MDX would run.*script URL/],
    ['<span onclick="x()">x</span>', /MDX would run.*event handler/],
  ]) {
    const { repo, docs, candidate } = fixture();
    fs.writeFileSync(path.join(candidate, PAGE), ORIGINAL + line + '\n');
    const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
    assert.equal(result.decision, 'needs-writing', line);
    assert.match(result.refused, why, line);
    assert.equal(fs.readFileSync(path.join(docs, PAGE), 'utf8'), ORIGINAL, line);
  }
});

test('refuses an added external link', () => {
  const { repo, candidate } = fixture();
  fs.writeFileSync(path.join(candidate, PAGE), ORIGINAL + 'See https://strapi.io.example.org/x.\n');
  const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(result.decision, 'needs-writing');
  assert.match(result.refused, /adds links|external link/);
});

test('accepts plain Markdown, code, and heading IDs under the text rules', () => {
  const { repo, candidate } = fixture();
  const added = [
    '## Options {#options}',
    'Use `{ "a": 1 }` and **bold** text.',
    '```js',
    'const x = { onclick: 1 }; // see https://example.com',
    '```',
  ].join('\n');
  fs.writeFileSync(path.join(candidate, PAGE), ORIGINAL + added + '\n');
  const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(result.decision, 'needs-writing');
  // Rejected for the new link only (issue triage adds no links), not for MDX.
  assert.match(result.refused, /adds links/);
  assert.doesNotMatch(result.refused, /MDX/);

  const g = fixture();
  fs.writeFileSync(path.join(g.candidate, PAGE), ORIGINAL + added.replace(' // see https://example.com', '') + '\n');
  const ok = validate({ rawText: JSON.stringify(createPr()), candidateDir: g.candidate, repoRoot: g.repo });
  assert.equal(ok.result.decision, 'create-pr', ok.result.refused);
});

test('refuses an edit with a NUL byte or invalid UTF-8', () => {
  for (const [tail, why] of [
    [Buffer.from('<script>x</script>\0\n'), /NUL byte/],
    [Buffer.from([0x3c, 0x73, 0xff, 0x0a]), /not valid UTF-8/],
  ]) {
    const { repo, docs, candidate } = fixture();
    fs.writeFileSync(path.join(candidate, PAGE), Buffer.concat([Buffer.from(ORIGINAL), tail]));
    const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
    assert.equal(result.decision, 'needs-writing');
    assert.match(result.refused, why);
    assert.equal(fs.readFileSync(path.join(docs, PAGE), 'utf8'), ORIGINAL);
  }
});

test('text rules check every line of a new page without calling git', () => {
  const { candidate } = fixture();
  const page = path.join(candidate, 'cms', 'new.md');
  fs.writeFileSync(page, '# New\n\n<script>alert(1)</script>\n');
  const savedPath = process.env.PATH;
  process.env.PATH = '';
  try {
    assert.match(textRuleProblem(null, page), /MDX would run.*tag/);
  } finally {
    process.env.PATH = savedPath;
  }
});

test('refuses create-pr with no change', () => {
  const { repo, candidate } = fixture();
  const { result } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(result.decision, 'needs-writing');
  assert.match(result.refused, /changed no file/);
});

test('publishes nothing when a credential shows up in the decision', () => {
  const { repo, candidate } = fixture();
  const raw = JSON.stringify(createPr({ reason: 'sk-ant-api03-abcdefghijklmnop' }));
  const { result, fatal } = validate({ rawText: raw, candidateDir: candidate, repoRoot: repo });
  assert.equal(result, null);
  assert.match(fatal, /credential/);
});

test('publishes nothing when a credential shows up in an edited page', () => {
  const { repo, docs, candidate } = fixture();
  fs.writeFileSync(path.join(candidate, PAGE), ORIGINAL + 'ghp_' + 'a'.repeat(36) + '\n');
  const { result, fatal } = validate({ rawText: JSON.stringify(createPr()), candidateDir: candidate, repoRoot: repo });
  assert.equal(result, null);
  assert.match(fatal, /credential/);
  assert.equal(fs.readFileSync(path.join(docs, PAGE), 'utf8'), ORIGINAL);
});

test('rejects public text that pings, links, or closes other issues', () => {
  for (const [field, value, why] of [
    ['title', 'Ping @someone', /@/],
    ['title', 'Fix see #12', /issue or PR number/],
    ['summary', 'This PR fixes it, see https://example.com', /link/],
    ['summary', 'This PR closes strapi/strapi#1', /issue or PR number|closing keyword/],
  ]) {
    const { errors } = validateDecision(createPr({ [field]: value }));
    assert.ok(errors.some((e) => why.test(e)), `${field}=${value} -> ${errors.join('; ')}`);
  }
});

test('rejects path traversal and hidden files', () => {
  for (const f of ['../../.github/workflows/x.md', '/etc/passwd.md', 'cms/.hidden.md', 'cms/x.js']) {
    const { errors } = validateDecision(createPr({ files: [f] }));
    assert.ok(errors.some((e) => e.startsWith('invalid file path')), f);
  }
});

test('rejects unsafe branch slugs', () => {
  for (const slug of ['Main', '../main', 'a/b', '-x', 'x'.repeat(51)]) {
    const { errors } = validateDecision(createPr({ branch_slug: slug }));
    assert.ok(errors.some((e) => e.startsWith('invalid branch_slug')), slug);
  }
});

test('not-docs needs a known kind', () => {
  assert.deepEqual(validateDecision({ decision: 'not-docs', reason: 'r', not_docs_kind: 'product' }).errors, []);
  assert.ok(validateDecision({ decision: 'not-docs', reason: 'r', not_docs_kind: 'close-it' }).errors.length);
});

test('unknown decisions and non-JSON are fatal', () => {
  const { repo, candidate } = fixture();
  assert.match(validate({ rawText: '{"decision":"merge"}', candidateDir: candidate, repoRoot: repo }).fatal, /unknown decision/);
  assert.match(validate({ rawText: 'nope', candidateDir: candidate, repoRoot: repo }).fatal, /not valid JSON/);
});

test('branch prefix follows the docs tree', () => {
  assert.equal(branchPrefix(['cms/a.md', 'cms/b.md']), 'cms');
  assert.equal(branchPrefix(['cloud/a.md']), 'cloud');
  assert.equal(branchPrefix(['cms/a.md', 'cloud/b.md']), 'repo');
});
