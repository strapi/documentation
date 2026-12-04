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

4 experimental [hooks](/cms/plugins-development/admin-hooks) let a plugin extend list views in the admin panel: the API tokens, roles, users, and audit logs lists in _Settings_, and the [Media Library](/cms/features/media-library). `unstable_inject-column-in-table` adds a column with a custom cell. `unstable_inject-in-filters` adds a filter: either one on a core field that joins the existing filters popover (Settings only), or a plugin-defined dropdown that renders in the toolbar and that the plugin applies on the server (Settings and Media Library).

</Tldr>

<Prerequisite />

:::caution
Both hooks are experimental, hence the `unstable_` prefix on their names and on the exported types. Their shape can change in a minor release.
:::

These hooks work like the Content Manager list view hooks, such as the `inject-column-in-table` hook described in [Admin hooks](/cms/plugins-development/admin-hooks#using-predefined-hooks). They apply to 4 Settings lists: _API tokens_, _Roles_, _Users_, and _Audit logs_. The [Media Library](#media-library) page uses a separate pair of hooks with the same shape. With no handler registered, these lists are unchanged.

## Adding columns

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

## Media Library

The [Media Library](/cms/features/media-library) page (`@strapi/upload`, not the legacy one) has 2 hooks of the same kind. The upload plugin creates them in its `register`, so register handlers from a plugin's `bootstrap`, which runs after every plugin's `register`. `@strapi/upload/strapi-admin` exports the argument types with the `unstable_` prefix: `unstable_InjectMediaLibraryColumnsArgs`, `unstable_InjectMediaLibraryFiltersArgs`, `unstable_MediaLibraryTableHeader`, and `unstable_MediaLibraryTableItem`.

:::caution
These hooks are experimental too, hence the `unstable_` prefix on their names and on the exported types. Their shape can change in a minor release.
:::

### Adding a column

The `Admin/MediaLibrary/pages/Assets/unstable_inject-column-in-table` hook receives `{ displayedHeaders }` and returns it. Unlike the Settings list hook, it takes no `list` argument: the Media Library has a single list.

The core headers, in order: `name`, `createdAt`, `updatedAt`, `size`, and `actions`. `name` stays first and `actions` stays last; other headers render between them, in the order the handler returns.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/hooks/addTeamColumn.jsx"
// TeamChip is a component of your plugin
import { TeamChip } from '../components/TeamChip';

export const addTeamColumn = ({ displayedHeaders }) => {
  const index = displayedHeaders.findIndex(({ name }) => name === 'createdAt');
  const team = {
    name: 'my-plugin.team',
    label: { id: 'my-plugin.media.team', defaultMessage: 'Team' },
    cellFormatter: (item) => <TeamChip item={item} />,
  };

  return {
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
      'Admin/MediaLibrary/pages/Assets/unstable_inject-column-in-table',
      addTeamColumn
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/hooks/addTeamColumn.tsx"
import type { unstable_InjectMediaLibraryColumnsArgs as InjectMediaLibraryColumnsArgs } from '@strapi/upload/strapi-admin';

// TeamChip is a component of your plugin
import { TeamChip } from '../components/TeamChip';

export const addTeamColumn = ({ displayedHeaders }: InjectMediaLibraryColumnsArgs) => {
  const index = displayedHeaders.findIndex(({ name }) => name === 'createdAt');
  const team: (typeof displayedHeaders)[number] = {
    name: 'my-plugin.team',
    label: { id: 'my-plugin.media.team', defaultMessage: 'Team' },
    cellFormatter: (item) => <TeamChip item={item} />,
  };

  return {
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
      'Admin/MediaLibrary/pages/Assets/unstable_inject-column-in-table',
      addTeamColumn
    );
  },
};
```

</TabItem>
</Tabs>

`cellFormatter` receives the row instead of a list item: `{ kind: 'folder', folder }` or `{ kind: 'asset', asset }`. A header named like a core column renders the core cell instead of the handler's. A header with no `name` or no `label`, or whose `name` is already shown, is skipped, and a `cellFormatter` that is not a function leaves the cell empty.

Plugin columns show in the table view from the desktop breakpoint, like the dates. The grid view and the Content Manager's media field picker don't show them.

### Adding a filter

The `Admin/MediaLibrary/pages/Assets/unstable_inject-in-filters` hook receives `{ displayedFilters }`, empty without a plugin, and returns it. The Media Library has no filters popover, so it only accepts the toolbar shape, `{ placement: 'toolbar', pluginId, name, Component }`, and skips any other entry. The same `Component` registered for the Settings lists works here too, since core passes it the same `value` and `onChange` props. If two entries share the same `pluginId` and `name`, the page keeps the first one and logs a console warning for each entry it skips.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/admin/src/index.js"
import { TeamFilter } from './components/TeamFilter';

export default {
  bootstrap(app) {
    app.registerHook(
      'Admin/MediaLibrary/pages/Assets/unstable_inject-in-filters',
      ({ displayedFilters }) => ({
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

```ts title="my-plugin/admin/src/index.ts"
import type {
  StrapiApp,
  unstable_InjectMediaLibraryFiltersArgs as InjectMediaLibraryFiltersArgs,
} from '@strapi/upload/strapi-admin';

import { TeamFilter } from './components/TeamFilter';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'Admin/MediaLibrary/pages/Assets/unstable_inject-in-filters',
      ({ displayedFilters }: InjectMediaLibraryFiltersArgs) => ({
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

The filter sits on the right of the toolbar, before Sort, and on a row of its own on small screens. The page sends its value with both list requests, `GET /upload/files` and `GET /upload/folders`, under `plugins[<pluginId>][<name>]`, for example `plugins[my-plugin][team]=blue`. The value stays in the URL across folder navigation, search, sort, and the core filters, so a link with it reproduces the filtered list. When nothing matches, the page says that no item matches the filters, and its "Clear filters" link also clears the toolbar filter. The item count in the header, the folder tree, and the Content Manager's media field picker don't read it.

### Applying a filter on the server

Core never applies a toolbar filter's value: `GET /upload/files` and `GET /upload/folders` drop `plugins` from the query before they read the database. These routes belong to `plugin::upload`, not to `@strapi/admin`, so apply the value from the plugin's own server code, in 2 parts:

1. From the plugin's server `register`, which runs before the upload routes are registered, find the 2 routes in `strapi.plugin('upload').routes.admin.routes` by their handler (`admin-file.find` and `admin-folder.find`) and add a middleware to their `config.middlewares`. The middleware reads `ctx.request.query.plugins[<pluginId>]` and keeps the value for the request, for example with [`strapi.requestContext`](/cms/backend-customization/requests-responses#accessing-the-request-context-anywhere).
2. A query scope registered with `strapi.db.unstable_scopes.register()` turns that value into a `where` condition on the `plugin::upload.file` or `plugin::upload.folder` model, the same as for the Settings lists.

Name the filter's `name` with letters, digits, `_`, and `-` only, and avoid a name made only of digits: the page reads it back from the query string as an object key, and other characters break it.
