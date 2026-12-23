---
title: Settings list columns and filters
description: Add columns and filters to the API tokens, roles, users, and audit logs lists in the admin panel Settings pages, to the Releases list, and to the entries table of a release.
pagination_prev: cms/plugins-development/admin-hooks
pagination_next: cms/plugins-development/admin-form-extensions
displayed_sidebar: cmsSidebar
tags:
- admin panel
- admin panel customization
- admin panel API
- hooks API
- plugins development
---

import Prerequisite from '/docs/snippets/plugins-development-create-plugin-prerequisite-admin-panel.md'

# Admin Panel API: Settings list columns and filters

<Tldr>

2 experimental [hooks](/cms/plugins-development/admin-hooks) let a plugin extend the API tokens, roles, users, and audit logs lists in _Settings_. 2 other experimental hooks work the same way on the [Releases list](#extending-the-releases-list). `unstable_inject-column-in-table` adds a column with a custom cell. `unstable_inject-in-filters` adds a filter: either one on a core field that joins the existing filters popover, or a plugin-defined dropdown that renders in the toolbar and that the plugin applies on the server. One more experimental hook works the same way on the [Release details page](#extending-the-release-details-page), adding a column to the entries table of a release.

</Tldr>

<Prerequisite />

:::caution
The hooks on this page are experimental, hence the `unstable_` prefix on their names and on the exported types. Their shape can change in a minor release.
:::

These hooks work like the Content Manager list view hooks, such as the `inject-column-in-table` hook described in [Admin hooks](/cms/plugins-development/admin-hooks#using-predefined-hooks). They apply to 4 Settings lists instead: _API tokens_, _Roles_, _Users_, and _Audit logs_. With no handler registered, these lists are unchanged. The Media Library page has its own pair of hooks, described in [Media Library extensions](/cms/plugins-development/media-library-extensions), and so does the Releases list, described in [Extending the Releases list](#extending-the-releases-list). The Release details page has its own column hook, described in [Extending the Release details page](#extending-the-release-details-page).

## Adding columns

<UnstableBadge />

The `Admin/Settings/pages/ListPage/unstable_inject-column-in-table` hook receives `{ list, displayedHeaders }` and returns it. A plugin can add, move, or remove headers. A header the plugin adds renders its cell with `cellFormatter`.

Each list starts with the following core headers, in order:

| List | Core headers |
|------|--------------|
| `api-tokens` | `name`, `description`, `createdAt`, `lastUsedAt` |
| `audit-logs` | `action`, `date`, `user` |
| `roles` | `name`, `description`, `usersCount` |
| `users` | `firstname`, `lastname`, `email`, `roles`, `username`, `isActive` |

The following example adds a _Team_ column after the email of each user. The handler returns JSX, so it lives in its own `.jsx` or `.tsx` file and the plugin's entry file registers it:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/hooks/addTeamColumn.jsx"
// TeamChip is a component of your plugin
import { TeamChip } from '../components/TeamChip';

export const addTeamColumn = ({ list, displayedHeaders }) => {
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
};
```

```js title="my-plugin/admin/src/index.js"
import { addTeamColumn } from './hooks/addTeamColumn';

export default {
  bootstrap(app) {
    app.registerHook(
      'Admin/Settings/pages/ListPage/unstable_inject-column-in-table',
      addTeamColumn
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/hooks/addTeamColumn.tsx"
import type { unstable_InjectSettingsListColumnsArgs as InjectSettingsListColumnsArgs } from '@strapi/admin/strapi-admin';

// TeamChip is a component of your plugin
import { TeamChip } from '../components/TeamChip';

export const addTeamColumn = ({ list, displayedHeaders }: InjectSettingsListColumnsArgs) => {
  if (list !== 'users') {
    return { list, displayedHeaders };
  }

  const index = displayedHeaders.findIndex(({ name }) => name === 'email');
  const team: (typeof displayedHeaders)[number] = {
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
};
```

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

import { addTeamColumn } from './hooks/addTeamColumn';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'Admin/Settings/pages/ListPage/unstable_inject-column-in-table',
      addTeamColumn
    );
  },
};
```

</TabItem>
</Tabs>

A header the plugin adds uses the following properties:

| Property | Description |
|----------|-------------|
| `name` | Name of the column. Use a name no core column uses, for example prefixed with the plugin id: a header that reuses the name of a core column conflicts with that column. |
| `label` | Title of the column, as a string or a message descriptor. |
| `cellFormatter` | Function that receives the row and returns the content of the cell. |

Plugin headers are never sortable, because the server only sorts on its own fields.

The hook returns the whole header list, as the Content Manager hook does, so a handler that drops core headers removes those columns. Keep the core headers and add to them.

In TypeScript, checking `list` narrows the row type: once `list === 'users'`, the headers of `displayedHeaders` format users. Type the added header as an element of `displayedHeaders`, as in the example, so its `cellFormatter` receives a typed user.

## Adding filters

<UnstableBadge />

The `Admin/Settings/pages/ListPage/unstable_inject-in-filters` hook receives `{ list, displayedFilters }` and returns it, like the Content Manager's `Admin/CM/pages/ListView/inject-in-filters` hook. A filter takes one of 2 shapes:

| Shape | Renders in | Sent in | Available on | Applied by |
|-------|------------|---------|--------------|------------|
| [Filter on a core field](#popover-filter-on-a-core-field) | The filters popover | `filters` | _Users_, _Roles_, and _Audit logs_ | Core |
| [Filter on a plugin-defined value](#toolbar-filter-on-a-plugin-defined-value) | A dropdown in the toolbar | `plugins` | All 4 lists | The plugin, on the server |

### Popover filter on a core field

A filter on a field of the core model joins the list's filters popover and is sent in `filters`, the same as in the Content Manager.

On _Roles_, the popover only shows once a plugin adds a filter, and that filter then applies together with the search. _API tokens_ has no popover: its route lists every token and reads no query, so that page ignores filters of this shape.

### Toolbar filter on a plugin-defined value

A filter on a value the core model doesn't have, for example a custom scope, uses `placement: 'toolbar'`. It renders on the right of the toolbar, like the Content Manager's locale picker.

The plugin provides a `Component`: core passes it `value` and `onChange` and keeps the URL in sync. The component loads its own options with hooks, usually rendering `unstable_SettingsListToolbarSelect`.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/components/TeamFilter.jsx"
import { unstable_SettingsListToolbarSelect as SettingsListToolbarSelect } from '@strapi/admin/strapi-admin';

// useGetTeamsQuery is a data-fetching hook of your plugin
import { useGetTeamsQuery } from '../services/teams';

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

// useGetTeamsQuery is a data-fetching hook of your plugin
import { useGetTeamsQuery } from '../services/teams';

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

The example passes the following props to `unstable_SettingsListToolbarSelect`, in addition to the `value` and `onChange` that core passes to the component:

| Prop | Description |
|------|-------------|
| `label` | Label of the dropdown. |
| `placeholder` | Option that clears the filter. |
| `options` | Options of the dropdown, as `{ label, value }` objects. |
| `isLoading` | Whether the options are loading. While `isLoading` is `true`, the dropdown keeps a value from the URL. Once the options are loaded, it clears the value if no option matches it, for example from an outdated link. Without `isLoading`, a value from the URL is cleared before the options arrive. |

Picking an option brings a paginated list back to its first page.

The dropdown's value goes to the URL and to the list request as `plugins[<pluginId>][<name>]`, for example `plugins[my-plugin][team]=blue`. It stays apart from `filters`, which the server validates against the core model. The lists only send the values of registered dropdowns, so a link with a `plugins` value that no dropdown reads does not filter anything.

### Applying a toolbar filter on the server

Core never applies a toolbar filter's value. The _Roles_, _Users_, and _Audit logs_ routes, as well as the audit logs export, drop `plugins` from the query before they read the database, and the _API tokens_ route reads no query at all. The plugin applies the value itself, in 2 parts:

1. A middleware on the list route reads `ctx.request.query.plugins[<pluginId>]` and keeps the value for the request, for example in an `AsyncLocalStorage` store or with [`strapi.requestContext`](/cms/backend-customization/requests-responses#accessing-the-request-context-anywhere). Attach the middleware to the routes, for example in their `config.middlewares`, rather than comparing `ctx.path`: the _Users_ and _Roles_ pages request `/admin/users/` and `/admin/roles/`, with a trailing slash.
2. A query scope registered with `strapi.db.unstable_scopes.register()` turns that value into a `where` condition on the listed model. `strapi.db.unstable_scopes` is experimental too: its name and contract can change in a minor release.

On _Audit logs_, the export streams its rows after the controller returns, but core reads them in the request's async context. A scope that reads an `AsyncLocalStorage` store or `strapi.requestContext` therefore applies to the export as it does to the list. The options of the _User_ filter come from `GET /admin/audit-logs/users`, which a scope on `admin::audit-log` does not narrow. A scope on `admin::user` narrows the users it loads.

:::caution
The export's continuation token and audit event only cover `filters`, not `plugins`. Enforce the plugin's own scope on the server, and never trust the `plugins` value for access control.
:::

## Extending the Releases list

<UnstableBadge />

The Releases list page (`@strapi/content-releases`) has 2 hooks of the same kind as the [Media Library](/cms/plugins-development/media-library-extensions) ones. The `content-releases` plugin creates both hooks in its own `register`, whether or not the Releases feature is enabled, so `registerHook` never throws for these hooks. Register handlers from the plugin's `bootstrap`, which runs after every plugin's `register`.

`@strapi/content-releases/strapi-admin` exports 3 TypeScript types for these 2 hooks:

* `unstable_InjectReleasesColumnsArgs`: the argument of the column hook
* `unstable_InjectReleasesFiltersArgs`: the argument of the filter hook
* `unstable_ReleasesTableHeader`: an entry of the `displayedHeaders` array of the column hook

### Adding a column

The `ContentReleases/pages/Releases/unstable_inject-column-in-table` hook receives `{ displayedHeaders }` and returns it, like the [Media Library's column hook](/cms/plugins-development/media-library-extensions#adding-a-column).

The core headers, in order: `name`, `status`, `schedule`, `entries`, and `releaseCondition`. `name` stays first; other headers render after it, in the order the handler returns.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/hooks/addScopeColumn.jsx"
// ScopeChip is a component of your plugin
import { ScopeChip } from '../components/ScopeChip';

export const addScopeColumn = ({ displayedHeaders }) => ({
  displayedHeaders: [
    ...displayedHeaders,
    {
      name: 'my-plugin.scope',
      label: { id: 'my-plugin.releases.scope', defaultMessage: 'Scope' },
      cellFormatter: (release) => <ScopeChip release={release} />,
    },
  ],
});
```

```js title="my-plugin/admin/src/index.js"
import { addScopeColumn } from './hooks/addScopeColumn';

export default {
  bootstrap(app) {
    app.registerHook(
      'ContentReleases/pages/Releases/unstable_inject-column-in-table',
      addScopeColumn
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/hooks/addScopeColumn.tsx"
import type { unstable_InjectReleasesColumnsArgs as InjectReleasesColumnsArgs } from '@strapi/content-releases/strapi-admin';

// ScopeChip is a component of your plugin
import { ScopeChip } from '../components/ScopeChip';

export const addScopeColumn = ({ displayedHeaders }: InjectReleasesColumnsArgs) => ({
  displayedHeaders: [
    ...displayedHeaders,
    {
      name: 'my-plugin.scope',
      label: { id: 'my-plugin.releases.scope', defaultMessage: 'Scope' },
      cellFormatter: (release) => <ScopeChip release={release} />,
    },
  ],
});
```

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

import { addScopeColumn } from './hooks/addScopeColumn';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'ContentReleases/pages/Releases/unstable_inject-column-in-table',
      addScopeColumn
    );
  },
};
```

</TabItem>
</Tabs>

A header named like a core column renders the core cell instead of the handler's. A header with no `name` or no `label`, or whose `name` is already shown, is skipped, and a `cellFormatter` that is not a function leaves the cell empty. Plugin columns are never sortable: the Sort menu only lists the server's own fields. `cellFormatter` receives the release as the list returns it, and a click on a link or a control inside a plugin cell does not open the release.

### Adding a filter

The `ContentReleases/pages/Releases/unstable_inject-in-filters` hook receives `{ displayedFilters }`, empty without a plugin, and returns it. Like the Media Library, the Releases list has no filters popover, so it only accepts the toolbar shape, `{ placement: 'toolbar', pluginId, name, Component }`. The same `Component` registered for the [Settings lists](#toolbar-filter-on-a-plugin-defined-value) or the [Media Library](/cms/plugins-development/media-library-extensions#adding-a-filter) works here too, since core passes it the same `value` and `onChange` props.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/admin/src/index.js"
import { ScopeFilter } from './components/ScopeFilter';

export default {
  bootstrap(app) {
    app.registerHook(
      'ContentReleases/pages/Releases/unstable_inject-in-filters',
      ({ displayedFilters }) => ({
        displayedFilters: [
          ...displayedFilters,
          { placement: 'toolbar', pluginId: 'my-plugin', name: 'scope', Component: ScopeFilter },
        ],
      })
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import type { unstable_InjectReleasesFiltersArgs as InjectReleasesFiltersArgs } from '@strapi/content-releases/strapi-admin';

import { ScopeFilter } from './components/ScopeFilter';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'ContentReleases/pages/Releases/unstable_inject-in-filters',
      ({ displayedFilters }: InjectReleasesFiltersArgs) => ({
        displayedFilters: [
          ...displayedFilters,
          { placement: 'toolbar', pluginId: 'my-plugin', name: 'scope', Component: ScopeFilter },
        ],
      })
    );
  },
};
```

</TabItem>
</Tabs>

The filter sits on the right of the filter bar, before Sort, and on a row of its own on small screens. The core filters stay in the filters popover. The page sends its value with `GET /content-releases`, under `plugins[<pluginId>][<name>]`, and keeps it in the URL across sort, pagination, and the core filters. A toolbar filter counts as a filter: "Clear all" shows, the empty state says that no release matches the filters, and both clear it together with the core filters.

### Applying a filter on the server

`GET /content-releases` drops `plugins` from the query before it validates and queries, the same as the Settings lists and Media Library routes. The route belongs to `plugin::content-releases`, not to `@strapi/admin`: find it in `strapi.plugin('content-releases').routes.release.routes` by its handler, `release.findPage`, add a middleware to it, and apply the value with a query scope on `plugin::content-releases.release`, as described for the [Settings lists](#applying-a-toolbar-filter-on-the-server).

:::caution
The core filters leave the pending releases count and the status counts alone, but a query scope also narrows them. The license limit reads the pending releases count, so a scope that narrows it must keep that limit counting every pending release.
:::

## Extending the Release details page

<UnstableBadge />

The Release details page (`@strapi/content-releases`) has one hook of the same kind as the [Releases list column hook](#adding-a-column). `@strapi/content-releases` creates it in its own `register`, whether or not the Releases feature is enabled, so `registerHook` never throws for this hook. Register a handler from the plugin's `bootstrap`, which runs after every plugin's `register`.

`@strapi/content-releases/strapi-admin` exports the TypeScript type of this hook's argument: `unstable_InjectReleaseDetailsColumnsArgs`.

### Adding a column to the entries table

The `ContentReleases/pages/ReleaseDetails/unstable_inject-column-in-table` hook receives `{ displayedHeaders }` and returns it, with the same checks and warnings as the [Releases list column hook](#adding-a-column).

The core headers, in order: `name`, `locale` (only on a project with the i18n plugin), `content-type`, `action`, and `status`. `name` stays first; other headers render after it, in the order the handler returns. A plugin must not name a header `locale`, even on a project without the i18n plugin: the core cell for `locale` always shows, so a plugin header with that name loses its cell. The row actions at the end of each row have no header, and a plugin cannot move them.

`cellFormatter` receives the release action as `GET /content-releases/:id/actions` returns it. In a release that already ran, the action's `entry` is `null` when the entry was deleted after the release ran. A plugin that adds its own field to the actions, for example through a route middleware, reads that field from the action in `cellFormatter`.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/hooks/addFruitColumn.jsx"
// FruitCell is a component of your plugin
import { FruitCell } from '../components/FruitCell';

export const addFruitColumn = ({ displayedHeaders }) => ({
  displayedHeaders: [
    ...displayedHeaders,
    {
      name: 'my-plugin.fruit',
      label: { id: 'my-plugin.fruit', defaultMessage: 'Fruit' },
      cellFormatter: (action) => <FruitCell action={action} />,
    },
  ],
});
```

```js title="my-plugin/admin/src/index.js"
import { addFruitColumn } from './hooks/addFruitColumn';

export default {
  bootstrap(app) {
    app.registerHook(
      'ContentReleases/pages/ReleaseDetails/unstable_inject-column-in-table',
      addFruitColumn
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/hooks/addFruitColumn.tsx"
import type { unstable_InjectReleaseDetailsColumnsArgs as InjectReleaseDetailsColumnsArgs } from '@strapi/content-releases/strapi-admin';

// FruitCell is a component of your plugin
import { FruitCell } from '../components/FruitCell';

export const addFruitColumn = ({ displayedHeaders }: InjectReleaseDetailsColumnsArgs) => ({
  displayedHeaders: [
    ...displayedHeaders,
    {
      name: 'my-plugin.fruit',
      label: { id: 'my-plugin.fruit', defaultMessage: 'Fruit' },
      cellFormatter: (action) => <FruitCell action={action} />,
    },
  ],
});
```

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

import { addFruitColumn } from './hooks/addFruitColumn';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'ContentReleases/pages/ReleaseDetails/unstable_inject-column-in-table',
      addFruitColumn
    );
  },
};
```

</TabItem>
</Tabs>
