// Run with: node --test '.github/scripts/self-healing/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changedLines, screenshotsInChangedSections } from './list-screenshots.mjs';

const PAGE = [
  '# Title', // 1
  '## First', // 2
  "    light: '/img/assets/a/first.png',", // 3
  "    dark: '/img/assets/a/first_DARK.png',", // 4
  '## Second', // 5
  'Some text.', // 6
  '![shot](/img/assets/a/second.png)', // 7
  '![icon](/img/assets/icons/download.svg)', // 8
  '### Third', // 9
  '![shot](/img/assets/a/third.webp)', // 10
].join('\n');

test('changedLines reads the added lines of each hunk', () => {
  const diff = '@@ -30 +30 @@ x\n@@ -384,0 +385,2 @@ y\n@@ -10,2 +12,0 @@ z\n';
  assert.deepEqual([...changedLines(diff)], [30, 385, 386]);
});

test('only the sections that hold a changed line contribute', () => {
  assert.deepEqual(screenshotsInChangedSections(PAGE, new Set([6])), ['/img/assets/a/second.png']);
});

test('an H3 starts its own section', () => {
  assert.deepEqual(screenshotsInChangedSections(PAGE, new Set([10])), ['/img/assets/a/third.webp']);
});

test('dark variants, icons and untouched sections are left out', () => {
  assert.deepEqual(screenshotsInChangedSections(PAGE, new Set([2])), ['/img/assets/a/first.png']);
  assert.deepEqual(screenshotsInChangedSections(PAGE, new Set()), []);
});
