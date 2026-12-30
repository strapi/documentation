// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

// const redirects = require('./redirects');
const {themes} = require('prism-react-renderer');
// const lightCodeTheme = themes.github;
const darkCodeTheme = themes.dracula;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Strapi 5 Documentation',
  tagline: 'Design APIs fast, manage content easily.',
  url: 'https://docs.strapi.io',
  baseUrl: '/',
  onBrokenLinks: 'throw', // replace with 'throw' to stop building if broken links
  onBrokenMarkdownLinks: 'throw',
  onBrokenAnchors: 'throw',
  favicon: 'https://strapi.io/assets/favicon-32x32.png',

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
  },

  themes: ['@docusaurus/theme-live-codeblock', '@docusaurus/theme-mermaid'],

  headTags: [
    {
      // Anti-FOUC: apply saved content width before React hydrates
      tagName: 'script',
      attributes: {},
      innerHTML: '(function(){try{var w=localStorage.getItem("strapi-content-width");if(w)document.documentElement.dataset.contentWidth=w}catch(e){}})();',
    },
    {
      // Anti-FOUC: apply saved view mode before React hydrates
      tagName: 'script',
      attributes: {},
      innerHTML: '(function(){try{var m=localStorage.getItem("strapi-view-mode");if(m&&m!=="ai")document.documentElement.dataset.viewMode=m;else document.documentElement.dataset.viewMode="elegant"}catch(e){document.documentElement.dataset.viewMode="elegant"}})();',
    },
    {
      // Anti-FOUC: apply the saved left-sidebar collapsed state before React
      // hydrates, so a collapsed sidebar doesn't flash open on every page load.
      tagName: 'script',
      attributes: {},
      innerHTML: '(function(){try{if(localStorage.getItem("strapi-sidebar-collapsed")==="true")document.documentElement.dataset.sidebarCollapsed="true"}catch(e){}})();',
    },
    {
      // Anti-FOUC: apply the saved right-sidebar (TOC) collapsed state before
      // React hydrates, so a collapsed TOC doesn't flash open on every page load.
      tagName: 'script',
      attributes: {},
      innerHTML: '(function(){try{if(localStorage.getItem("strapi-toc-collapsed")==="true")document.documentElement.dataset.tocCollapsed="true"}catch(e){}})();',
    },
  ],

  scripts: [
    {
      src: '/js/redirector.js',
      async: false, // Load synchronously to ensure it runs before page navigation
    },
    {
      src: '/js/hotjar.js',
      type: 'module',
      async: true,
    },
    {
      src: '/js/particle.js',
      type: 'module',
      async: true,
    },
    {
      src: '/js/firework.js',
      type: 'module',
      async: true,
    },
    {
      src: '/js/ball.js',
      type: 'module',
      async: true,
    },
    {
      src: '/js/bar.js',
      type: 'module',
      async: true,
    },
    {
      src: '/js/game.js',
      type: 'module',
      async: true,
    },
    {
      src: '/js/particleProfiles.js',
      type: 'module',
      async: true,
    },
    {
      // src: 'https://unpkg.com/@phosphor-icons/web@2.0.3',
      src: 'https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1', // fallback
      async: true,
    },
    {
      /**
       * Kapa AI widget script and parameters
       * See https://docs.kapa.ai/installation-widget#optional-configuration-parameters-
       */
      src: 'https://widget.kapa.ai/kapa-widget.bundle.js',
      'data-website-id': 'f1838a12-ad58-4224-9fab-2f0704eeeb52',
      'data-project-name': 'Strapi',
      'data-project-logo': 'https://strapi.io/assets/favicon-32x32.png',
      // Animated mascot shown in the modal header (same character as the AI mode panel)
      'data-modal-logo-src': '/img/ai-mascot.svg',
      'data-button-hide': 'true',
      'data-modal-disclaimer':
        'Disclaimer: Answers are AI-generated and might be inaccurate. Please ensure you double-check the information provided by visiting source pages.',
      'data-project-color': '#4945FF',
      'data-button-bg-color': '#32324D',
      'data-modal-example-questions': "How to create a Strapi project?,How does population work?,How to customize the admin panel?,Explain the Growth plan benefits",
      // 'data-modal-override-open-class-search': 'DocSearch-Button',
      // 'data-modal-title-search': 'Search Strapi Docs',
      // 'data-modal-open-on-command-k': 'true',
      // 'data-search-mode-enabled': true,
      'data-modal-override-open-class': 'kapa-widget-button',
      'data-modal-title-ask-ai': 'Ask your question',
      'data-modal-border-radius': '16px',
      'data-submit-query-button-bg-color': '#4945FF',
      'data-modal-body-padding-top': '20px',
      'data-user-analytics-cookie-enabled': true,
      'data-modal-size': '900px',              // Default is 640px
      'data-modal-full-screen': 'false',
      'data-modal-full-screen-on-mobile': 'true',
      'data-modal-x-offset': '0',              // Defaults is undefined
      'data-modal-y-offset': '3vh',            // Default is 10vh
      'data-modal-inner-max-width': '100%',
      'data-user-satisfaction-feedback-enabled': 'false',
      'data-exit-feedback-enabled': 'false',
      /* 
       * MCP config *
      */
      'data-mcp-enabled': 'true',
      'data-mcp-server-url': 'https://strapi-docs.mcp.kapa.ai',
      // 'data-mcp-button-text': 'MCP' // default: 'MCP',
      async: true,
    },
  ],
  stylesheets: [
    {
      href: 'https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/regular/style.css', // fallback
      type: 'text/css',
      rel: 'stylesheet',
    },
    {
      href: 'https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/fill/style.css', // fallback
      type: 'text/css',
      rel: 'stylesheet',
    },
    {
      href: 'https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/bold/style.css', // fallback
      type: 'text/css',
      rel: 'stylesheet',
    },
  ],
  customFields: {
    meilisearch: {
      host: 'https://ms-47f23e4f6fb9-30446.fra.meilisearch.io',
      apiKey: 'e015ebd3b5a0a86ce6ac2d21a1c6e66c8d8773fdea1ebd337360e5984bd163d7',
      indexUid: 'strapi-docs',
      searchParams: {
        attributesToHighlight: null
      }
    },
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
          // Setting exclude replaces Docusaurus' defaults, so the first 4 patterns
          // restate them (_-prefixed partials, tests). Snippets are imported into
          // pages, never served as pages of their own. The patterns are inlined
          // because SearchBar imports this file into the client bundle.
          exclude: [
            '**/_*.{js,jsx,ts,tsx,md,mdx}',
            '**/_*/**',
            '**/*.test.{js,jsx,ts,tsx}',
            '**/__tests__/**',
            'snippets/**',
            '**/AGENTS.md',
            '**/AGENTS.*.md',
            '**/templates/**',
            '../agents/**',
          ],
          editUrl:
            'https://github.com/strapi/documentation/edit/main/docusaurus',
          admonitions: {
            keywords: [
              // Admonitions defaults
              'note',
              'tip',
              'info',
              'caution',
              'danger',

              // Admonitions custom
              'callout',
              'prerequisites',
              'strapi',
              'warning',
            ],
          },
          /**
           * Both flags below have been disabled
           * since it doesn't seem to play well
           * with Vercel-hosted websites 🤷
           */
          // showLastUpdateAuthor: true,
          // showLastUpdateTime: true,
        },
        // we're using docs-only mode for now — see https://docusaurus.io/docs/docs-introduction
        blog: false,
        theme: {
          customCss: require.resolve('./src/scss/__index.scss'),
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: ['/tags/**'],
          filename: 'sitemap.xml',
        },
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Sets og:image and twitter:image on every page.
      image: 'img/strapi-logo.png',
      metadata: [
        { property: 'og:type', content: 'website' },
        // Tells the is-agentic.com scanner to score docs.strapi.io as a documentation site.
        { name: 'is-agentic-site-type', content: 'content' },
      ],
      // announcementBar: {
      //   id: 'support_us',
      //   content:
      //     "🧑🏽‍🔬 We're testing new AI and search tools on <a target='_blank' rel='noopener noreferrer' href='https://docs-next.strapi.io'>docs-next.strapi.io</a>! Feel free to have a look and <a target='_blank' rel='noopener noreferrer' href='https://forms.gle/ei7p4koru8RaUCDB6'>share your feedback</a>",
      //   backgroundColor: '#F3E5FA',
      //   textColor: '#091E42',
      //   isCloseable: true,
      // },
      docs: {
        sidebar: {
          hideable: true,
        },
      },
      navbar: {
        hideOnScroll: false,
        logo: {
          alt: 'Strapi Documentation Logo',
          src: 'img/logo-v5.png',
          srcDark: 'img/logo-v5-dark.png',
        },
        items: [
          {
            type: 'doc',
            docId: 'cms/intro',
            position: 'left',
            // label: 'CMS',
            html: '<i class="ph-fill ph-feather"></i> CMS',
          },
          {
            type: 'doc',
            docId: 'cloud/getting-started/intro',
            position: 'left',
            html: '<i class="ph-fill ph-cloud"></i> Cloud',
          },
          {
            href: 'https://github.com/strapi/documentation',
            position: 'right',
            html: '<i class="ph-fill ph-github-logo"></i> GitHub',
          },
          {
            href: 'https://strapi.notion.site/Documentation-Contribution-Program-1d08f359807480d480fdde68bb7a5a71?pvs=74',
            position: 'right',
            html: '<i class="ph-fill ph-heart"></i> Contribution Program',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Updates & Support',
            items: [
              {
                label: "What's new?",
                href: '/whats-new',
              },
              {
                label: 'Release notes',
                href: '/release-notes',
              },
              {
                label: 'FAQ',
                href: '/cms/faq',
              },
              {
                label: 'Community & Support',
                href: '/cms/community',
              },
              {
                label: 'Usage information',
                href: '/cms/usage-information',
              },
            ],
          },
          {
            title: 'Additional resources',
            items: [
              {
                label: 'v4 Docs',
                href: 'https://docs-v4.strapi.io',
              },
              {
                label: 'Contributor Docs',
                href: 'https://contributor.strapi.io',
              },
              {
                label: 'Strapi Design System',
                href: 'https://design-system.strapi.io/',
              },
              {
                label: 'v3 Docs (unsupported)',
                href: 'https://docs-v3.strapi.io',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'Discord',
                href: 'https://discord.strapi.io/',
              },
              {
                label: 'Twitter',
                href: 'https://twitter.com/strapijs',
              },
              {
                label: 'Stack Overflow',
                href: 'https://stackoverflow.com/questions/tagged/strapi',
              },
              {
                label: 'Docs contribution program',
                href: 'https://strapi.notion.site/Documentation-Contribution-Program-1d08f359807480d480fdde68bb7a5a71?pvs=74',
              }
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'Blog',
                to: 'https://strapi.io/blog',
              },
              {
                label: 'GitHub',
                href: 'https://github.com/strapi/documentation',
              },
              {
                label: 'Strapi.io',
                href: 'https://strapi.io',
              },
            ],
          },
        ],
      },
      prism: {
        theme: darkCodeTheme,
        darkTheme: darkCodeTheme,
        additionalLanguages: ['bash', 'diff', 'json', 'nginx', 'toml'],
      },
      zoom: {
        // selector: '.markdown :not(em) > img', // temporarily disabled to ensure it works with themed images
      },
    }),

  plugins: [
    [
      '@docusaurus/plugin-google-tag-manager',
      {
        containerId: 'GTM-WT49VGT',
      },
    ],
    'docusaurus-plugin-sass',
    'docusaurus-plugin-image-zoom',
    [
      // Custom plugin to generate LLMs files
      './plugins/llms-generator-plugin.js', // ⬅️ Chemin depuis la racine
      {
        docsDir: 'docs',
        sitebarPath: 'sidebars.js',
        siteName: 'Strapi Documentation',
      },
    ],
    // 1997 theme (April Fools' Day), only with DOCS_1997=true at build time.
    // The typeof check is needed because SearchBar imports this file into the client bundle.
    typeof process !== 'undefined' && process.env.DOCS_1997 === 'true' && './plugins/nineties',
    // [ // Disabled
    //   '@docusaurus/plugin-client-redirects',
    //   {
    //     redirects: redirects,
    //   }
    // ]
    /**
     * Seems like we have an issue where a medium-zoom--hidden class is applied on the second, top-most (z-index wise) image,
     * actually hiding the image when zoomed in. Found no related issue in the plugin's repo, might have to dig whether it's
     * related to the Docusaurus canary build or not.
     */
  ],
};

module.exports = config;
