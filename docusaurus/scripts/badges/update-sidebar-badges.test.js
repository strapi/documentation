/**
 * Which badge each page earns from the pull requests of a milestone.
 *
 * Run with: node --test scripts/badges/
 *
 * The rule that matters most: a page a pull request adds is new, whatever else
 * that pull request is. The cases below build milestones by hand, so they need
 * neither the network nor gh.
 */

const test = require('node:test');
const assert = require('node:assert');

const { classifyPages, SWEEP_PAGE_LIMIT, UPDATED_LINE_THRESHOLD } = require('./update-sidebar-badges.js');

function page(docId, status, changed = 100) {
  return { docId, status, changed };
}

function pr(number, pages, labels = []) {
  return { number, title: `PR ${number}`, labels, pages };
}

function badgeOf(result, docId) {
  return result.badges.get(docId)?.type;
}

const smallEdits = (count) =>
  Array.from({ length: count }, (_, i) => page(`cms/touched-${i}`, 'modified', 2));

test('a page added by a sweep is new', () => {
  const sweep = pr(1, [page('cms/brand-new', 'added', 342), ...smallEdits(SWEEP_PAGE_LIMIT)]);
  const result = classifyPages([sweep]);
  assert.strictEqual(badgeOf(result, 'cms/brand-new'), 'new');
  assert.match(result.skipped[0].reason, /^sweep: 6 pages, new pages kept: cms\/brand-new$/);
});

test('a sweep still marks no page as updated', () => {
  const sweep = pr(1, [
    page('cms/brand-new', 'added'),
    page('cms/heavily-edited', 'modified', UPDATED_LINE_THRESHOLD + 100),
    ...smallEdits(SWEEP_PAGE_LIMIT),
  ]);
  const result = classifyPages([sweep]);
  assert.strictEqual(badgeOf(result, 'cms/heavily-edited'), undefined);
  assert.strictEqual(result.badges.size, 1);
});

test('a page added by a chore is new, and the chore marks nothing as updated', () => {
  const chore = pr(1, [
    page('cms/brand-new', 'added', 10),
    page('cms/heavily-edited', 'modified', UPDATED_LINE_THRESHOLD + 100),
  ], ['pr: chore']);
  const result = classifyPages([chore]);
  assert.strictEqual(badgeOf(result, 'cms/brand-new'), 'new');
  assert.strictEqual(badgeOf(result, 'cms/heavily-edited'), undefined);
});

test('a page added by a sweep and edited by a later pull request stays new', () => {
  const sweep = pr(1, [page('cms/brand-new', 'added'), ...smallEdits(SWEEP_PAGE_LIMIT)]);
  const followUp = pr(2, [page('cms/brand-new', 'modified', 84)]);
  for (const order of [[sweep, followUp], [followUp, sweep]]) {
    assert.strictEqual(badgeOf(classifyPages(order), 'cms/brand-new'), 'new');
  }
});

test('a regular pull request keeps its new and updated badges', () => {
  const regular = pr(1, [
    page('cms/brand-new', 'added', 20),
    page('cms/edited', 'modified', UPDATED_LINE_THRESHOLD + 1),
    page('cms/typo', 'modified', UPDATED_LINE_THRESHOLD),
    page('cms/gone', 'removed', 200),
  ]);
  const result = classifyPages([regular]);
  assert.strictEqual(badgeOf(result, 'cms/brand-new'), 'new');
  assert.strictEqual(badgeOf(result, 'cms/edited'), 'updated');
  assert.strictEqual(badgeOf(result, 'cms/typo'), undefined);
  assert.strictEqual(badgeOf(result, 'cms/gone'), undefined);
  assert.deepStrictEqual(result.skipped, []);
});

test('a pull request without any documentation page is reported as skipped', () => {
  const result = classifyPages([pr(1, [])]);
  assert.strictEqual(result.badges.size, 0);
  assert.strictEqual(result.skipped[0].reason, 'no documentation page');
});
