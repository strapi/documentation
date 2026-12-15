---
title: Spaces and custom code
displayed_sidebar: cmsSidebar
description: How the Spaces plugin scopes the Document Service, the Query Engine, middlewares, lifecycle hooks, and code that runs outside a request.
tags:
- plugins
- Enterprise feature
- Spaces
- Document Service API
- Query Engine API
- backend customization
---

# Spaces and custom code
<EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> <BetaBadge />

<Tldr>
The Spaces plugin filters the database queries of Strapi by space, so the Document Service, the Query Engine, and the plugins that use them follow the space of the current request. Code that runs outside a request reads every space, unless you run it in one space with `runInSpace()`.
</Tldr>

The [Spaces plugin](/cms/plugins/spaces) applies its space filter in the database layer of Strapi. Your controllers, services, policies, and lifecycle hooks do not need to pass a space: they inherit the space of the request that runs them.

## Queries filtered by space

The space filter applies to every query that goes through the APIs of Strapi:

- the [Document Service API](/cms/api/document-service),
- the [Query Engine API](/cms/api/query-engine) (`strapi.db.query()`), including the joins of relation filters and populates,
- the REST and GraphQL APIs, the Content Manager, and every plugin that uses these APIs.

The space filter does not apply to:

- raw SQL and `strapi.db.connection`,
- the `max` and `min` functions of the Query Engine,
- Query Engine reads of a component model: components have no space, so the read returns the components of every space,
- the tables that a plugin creates and queries on its own.

## Code that runs in a request

Controllers, services, policies, route middlewares, and lifecycle hooks run in the space of the request that calls them. Code that a request starts keeps the space of that request, also after the response: event hub listeners, webhooks, and timers such as a `setTimeout()` set in a lifecycle hook.

A global middleware, declared in `/config/middlewares`, runs before the router and before Strapi checks the API token. A global middleware does not know the space of the token yet: there, the request reads every space. Read content in a route middleware, a policy, or a controller instead, where the space of the request is known.

## Code that runs outside a request

Code that has no request, such as the `bootstrap()` function, a cron job, or a script, reads and writes every space. A Document Service create of a per-space type with no space throws an error there.

### Running code in one space

To run code in one space, wrap it in `runInSpace()`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/cron-tasks.js"
module.exports = {
  publishFrenchHighlights: {
    task: async ({ strapi }) => {
      await strapi
        .plugin('spaces')
        .service('request-space')
        .runInSpace('france', async () => {
          // Reads the entries of france and the central entries,
          // and creates in france
          await strapi.documents('api::highlight.highlight').create({
            data: { title: 'Weekly highlight' },
          });
        });
    },
    options: { rule: '0 9 * * 1' },
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/cron-tasks.ts"
export default {
  publishFrenchHighlights: {
    task: async ({ strapi }) => {
      await strapi
        .plugin('spaces')
        .service('request-space')
        .runInSpace('france', async () => {
          // Reads the entries of france and the central entries,
          // and creates in france
          await strapi.documents('api::highlight.highlight').create({
            data: { title: 'Weekly highlight' },
          });
        });
    },
    options: { rule: '0 9 * * 1' },
  },
};
```

</TabItem>
</Tabs>

<!-- TODO: check the return value and the TypeScript type of `runInSpace()`. -->

Outside `runInSpace()`, an update, publish, or delete of a per-space entry runs in the space of that entry.

### Importing and transferring data

The `strapi import` and `strapi transfer` commands write entries with the space they carry, so a transfer keeps the space of each entry. An entry of a per-space type imported with no space is unassigned: the next start moves it to the space set by `moveEntriesTo`, if any (see [Changing the mode of a content type](/cms/plugins/spaces/configuration#from-central-to-per-space)).

<!-- TODO: document how a transfer behaves between projects with different space files once decided. -->
