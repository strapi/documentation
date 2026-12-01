const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const DocusaurusLlmsGenerator = require('./generate-llms');

const BASE = 'https://docs.strapi.io';
const PAGES = [
  {
    title: 'REST API',
    url: `${BASE}/cms/api/rest`,
    description: 'Query content over HTTP.',
    content: '# REST API\n\nBody.',
  },
];

test('llms.txt follows the llmstxt.org layout with when-to-use guidance', () => {
  const generator = new DocusaurusLlmsGenerator({ baseUrl: BASE, siteName: 'Strapi Documentation' });
  const txt = generator.generateLlmsTxt(PAGES);
  const lines = txt.split('\n');

  assert.equal(lines[0], '# Strapi Documentation');
  assert.ok(lines[2].startsWith('> '), 'blockquote right after the H1');

  const h2 = lines.filter((l) => l.startsWith('## '));
  assert.deepEqual(h2, [
    '## When to use this documentation',
    '## How to access this documentation',
    '## Sections',
    '## Other pages',
  ]);
  assert.ok(txt.includes('https://strapi-docs.mcp.kapa.ai'));
  assert.ok(txt.includes('Accept: text/markdown'));
  assert.ok(txt.endsWith(`- [REST API](${BASE}/cms/api/rest.md): Query content over HTTP.`));
});

test('build output gets an index.md twin for the homepage', async () => {
  const outDir = path.join(await fs.mkdtemp(path.join(os.tmpdir(), 'llms-')), 'build');
  try {
    const generator = new DocusaurusLlmsGenerator({ baseUrl: BASE, outputDir: outDir });
    const llmsTxt = generator.generateLlmsTxt(PAGES);
    const count = await generator.writePerPageMarkdown(PAGES, llmsTxt);

    assert.equal(count, 2);
    assert.equal(await fs.readFile(path.join(outDir, 'index.md'), 'utf-8'), `${llmsTxt}\n`);
    assert.ok(await fs.pathExists(path.join(outDir, 'cms/api/rest.md')));
  } finally {
    await fs.remove(path.dirname(outDir));
  }
});

/** Temp docs dir with two Cloud pages and a sidebar using a generated index. */
async function generatedIndexFixture() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'llms-index-'));
  const docsDir = path.join(root, 'docs');
  await fs.outputFile(
    path.join(docsDir, 'cloud/account/account-settings.md'),
    '---\ntitle: Profile settings\ndescription: Manage your profile.\n---\n\n# Profile settings\n\nBody.',
  );
  await fs.outputFile(
    path.join(docsDir, 'cloud/account/account-billing.md'),
    '---\ntitle: Account billing\ndescription: Read your invoices.\n---\n\n# Account billing\n\nBody.',
  );
  const sidebarPath = path.join(root, 'sidebars.js');
  await fs.outputFile(
    sidebarPath,
    `module.exports = { cloudSidebar: [{
      type: 'category',
      label: 'Account management',
      link: { type: 'generated-index', slug: '/cloud/account' },
      items: [
        'cloud/account/account-settings',
        { type: 'doc', id: 'cloud/account/account-billing', label: 'Account billing & invoices' },
      ],
    }] };`,
  );
  return { root, docsDir, sidebarPath };
}

test('generated-index categories become pages listing their children', async () => {
  const { root, docsDir, sidebarPath } = await generatedIndexFixture();
  try {
    const generator = new DocusaurusLlmsGenerator({ baseUrl: BASE, docsDir, sidebarPath });
    const pages = await generator.extractAllPages();
    const index = pages.find((p) => p.url === `${BASE}/cloud/account`);

    assert.ok(index, 'the generated index is emitted as a page');
    assert.equal(index.title, 'Account management');
    assert.equal(index.generatedIndex, true);
    assert.equal(
      index.content,
      [
        'This page is an index with no content of its own. The Account management section contains the following pages:',
        '',
        `- [Profile settings](${BASE}/cloud/account/account-settings.md): Manage your profile.`,
        `- [Account billing & invoices](${BASE}/cloud/account/account-billing.md): Read your invoices.`,
      ].join('\n'),
    );

    assert.ok(generator.generateLlmsTxt(pages).includes(`- [Account management](${BASE}/cloud/account.md)`));
    assert.ok(!generator.generateLlmsFullTxt(pages).includes('# Account management'));
  } finally {
    await fs.remove(root);
  }
});

test('folders with enough pages get their own llms.txt, linked from the root index', async () => {
  const apiPages = ['rest', 'graphql', 'client', 'document-service'].map((slug) => ({
    title: slug,
    url: `${BASE}/cms/api/${slug}`,
    description: `Summary of ${slug}.`,
    content: 'Body.',
  }));
  const quickStart = {
    title: 'Quick Start',
    url: `${BASE}/cms/quick-start`,
    description: 'Create a project.',
    content: 'Body.',
  };
  const pages = [...apiPages, quickStart];
  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), 'llms-sections-'));
  try {
    const generator = new DocusaurusLlmsGenerator({ baseUrl: BASE, outputDir: outDir, siteName: 'Strapi Documentation' });
    const root = generator.generateLlmsTxt(pages);

    assert.ok(root.includes(`- [APIs](${BASE}/cms/api/llms.txt): 4 pages: rest; graphql; client; document-service`));
    assert.ok(!root.includes(`- [rest](${BASE}/cms/api/rest.md)`), 'section pages are not listed in the root index');
    assert.ok(root.endsWith(`- [Quick Start](${BASE}/cms/quick-start.md): Create a project.`));

    await generator.writeSectionLlmsTxt(pages);
    const section = await fs.readFile(path.join(outDir, 'cms/api/llms.txt'), 'utf-8');
    assert.equal(section.split('\n')[0], '# Strapi Documentation: APIs');
    assert.ok(section.includes(`- [rest](${BASE}/cms/api/rest.md): Summary of rest.`));
    assert.ok(!(await fs.pathExists(path.join(outDir, 'cms/quick-start/llms.txt'))));

    // A folder that falls below the section threshold loses its llms.txt.
    await generator.writeSectionLlmsTxt([apiPages[0], quickStart]);
    assert.ok(!(await fs.pathExists(path.join(outDir, 'cms/api/llms.txt'))));
  } finally {
    await fs.remove(outDir);
  }
});

test('every llms.txt generated from the real docs stays under 30,000 characters', async () => {
  const docusaurusDir = path.resolve(__dirname, '..');
  const generator = new DocusaurusLlmsGenerator({
    docsDir: path.join(docusaurusDir, 'docs'),
    sidebarPath: path.join(docusaurusDir, 'sidebars.js'),
    baseUrl: BASE,
    siteName: 'Strapi Documentation',
  });
  const pages = await generator.extractAllPages();
  const { sections } = generator.groupPagesIntoSections(pages);
  const files = [
    ['llms.txt', generator.generateLlmsTxt(pages)],
    ...sections.map((section) => [`${section.key}/llms.txt`, generator.generateSectionLlmsTxt(section)]),
  ];

  for (const [name, text] of files) {
    assert.ok(text.length < 30000, `${name} is ${text.length} characters`);
  }
});
