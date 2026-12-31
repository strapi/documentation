/**
 *
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */

// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  cmsSidebar: [
    // {
    //   type: 'html',
    //   value: '<i class="ph-fill ph-github-logo"></i> <a href="https://strapi.notion.site/Documentation-Contribution-Program-1d08f359807480d480fdde68bb7a5a71?pvs=74">Docs Contribution Program</a>', // The HTML to be rendered
    //   defaultStyle: true, // Use the default menu item styling
    // },
    { // Getting Started
      type: 'category',
      label: 'Getting Started',
      className: 'category-cms-getting-started',
      collapsible: false,
      items: [
        'cms/quick-start',
        'cms/project-structure',
        'cms/installation',
        {
          type: 'doc',
          id: 'cms/features/admin-panel',
          label: 'Admin panel',
        },
        {
          type: 'doc',
          id: 'cms/features/content-manager',
          label: 'Content Manager',
        },
        {
          type: 'doc',
          id: 'cms/features/content-type-builder',
          label: 'Content Type Builder',
          customProps: {
            ai: true
          }
        },
        'cms/deployment',
        {
          type: 'doc',
          id: 'cms/billing-portal',
          label: 'Billing portal',
        }
      ],
    },
    { // Features
      type: 'category',
      label: 'Features',
      collapsible: false,
      className: 'category-cms-features',
      link: { type: 'doc', id: 'cms/features' },
      items: [
        {
          type: 'doc',
          label: 'API Tokens',
          id: 'cms/features/api-tokens',
        },
        'cms/features/admin-tokens',
        {
          type: 'doc',
          label: 'Audit Logs',
          id: 'cms/features/audit-logs',
          customProps: {
            enterprise: true
          }
        },
        {
          type: 'doc',
          label: 'Content History',
          id: 'cms/features/content-history',
          customProps: {
            growth: true
          }
        },
        'cms/features/custom-fields',
        {
          type: 'doc',
          label: 'Data Management',
          id: 'cms/features/data-management',
        },
        {
          type: 'doc',
          label: 'Draft & Publish',
          id: 'cms/features/draft-and-publish',
        },
        'cms/features/email',

        {
          type: 'doc',
          label: 'Internationalization (i18n)',
          id: 'cms/features/internationalization',
          customProps: {
            ai: true
          }
        },
        {
          type: 'doc',
          label: 'Media Library',
          id: 'cms/features/media-library',
          customProps: {
            ai: true
          }
        },
        {
          type: 'doc',
          label: 'MCP server',
          id: 'cms/features/strapi-mcp-server',
        },
        {
          type: 'doc',
          label: 'Preview',
          id: 'cms/features/preview',
        },
        {
          type: 'doc',
          label: 'Role-Based Access Control (RBAC)',
          id: 'cms/features/rbac',
        },
        {
          type: 'doc',
          label: 'Releases',
          id: 'cms/features/releases',
          customProps: {
            growth: true
          }
        },
        {
          type: 'doc',
          label: 'Review Workflows',
          id: 'cms/features/review-workflows',
          customProps: {
            enterprise: true
          }
        },
        {
          type: 'doc',
          label: 'Single Sign-On (SSO)',
          id: 'cms/features/sso',
        },
        {
          type: 'doc',
          label: 'Users & Permissions',
          id: 'cms/features/users-permissions',
        },

      ],
    },
    { // Plugins
      type: 'category',
      label: 'Plugins',
      collapsible: false,
      className: 'category-cms-plugins',
      link: { type: 'generated-index', slug: '/cms/plugins' },
      items: [
        {
          type: 'doc',
          id: 'cms/plugins/installing-plugins-via-marketplace',
          label: 'Marketplace',
        },
        {
          type: 'doc',
          id: 'cms/plugins/installing-enterprise-plugins',
          label: 'Enterprise plugins',
          customProps: {
            enterprise: true
          }
        },
        {
          type: 'doc',
          label: 'Documentation',
          id: 'cms/plugins/documentation',
        },
        {
          type: 'category',
          label: 'End Users',
          collapsed: true,
          link: { type: 'doc', id: 'cms/plugins/end-users' },
          customProps: {
            new: true,
          },
          items: [
            {
              type: 'doc',
              label: 'REST API',
              id: 'cms/plugins/end-users/rest-api',
            },
            {
              type: 'doc',
              label: 'GraphQL API',
              id: 'cms/plugins/end-users/graphql-api',
            },
            {
              type: 'doc',
              label: 'Migrating from Users & Permissions',
              id: 'cms/plugins/end-users/migrating-from-users-permissions',
            },
          ],
        },
        {
          type: 'doc',
          label: 'GraphQL',
          id: 'cms/plugins/graphql',
        },
        {
          type: 'doc',
          label: 'Sentry',
          id: 'cms/plugins/sentry',
        },
        {
          type: 'doc',
          label: 'Spaces',
          id: 'cms/plugins/spaces',
          customProps: {
            enterprise: true
          }
        },
        {
          type: 'doc',
          label: 'Strapi AI Enterprise',
          id: 'cms/plugins/strapi-ai-enterprise',
          customProps: {
            enterprise: true
          }
        },
      ],
    },
    { // Strapi AI
      type: 'category',
      label: 'AI',
      collapsible: false,
      className: 'category-cms-ai',
      link: { type: 'generated-index', slug: '/cms/ai' },
      items: [
        {
          type: 'doc',
          label: 'Strapi AI for content managers',
          id: 'cms/ai/for-content-managers',
        },
        {
          type: 'doc',
          label: 'AI for developers and docs readers',
          id: 'cms/ai/for-developers',
        },
      ],
    },
    { // APIs
      type: 'category',
      label: 'Content APIs',
      className: 'category-cms-api',
      link: { type: 'doc', id: 'cms/api/content-api' },
      collapsible: false,
      collapsed: false,
      items: [
        'cms/api/content-api',
        'cms/api/document',
        {
          type: 'category',
          label: 'REST API',
          collapsed: true,
          items: [
            {
              type: 'doc',
              id: 'cms/api/rest',
              label: 'Endpoints',
            },
            'cms/api/rest/parameters',
            'cms/api/rest/filters',
            'cms/api/rest/locale',
            'cms/api/rest/status',
            'cms/api/rest/publication-filter',
            'cms/api/rest/populate-select',
            'cms/api/rest/relations',
            'cms/api/rest/sort-pagination',
            {
              type: 'doc',
              id: 'cms/api/rest/upload',
              customProps: {
                updated: true
              }
            },
            'cms/api/rest/interactive-query-builder',
            'cms/api/rest/guides/intro',
          ],
        },
        {
          type: 'doc',
          label: 'Strapi Client',
          id: 'cms/api/client',
        },
        'cms/api/openapi',
        {
          type: 'doc',
          id: 'cms/api/graphql',
          customProps: {
            updated: true
          }
        },
        {
          type: 'category',
          label: 'Document Service API',
          collapsed: true,
          items: [
            {
              type: 'doc',
              id: 'cms/api/document-service',
              label: 'Available methods',
            },
            'cms/api/document-service/fields',
            'cms/api/document-service/filters',
            'cms/api/document-service/locale',
            'cms/api/document-service/middlewares',
            'cms/api/document-service/populate',
            'cms/api/document-service/sort-pagination',
            'cms/api/document-service/status',
            'cms/api/document-service/publication-filter',
          ],
        },
      ],
    },
    { // Configurations
      type: 'category',
      label: 'Configurations',
      collapsed: false,
      collapsible: false,
      className: 'category-cms-configurations',
      items: [
        {
          type: 'doc',
          label: 'Configurations introduction',
          id: 'cms/configurations',
        },
        {
          type: 'category',
          label: 'Admin panel',
          collapsed: true,
          items: [
            {
              type: 'link',
              label: 'Introduction',
              href: '/cms/configurations/admin-panel',
            },
            {
              type: 'link',
              label: 'Admin panel behavior',
              href: '/cms/configurations/admin-panel#admin-panel-behavior',
            },
            {
              type: 'link',
              label: 'Admin panel server',
              href: '/cms/configurations/admin-panel#admin-panel-server',
            },
            {
              type: 'link',
              label: 'API tokens',
              href: '/cms/configurations/admin-panel#api-tokens',
            },
            {
              type: 'link',
              label: 'Audit Logs',
              href: '/cms/configurations/admin-panel#audit-logs',
            },
            {
              type: 'link',
              label: 'Authentication',
              href: '/cms/configurations/admin-panel#authentication',
            },
            {
              type: 'link',
              label: 'Content History',
              href: '/cms/configurations/admin-panel#content-history',
            },
            {
              type: 'link',
              label: 'Feature flags',
              href: '/cms/configurations/admin-panel#feature-flags',
            },
            {
              type: 'link',
              label: 'Forgot password',
              href: '/cms/configurations/admin-panel#forgot-password',
            },
            {
              type: 'link',
              label: 'Rate limiting',
              href: '/cms/configurations/admin-panel#rate-limiting',
            },
            {
              type: 'link',
              label: 'Strapi AI',
              href: '/cms/configurations/admin-panel#strapi-ai',
            },
            {
              type: 'link',
              label: 'Transfer tokens',
              href: '/cms/configurations/admin-panel#transfer-tokens',
            },
            {
              type: 'link',
              label: 'Examples',
              href: '/cms/configurations/admin-panel#configuration-examples',
            },
          ],
        },
        'cms/configurations/api',
        'cms/configurations/cron',
        {
          type: 'category',
          collapsed: true,
          collapsible: true,
          label: 'Database',
          items: [
            {
              type: 'doc',
              id: 'cms/configurations/database',
              label: 'Database configuration',
            },
            'cms/database-migrations',
            'cms/database-transactions',
          ],
        },
        'cms/configurations/environment',
        'cms/configurations/features',
        'cms/configurations/middlewares',
        'cms/configurations/plugins',
        'cms/configurations/server',
        {
          type: 'category',
          label: 'Guides',
          link: { type: 'generated-index', title: 'Configuration guides', slug: '/cms/configurations/guides' },
          items: [
            'cms/configurations/guides/access-cast-environment-variables',
            'cms/configurations/guides/access-configuration-values',
            'cms/configurations/guides/configure-sso',
            'cms/configurations/guides/rbac',
          ],
        },
      ],
    },
    { // Development
      type: 'category',
      label: 'Development',
      className: 'category-cms-development',
      collapsible: false,
      collapsed: false,
      items: [
        {
          type: 'doc',
          id: 'cms/customization', // TODO: rename to Introduction
          label: 'Introduction',
        },
        {
          type: 'doc',
          id: 'cms/configurations/functions',
          customProps: {
            updated: true
          }
        },
        {
          // Backend customization
          type: 'category',
          label: 'Backend customization',
          collapsible: true,
          collapsed: true,
          items: [
            {
              type: 'doc',
              id: 'cms/backend-customization',
              label: 'Overview',
            },
            'cms/backend-customization/requests-responses',
            'cms/backend-customization/routes',
            'cms/backend-customization/policies',
            'cms/backend-customization/middlewares',
            'cms/backend-customization/controllers',
            'cms/backend-customization/services',
            'cms/backend-customization/models',
            'cms/backend-customization/webhooks',
            {
              type: 'category',
              label: 'Guides',
              collapsible: true,
              collapsed: true,
              items: [
                'cms/backend-customization/guides/customizing-users-permissions-plugin-routes',
              ],
            },
          ],
        },
        {
          // Admin panel customization
          type: 'category',
          label: 'Admin panel customization',
          collapsed: true,
          items: [
            // {
            //   type: 'html',
            //   value: 'placeholder', // a value is required for the HTML type, but it is not rendered
            //   customProps: {
            //     tooltipTitle: `The section has been reorganized`,
            //     tooltipContent: `We have reorganized the admin panel customization section to make it easier to navigate and find what you need.</div>
            //       <br/><br/>
            //       <div>The new structure groups customizations by their purpose, making it more intuitive to locate specific settings.</div>
            //       <br/>
            //       <div><em>Note: </em>
            //         Deployment-related configuration, including host, port, and path configuration, has been moved to the Configurations > Admin panel > <a href="/cms/configurations/admin-panel#admin-panel-server">Admin panel server</a> page.
            //       </div>`,
            //   },
            // },
            {
              type: 'doc',
              id: 'cms/admin-panel-customization',
              label: 'Overview',
            },
            'cms/admin-panel-customization/logos',
            'cms/admin-panel-customization/favicon',
            'cms/admin-panel-customization/locales-translations',
            {
              type: 'doc',
              id: 'cms/admin-panel-customization/wysiwyg-editor',
              label: 'Rich text editor',
            },
            'cms/admin-panel-customization/bundlers',
            'cms/admin-panel-customization/theme-extension',
            {
              type: 'doc',
              id: 'cms/admin-panel-customization/extension',
              label: 'Admin panel extension',
            },
          ],
        },
        {
          type: 'doc',
          label: 'Homepage customization',
          id: 'cms/admin-panel-customization/homepage',
        },
        'cms/error-handling',
        'cms/strapi-utils',
        'cms/templates',
        'cms/testing',
      ],
    },
    { // TypeScript
      type: 'category',
      label: 'TypeScript',
      collapsed: false,
      collapsible: false,
      className: 'category-cms-typescript',
      items: [
        {
          type: 'doc',
          id: 'cms/typescript',
          label: 'Introduction',
        },
        {
          type: 'doc',
          id: 'cms/configurations/typescript',
          label: 'Configuration',
        },
        {
          type: 'doc',
          id: 'cms/typescript/development',
          label: 'Development',
          customProps: {
            updated: true
          }
        },
        {
          type: 'doc',
          id: 'cms/typescript/guides',
          label: 'Guides',
        },
      ],
    },

    { // Plugins development
      type: 'category',
      label: 'Plugins development',
      className: 'category-cms-plugins-development',
      link: { type: 'generated-index', slug: '/cms/plugins-development' },
      collapsible: false,
      collapsed: false,
      items: [

        {
          type: 'doc',
          label: 'Introduction',
          id: 'cms/plugins-development/developing-plugins',
        },
        {
          type: 'category',
          label: 'Basics',
          collapsed: true,
          items: [
            'cms/plugins-development/create-a-plugin',
            'cms/plugins-development/plugin-structure',
            'cms/plugins-development/plugin-sdk',
          ],
        },
        {
          type: 'category',
          label: 'Admin Panel API',
          collapsed: true,
          items: [
            'cms/plugins-development/admin-panel-api',
            'cms/plugins-development/admin-navigation-settings',
            'cms/plugins-development/main-nav-extensions',
            'cms/plugins-development/content-manager-apis',
            {
              type: 'doc',
              id: 'cms/plugins-development/admin-injection-zones',
              customProps: {
                updated: true
              }
            },
            'cms/plugins-development/admin-redux-store',
            {
              type: 'doc',
              id: 'cms/plugins-development/admin-hooks',
              customProps: {
                updated: true
              }
            },
            {
              type: 'doc',
              id: 'cms/plugins-development/list-extensions',
              customProps: {
                updated: true
              }
            },
            {
              type: 'doc',
              id: 'cms/plugins-development/admin-form-extensions',
              customProps: {
                updated: true
              }
            },
            'cms/plugins-development/admin-localization',
            {
              type: 'doc',
              id: 'cms/plugins-development/admin-fetch-client',
              label: 'Fetch client',
            },
            {
              type: 'doc',
              id: 'cms/plugins-development/admin-request-headers',
              label: 'Request headers',
              customProps: {
                updated: true
              }
            },
            'cms/plugins-development/media-library-extensions',
          ],
        },
        {
          type: 'category',
          label: 'Server API',
          collapsed: true,
          items: [
            'cms/plugins-development/server-api',
            'cms/plugins-development/server-lifecycle',
            'cms/plugins-development/server-configuration',
            'cms/plugins-development/server-content-types',
            'cms/plugins-development/server-routes',
            'cms/plugins-development/server-controllers-services',
            'cms/plugins-development/server-policies-middlewares',
            'cms/plugins-development/server-getters-usage',
            'cms/plugins-development/extend-mcp-server',
            {
              type: 'doc',
              id: 'cms/plugins-development/server-form-extensions',
              customProps: {
                updated: true
              }
            },
          ],
        },
        {
          type: 'category',
          label: 'Guides',
          collapsed: true,
          items: [
            'cms/plugins-development/guides/pass-data-from-server-to-admin',
            'cms/plugins-development/guides/admin-permissions-for-plugins',
            'cms/plugins-development/guides/store-and-access-data',
            'cms/plugins-development/guides/create-components-for-plugins',
            'cms/plugins-development/guides/reuse-admin-panel-components',
            'cms/plugins-development/guides/add-fields-to-admin-forms',
          ],
        },
        'cms/plugins-development/plugins-extension',

      ],
    },
    { // Command Line Interface
      type: 'category',
      label: 'Command Line Interface',
      className: 'category-cms-cli',
      collapsed: false,
      collapsible: false,
      items: ['cms/cli'],
    },
    { // Upgrades
      type: 'category',
      label: 'Upgrades',
      className: 'category-cms-upgrade',
      collapsible: false,
      collapsed: false,
      items: [
        'cms/upgrade-tool',
        {
          type: 'category',
          label: 'v4 → v5',
          collapsed: true,
          items: [
            'cms/migration/v4-to-v5/introduction-and-faq',
            'cms/migration/v4-to-v5/step-by-step',
            'cms/migration/v4-to-v5/breaking-changes',
            'cms/migration/v4-to-v5/additional-resources/introduction',
          ],
        },
      ],
    },
  ],

  cloudSidebar: [
    { // Getting Started
      type: 'category',
      collapsed: false,
      label: 'Getting Started',
      collapsible: false,
      className: 'category-cloud-getting-started',
      items: [
        'cloud/getting-started/intro',
        {
          type: 'doc',
          label: 'Cloud fundamentals',
          id: 'cloud/getting-started/cloud-fundamentals',
        },
        {
          type: 'category',
          label: 'Project deployment',
          items: [
            'cloud/getting-started/deployment-options',
            'cloud/getting-started/deployment',
            'cloud/getting-started/deployment-cli',
          ],
        },
        'cloud/getting-started/usage-billing',
        // 'cloud/getting-started/caching',
        {
          type: 'doc',
          label: 'Notifications',
          id: 'cloud/projects/notifications',
        },
      ],
    },
    { // Projects Management
      type: 'category',
      collapsed: false,
      collapsible: false,
      label: 'Projects management',
      className: 'category-cloud-projects',
      items: [
        'cloud/projects/overview',
        {
          type: 'doc',
          label: 'Project settings',
          id: 'cloud/projects/settings',
        },
        'cloud/projects/collaboration',
        'cloud/projects/logs',
        'cloud/projects/observability',
      ],
    },
    { // Deployments
      type: 'category',
      collapsed: false,
      collapsible: false,
      label: 'Deployments',
      className: 'category-cloud-deployments',
      items: ['cloud/projects/deploys', 'cloud/projects/deploys-history'],
    },
    { // Account Management
      type: 'category',
      collapsed: false,
      collapsible: false,
      className: 'category-cloud-account',
      label: 'Account management',
      link: { type: 'generated-index', slug: '/cloud/account' },
      items: [
        'cloud/account/account-settings',
        {
          type: 'doc',
          id: 'cloud/account/account-billing',
          label: 'Account billing & invoices',
        },
      ],
    },
    { // CLI
      type: 'category',
      collapsed: false,
      collapsible: false,
      className: 'category-cloud-cli',
      label: 'Command Line Interface',
      items: [
        {
          type: 'doc',
          id: 'cloud/cli/cloud-cli',
          label: 'Strapi Cloud CLI',
        },
      ],
    },
    { // Advanced configurations
      type: 'category',
      collapsed: false,
      collapsible: false,
      className: 'category-cloud-configurations',
      label: 'Advanced configuration',
      link: { type: 'generated-index', slug: '/cloud/advanced' },
      items: [
        'cloud/advanced/database',
        {
          type: 'doc',
          id: 'cloud/advanced/email',
          label: 'Email provider for Cloud',
        },
        {
          type: 'doc',
          id: 'cloud/advanced/upload',
          label: 'Upload provider for Cloud',
        },
        {
          type: 'doc',
          id: 'cloud/advanced/upload-size-limits',
          label: 'Upload size limits for Cloud',
        },
        {
          type: 'doc',
          id: 'cloud/advanced/middlewares',
          label: 'Middleware configuration for Cloud',
        },
      ],
    },
  ],
};

module.exports = sidebars;
