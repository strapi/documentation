#!/usr/bin/env node
//
// Lists the screenshots that sit in the sections a commit changed, one Markdown
// bullet per light-mode image:
//
//   node list-screenshots.mjs <base> <head> <file>...
//
// A section runs from one H2 or H3 heading to the next. Every section that holds
// a changed line of <head> (compared with <base>) contributes its screenshots:
// the `light:` image of a <ThemedImage>, or a Markdown image under /img/assets/.
// Dark-mode variants, SVG icons and GIFs are left out.

import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const IMAGE = /(?:light:\s*['"]|\]\()(\/img\/assets\/[^'")]+\.(?:png|jpe?g|webp))/g;

// Line numbers, in the new file, of the lines a `git diff -U0` adds or changes.
export function changedLines(diff) {
  const lines = new Set();
  for (const [, start, count] of diff.matchAll(/^@@ \S+ \+(\d+)(?:,(\d+))? @@/gm)) {
    const n = count === undefined ? 1 : Number(count);
    for (let i = 0; i < n; i++) lines.add(Number(start) + i);
  }
  return lines;
}

export function screenshotsInChangedSections(content, changed) {
  const sections = [];
  let section = { touched: false, images: [] };
  sections.push(section);
  content.split('\n').forEach((line, index) => {
    if (/^###? /.test(line)) {
      section = { touched: false, images: [] };
      sections.push(section);
    }
    if (changed.has(index + 1)) section.touched = true;
    for (const [, image] of line.matchAll(IMAGE)) {
      if (!/_DARK\./.test(image)) section.images.push(image);
    }
  });
  return sections.filter((s) => s.touched).flatMap((s) => s.images);
}

export function listScreenshots(base, head, files) {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const bullets = new Set();
  for (const file of files) {
    const changed = changedLines(git('diff', '-U0', base, head, '--', file));
    if (changed.size === 0) continue;
    const page = file.replace(/^docusaurus\/docs\//, '');
    for (const image of screenshotsInChangedSections(git('show', `${head}:${file}`), changed)) {
      bullets.add(`- \`${image}\` (${page})`);
    }
  }
  return [...bullets].sort();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [base, head, ...files] = process.argv.slice(2);
  const bullets = listScreenshots(base, head, files);
  if (bullets.length) console.log(bullets.join('\n'));
}
