---
title: Settings list columns and filters
description: Add columns and filters to the API tokens, roles, users, and audit logs lists in the admin panel Settings pages.
pagination_prev: cms/plugins-development/admin-hooks
pagination_next: cms/plugins-development/admin-localization
displayed_sidebar: cmsSidebar
tags:
- admin panel
- admin panel customization
- admin panel API
- hooks API
- plugins development
---

import Prerequisite from '/docs/snippets/plugins-development-create-plugin-prerequisite-admin-panel.md'

# Settings list columns and filters

<Tldr>

2 experimental [hooks](/cms/plugins-development/admin-hooks) let a plugin add columns and filters to the API tokens, roles, users, and audit logs lists in _Settings_. `unstable_inject-column-in-table` adds a column with a custom cell.

`unstable_inject-in-filters` adds a filter: either one on a core field that joins the existing filters popover, or a plugin-defined dropdown that renders in the toolbar.

</Tldr>

<Prerequisite />

:::caution
Both hooks are experimental, hence the `unstable_` prefix on their names and on the exported types. Their shape can change in a minor release.
:::

These hooks work like the Content Manager list view hooks described in [Admin hooks](/cms/plugins-development/admin-hooks#using-predefined-hooks). They apply to 4 Settings lists instead: _API tokens_, _Roles_, _Users_, and _Audit logs_. With no handler registered, these lists are unchanged.

## Adding columns

The `Admin/Settings/pages/ListPage/unstable_inject-column-in-table` hook receives `{ list, displayedHeaders }` and returns it. A plugin can add, move, or remove headers.

A header the plugin adds renders its cell with `cellFormatter`.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/admin/src/index.js"
export default {
  bootstrap(app) {
    app.registerHook(
      'Admin/Settings/pages/ListPage/unstable_inject-column-in-table',
      ({ list, displayedHeaders }) => {
        if (list !== 'users') {
          return { list, displayedHeaders };
        }

        const index = displayedHeaders.findIndex(({ name }) => name === 'email');
        const team = {
          name: 'my-plugin.team',
          label: { id: 'my-plugin.users.team', defaultMessage: 'Team' },
          cellFormatter: (user) => <TeamChip user={user} />,
        };

        return {
          list,
          displayedHeaders: [
            ...displayedHeaders.slice(0, index + 1),
            team,
            ...displayedHeaders.slice(index + 1),
          ],
        };
      }
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type {
  StrapiApp,
  unstable_InjectSettingsListColumnsArgs as InjectSettingsListColumnsArgs,
} from '@strapi/admin/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'Admin/Settings/pages/ListPage/unstable_inject-column-in-table',
      ({ list, displayedHeaders }: InjectSettingsListColumnsArgs) => {
        if (list !== 'users') {
          return { list, displayedHeaders };
        }

        const index = displayedHeaders.findIndex(({ name }) => name === 'email');
        const team = {
          name: 'my-plugin.team',
          label: { id: 'my-plugin.users.team', defaultMessage: 'Team' },
          cellFormatter: (user) => <TeamChip user={user} />,
        };

        return {
          list,
          displayedHeaders: [
            ...displayedHeaders.slice(0, index + 1),
            team,
            ...displayedHeaders.slice(index + 1),
          ],
        };
      }
    );
  },
};
```

</TabItem>
</Tabs>

- `list` types the rows passed to `cellFormatter`: once `list === 'users'`, `cellFormatter` receives a user.
- Give a plugin header a name no core column uses, for example prefixed with the plugin id. A header named like a core column renders the core cell instead of the plugin's.
- `label` is a string or a message descriptor. Plugin headers are never sortable, because the server only sorts on its own fields.
- The hook returns the whole header list, as the Content Manager hook does: a handler that drops core headers removes those columns. Keep the core headers and add to them.
- The core headers, in order, are: `api-tokens` (`name`, `description`, `createdAt`, `lastUsedAt`), `audit-logs` (`action`, `date`, `user`), `roles` (`name`, `description`, `usersCount`), `users` (`firstname`, `lastname`, `email`, `roles`, `username`, `isActive`).

## Adding filters

The `Admin/Settings/pages/ListPage/unstable_inject-in-filters` hook receives `{ list, displayedFilters }` and returns it, like the Content Manager's `inject-in-filters` hook.

A filter takes one of 2 shapes.

### Filter on a core field

A filter on a field of the core model joins the list's filters popover and is sent in `filters`, the same as in the Content Manager. This works on _Users_, _Roles_, and _Audit logs_.

On _Roles_, the popover only shows once a plugin adds a filter, and that filter then applies together with the search. _API tokens_ has no popover: its route lists every token and reads no query, so that page ignores filters of this shape.

### Filter the core model doesn't have

A filter on a field the core model doesn't have, for example a custom scope, uses `placement: 'toolbar'`. It renders on the right of the toolbar, like the Content Manager's locale picker.

The plugin provides a `Component`: core passes it `value` and `onChange` and keeps the URL in sync. The component loads its own options with hooks, usually rendering `unstable_SettingsListToolbarSelect`.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/components/TeamFilter.js"
import { unstable_SettingsListToolbarSelect as SettingsListToolbarSelect } from '@strapi/admin/strapi-admin';

export const TeamFilter = (props) => {
  const { data: teams, isLoading } = useGetTeamsQuery();

  return (
    <SettingsListToolbarSelect
      {...props}
      label={{ id: 'my-plugin.team', defaultMessage: 'Team' }}
      placeholder={{ id: 'my-plugin.team.all', defaultMessage: 'All teams' }}
      options={(teams ?? []).map(({ slug, name }) => ({ label: name, value: slug }))}
      isLoading={isLoading}
    />
  );
};
```

```js title="my-plugin/admin/src/index.js"
import { TeamFilter } from './components/TeamFilter';

export default {
  bootstrap(app) {
    app.registerHook(
      'Admin/Settings/pages/ListPage/unstable_inject-in-filters',
      ({ list, displayedFilters }) => ({
        list,
        displayedFilters: [
          ...displayedFilters,
          { placement: 'toolbar', pluginId: 'my-plugin', name: 'team', Component: TeamFilter },
        ],
      })
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/components/TeamFilter.tsx"
import { unstable_SettingsListToolbarSelect as SettingsListToolbarSelect } from '@strapi/admin/strapi-admin';

import type { unstable_SettingsListToolbarFilterProps as ToolbarFilterProps } from '@strapi/admin/strapi-admin';

export const TeamFilter = (props: ToolbarFilterProps) => {
  const { data: teams, isLoading } = useGetTeamsQuery();

  return (
    <SettingsListToolbarSelect
      {...props}
      label={{ id: 'my-plugin.team', defaultMessage: 'Team' }}
      placeholder={{ id: 'my-plugin.team.all', defaultMessage: 'All teams' }}
      options={(teams ?? []).map(({ slug, name }) => ({ label: name, value: slug }))}
      isLoading={isLoading}
    />
  );
};
```

```ts title="my-plugin/admin/src/index.ts"
import type {
  StrapiApp,
  unstable_InjectSettingsListFiltersArgs as InjectSettingsListFiltersArgs,
} from '@strapi/admin/strapi-admin';

import { TeamFilter } from './components/TeamFilter';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'Admin/Settings/pages/ListPage/unstable_inject-in-filters',
      ({ list, displayedFilters }: InjectSettingsListFiltersArgs) => ({
        list,
        displayedFilters: [
          ...displayedFilters,
          { placement: 'toolbar', pluginId: 'my-plugin', name: 'team', Component: TeamFilter },
        ],
      })
    );
  },
};
```

</TabItem>
</Tabs>

- The dropdown's value goes to the URL and to the list request as `plugins[<pluginId>][<name>]`, for example `plugins[my-plugin][team]=blue`, apart from `filters`, which the server validates against the core model.
- `unstable_SettingsListToolbarSelect` keeps a value from the URL while `isLoading` is `true`, and clears it once the options are loaded if no option matches it, for example from an outdated link. Pass `isLoading` while the options load, or a value from the URL is cleared before the options arrive.
- `placeholder` is the option that clears the filter. Picking an option brings a paginated list back to its first page.
- The plugin is responsible for applying the value server-side, for example from a middleware registered on the list route that reads `ctx.request.query.plugins.<pluginId>` and narrows the query accordingly, or by reading the value with [`strapi.requestContext`](/cms/backend-customization/requests-responses#accessing-the-request-context-anywhere). The _API tokens_, _Roles_, _Users_, and _Audit logs_ routes, as well as the audit logs export, drop `plugins` from the query before they read the database, so core never applies it on its own.
- The audit logs export streams its rows after the controller has returned, in the request's async context, so any server-side handling of the value that relies on `strapi.requestContext` must bind its reads to that context (for example with Node's `AsyncResource.bind`) to still apply during the export.
- The lists only send the values of registered dropdowns: a link with a `plugins` value no dropdown reads does not filter anything.

## Related

- [Admin hooks](/cms/plugins-development/admin-hooks): the Hooks API and the equivalent Content Manager list view hooks.
- [Request and response objects](/cms/backend-customization/requests-responses): accessing the request context from server-side code.
