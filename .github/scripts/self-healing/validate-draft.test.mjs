// Run with: node --test '.github/scripts/self-healing/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { validateDraft, previewUrl } from './validate-draft.mjs';

const PAGE = 'cms/features/sample.md';
const ORIGINAL = '# Sample\n\nLine one.\n';

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'self-healing-validate-'));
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

function drafted(overrides = {}) {
  return JSON.stringify({
    status: 'drafted',
    title: 'Add the sample option to the features page',
    summary: 'This PR adds the sample option to the features page.',
    branch_slug: 'add-sample-option',
    files: [PAGE],
    ...overrides,
  });
}

const run = (f, rawText, number = 27436) => validateDraft({ rawText, candidateDir: f.candidate, repoRoot: f.repo, number });

test('accepts an edit to an existing page and applies it', () => {
  const f = fixture();
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + 'Line two.\n');
  const r = run(f, drafted());
  assert.equal(r.status, 'ok', r.reason);
  assert.equal(r.branch, 'cms/add-sample-option');
  assert.equal(r.preview_url, 'https://documentation-git-cms-add-sample-option-strapijs.vercel.app/cms/features/sample');
  assert.equal(fs.readFileSync(path.join(f.docs, PAGE), 'utf8'), ORIGINAL + 'Line two.\n');
});

test('accepts a new page in a new directory and previews it first', () => {
  const f = fixture();
  const page = 'cms/new-area/new-page.md';
  fs.mkdirSync(path.join(f.candidate, 'cms', 'new-area'));
  fs.writeFileSync(path.join(f.candidate, page), '# New\n');
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + 'See the new page.\n');
  const r = run(f, drafted({ files: [page, PAGE] }));
  assert.equal(r.status, 'ok', r.reason);
  assert.match(r.preview_url, /\/cms\/new-area\/new-page$/);
  assert.equal(fs.readFileSync(path.join(f.docs, page), 'utf8'), '# New\n');
});

test('passes on the error the drafter reported', () => {
  const f = fixture();
  const r = run(f, JSON.stringify({ status: 'error', error: 'Diff too large' }));
  assert.equal(r.status, 'error');
  assert.equal(r.reason, 'Diff too large');
});

test('reports an empty answer as an error', () => {
  const f = fixture();
  assert.equal(run(f, '').status, 'error');
});

test('refuses files outside Markdown pages and symlinks', () => {
  let f = fixture();
  fs.writeFileSync(path.join(f.candidate, 'cms', 'script.js'), 'x');
  assert.match(run(f, drafted()).reason, /not a Markdown page path/);

  f = fixture();
  fs.symlinkSync('target.md', path.join(f.candidate, 'cms', 'link.md'));
  assert.match(run(f, drafted()).reason, /symlink/);

});

test('publishes the files actually changed, whatever the answer lists', () => {
  const f = fixture();
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + 'x\n');
  fs.writeFileSync(path.join(f.candidate, 'cms', 'other.md'), 'y\n');
  const r = run(f, drafted({ files: [] }));
  assert.equal(r.status, 'ok', r.reason);
  assert.deepEqual(r.files, ['cms/features/sample.md', 'cms/other.md']);
});

test('refuses a credential in the answer or in a page', () => {
  let f = fixture();
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + 'x\n');
  assert.match(run(f, drafted({ summary: 'This PR adds ghp_' + 'a'.repeat(36) })).reason, /credential/);

  f = fixture();
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + 'sk-ant-api03-abcdefghijklmnop\n');
  assert.match(run(f, drafted()).reason, /credential/);
  assert.equal(fs.readFileSync(path.join(f.docs, PAGE), 'utf8'), ORIGINAL);
});

// Each call applies the draft, so every call gets a fresh fixture.
function runEdited(overrides) {
  const f = fixture();
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + 'x\n');
  return run(f, drafted(overrides));
}

test('strips pings, links and issue references from public text', () => {
  assert.equal(runEdited({ title: 'Ping @someone' }).title, 'Ping someone');
  assert.equal(runEdited({ summary: 'This PR fixes #12' }).summary, 'This PR fixes 12');
  assert.equal(runEdited({ summary: 'This PR adds https://example.com/x here' }).summary, 'This PR adds here');
  assert.equal(runEdited({ summary: 'See www.example.com' }).summary, 'See');
});

test('normalizes the title, summary and branch slug', () => {
  let r = runEdited({ title: '--' + 'a'.repeat(100), summary: 'Adds x.', branch_slug: 'Add The_Option!' });
  assert.equal(r.status, 'ok', r.reason);
  assert.equal(r.title, 'a'.repeat(80));
  assert.equal(r.summary, 'Adds x.');
  assert.equal(r.branch, 'cms/add-the-option');

  r = runEdited({ title: '', summary: '', branch_slug: '' });
  assert.equal(r.status, 'ok', r.reason);
  assert.equal(r.title, 'Update the docs for strapi/strapi PR 27436');
  assert.equal(r.summary, 'This PR updates the docs.');
  assert.equal(r.branch, 'cms/update-the-docs-for-strapi-strapi-pr-27436');
});

test('refuses an edit or a new page with text MDX would run', () => {
  for (const [line, why] of [
    ['Set it to {count}.', /MDX would run.*braces/],
    ['<script>alert(1)</script>', /MDX would run.*tag/],
    ['[x](javascript:alert(1))', /MDX would run.*script URL/],
    ['<span onclick="x()">x</span>', /MDX would run.*event handler/],
  ]) {
    let f = fixture();
    fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + line + '\n');
    let r = run(f, drafted());
    assert.equal(r.status, 'refused', line);
    assert.match(r.reason, why, line);
    assert.equal(fs.readFileSync(path.join(f.docs, PAGE), 'utf8'), ORIGINAL, line);

    f = fixture();
    const page = 'cms/features/new.md';
    fs.writeFileSync(path.join(f.candidate, page), '# New\n\n' + line + '\n');
    r = run(f, drafted({ files: [page] }));
    assert.equal(r.status, 'refused', `new page: ${line}`);
    assert.match(r.reason, why, `new page: ${line}`);
    assert.equal(fs.existsSync(path.join(f.docs, page)), false, `new page: ${line}`);
  }
});

test('refuses a page with a NUL byte, invalid UTF-8, or no line diff', () => {
  let f = fixture();
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + '<script>x</script>\0\n');
  assert.match(run(f, drafted()).reason, /NUL byte/);
  assert.equal(fs.readFileSync(path.join(f.docs, PAGE), 'utf8'), ORIGINAL);

  f = fixture();
  fs.writeFileSync(path.join(f.candidate, PAGE), Buffer.concat([Buffer.from(ORIGINAL), Buffer.from([0xff, 0x0a])]));
  assert.match(run(f, drafted()).reason, /not valid UTF-8/);

  // An original git treats as binary: the edit cannot be diffed line by line.
  f = fixture();
  fs.writeFileSync(path.join(f.docs, PAGE), ORIGINAL + '\0\n');
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qam', 'bin'], { cwd: f.repo });
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + '<script>x</script>\n');
  assert.match(run(f, drafted()).reason, /could not be compared/);
});

test('refuses a new page with a script tag without calling git', () => {
  const f = fixture();
  const page = 'cms/features/new.md';
  fs.writeFileSync(path.join(f.candidate, page), '# New\n\n<script>alert(1)</script>\n');
  const savedPath = process.env.PATH;
  process.env.PATH = '';
  let r;
  try {
    r = run(f, drafted({ files: [page] }));
  } finally {
    process.env.PATH = savedPath;
  }
  assert.equal(r.status, 'refused');
  assert.match(r.reason, /MDX would run.*tag/);
  assert.equal(fs.existsSync(path.join(f.docs, page)), false);
});

test('ignores lines the draft did not add', () => {
  const f = fixture();
  const withBraces = '# Sample\n\nOld {value} and https://example.com.\n';
  fs.writeFileSync(path.join(f.docs, PAGE), withBraces);
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qam', 'old'], { cwd: f.repo });
  fs.writeFileSync(path.join(f.candidate, PAGE), withBraces + 'New line.\n');
  const r = run(f, drafted());
  assert.equal(r.status, 'ok', r.reason);
});

test('accepts plain Markdown, code, heading IDs, empty braces and links', () => {
  const f = fixture();
  const added = [
    '## Options {#options}',
    '| `emailTemplate` | `object` | { } |',
    'See [npm](https://www.npmjs.com/) and http://localhost:1337/api/upload.',
    'Use `{ "a": 1 }` and **bold** text, see [docs](https://docs.strapi.io/cms/quick-start).',
    'Source: https://github.com/strapi/strapi and https://www.strapi.io.',
    '```js',
    'const x = { onclick: 1 };',
    '```',
  ].join('\n');
  fs.writeFileSync(path.join(f.candidate, PAGE), ORIGINAL + added + '\n');
  const r = run(f, drafted());
  assert.equal(r.status, 'ok', r.reason);
});

test('accepts a large draft', () => {
  const f = fixture();
  const files = [];
  for (let i = 0; i < 12; i++) {
    const page = `cms/features/page-${i}.md`;
    fs.writeFileSync(path.join(f.candidate, page), '# Page\n' + 'x\n'.repeat(200));
    files.push(page);
  }
  const r = run(f, drafted({ files }));
  assert.equal(r.status, 'ok', r.reason);
  assert.equal(r.files.length, 12);
});

test('refuses an invalid source PR number', () => {
  const f = fixture();
  assert.match(run(f, drafted(), NaN).reason, /source PR number/);
});

test('preview URL reports the slug length Vercel cares about', () => {
  const { slug_length } = previewUrl('cms/a-very-long-branch-name-for-preview-hosts', ['cms/x.md'], []);
  assert.ok(slug_length > 35);
  assert.equal(previewUrl('cms/x', [], []).preview_url, '');
});
