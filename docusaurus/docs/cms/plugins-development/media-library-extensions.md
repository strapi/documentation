---
title: Media Library extensions
description: Add columns, filters, and badges to the Media Library from a plugin, and mark files and folders as read-only.
pagination_prev: cms/plugins-development/admin-request-headers
pagination_next: cms/plugins-development/server-api
displayed_sidebar: cmsSidebar
tags:
- admin panel
- admin panel customization
- admin panel API
- hooks API
- Media Library
- plugins development
---

import Prerequisite from '/docs/snippets/plugins-development-create-plugin-prerequisite-admin-panel.md'

# Admin Panel API: Media Library extensions

<Tldr>

A plugin can extend the [Media Library](/cms/features/media-library) page. 2 experimental [hooks](/cms/plugins-development/admin-hooks) add a column to the table view and a dropdown filter to the toolbar. An experimental API lets a plugin show a badge next to the name of each file and folder in the grid view. 2 properties, set by the plugin's server code on the responses the page reads, mark files and folders as read-only.

</Tldr>

<Prerequisite />

These extensions only apply to the current Media Library page, from `@strapi/upload`. The [previous Media Library](/cms/features/media-library#use-legacy-media-library) ignores them.

The column and filter hooks work like the [Settings list hooks](/cms/plugins-development/list-extensions), with the same shape. The upload plugin creates them in its `register`, so register handlers from a plugin's `bootstrap`, which runs after every plugin's `register`.

`@strapi/upload/strapi-admin` exports 4 TypeScript types for these 2 hooks:

* `unstable_InjectMediaLibraryColumnsArgs`: the argument of the column hook
* `unstable_InjectMediaLibraryFiltersArgs`: the argument of the filter hook
* `unstable_MediaLibraryTableHeader`: an entry of the `displayedHeaders` array of the column hook
* `unstable_MediaLibraryTableItem`: the row that a column's `cellFormatter` receives

:::caution
The 2 hooks and their 4 types are experimental, hence the `unstable_` prefix on their names. Their shape can change in a minor release.
:::

## Adding a column

<UnstableBadge />

The `Admin/MediaLibrary/pages/Assets/unstable_inject-column-in-table` hook receives `{ displayedHeaders }` and returns it. Unlike the [Settings list hook](/cms/plugins-development/list-extensions#adding-columns), it takes no `list` argument: the Media Library has a single list.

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

## Adding a filter

<UnstableBadge />

The `Admin/MediaLibrary/pages/Assets/unstable_inject-in-filters` hook receives `{ displayedFilters }`, empty without a plugin, and returns it. The Media Library has no filters popover, so it only accepts the toolbar shape, `{ placement: 'toolbar', pluginId, name, Component }`, and skips any other entry. The same `Component` registered for the [Settings lists](/cms/plugins-development/list-extensions#toolbar-filter-on-a-plugin-defined-value) works here too, since core passes it the same `value` and `onChange` props. If 2 entries share the same `pluginId` and `name`, the page keeps the first one and logs a console warning for each entry it skips.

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
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import type { unstable_InjectMediaLibraryFiltersArgs as InjectMediaLibraryFiltersArgs } from '@strapi/upload/strapi-admin';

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
2. A query scope registered with `strapi.db.unstable_scopes.register()` turns that value into a `where` condition on the `plugin::upload.file` or `plugin::upload.folder` model, the same as for the [Settings lists](/cms/plugins-development/list-extensions#applying-a-toolbar-filter-on-the-server).

Name the filter's `name` with letters, digits, `_`, and `-` only, and avoid a name made only of digits: the page reads it back from the query string as an object key, and other characters break it.

## Adding item badges

<UnstableBadge />

A plugin shows a badge next to the name of each file and folder card in the grid view with `app.getPlugin('upload').apis.unstable_addItemBadge({ pluginId, useBadge })`, called from the plugin's `register` or `bootstrap`. The plugin only describes the badge, core draws it, so every badge looks and sits the same way.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/index.jsx"
export default {
  bootstrap(app) {
    app.getPlugin('upload').apis.unstable_addItemBadge({
      pluginId: 'my-plugin',
      useBadge({ kind, item }) {
        if (kind === 'folder') {
          return { label: 'Folder', icon: <FolderIcon /> };
        }

        return item.mime === 'application/pdf'
          ? { label: 'PDF document', text: 'PD', color: '#b72b1a' }
          : null;
      },
    });
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/index.tsx"
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import type {
  unstable_AddMediaLibraryItemBadge as AddMediaLibraryItemBadge,
  unstable_MediaLibraryItemBadgeProps as MediaLibraryItemBadgeProps,
} from '@strapi/upload/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    // `apis` is typed as `Record<string, unknown>`, so narrow the entry to its exported type
    const addItemBadge = app.getPlugin('upload').apis
      .unstable_addItemBadge as AddMediaLibraryItemBadge;

    addItemBadge({
      pluginId: 'my-plugin',
      useBadge({ kind, item }: MediaLibraryItemBadgeProps) {
        if (kind === 'folder') {
          return { label: 'Folder', icon: <FolderIcon /> };
        }

        return item.mime === 'application/pdf'
          ? { label: 'PDF document', text: 'PD', color: '#b72b1a' }
          : null;
      },
    });
  },
};
```

</TabItem>
</Tabs>

- `useBadge` receives `{ kind: 'file', item }` or `{ kind: 'folder', item }`. `item` is the file or folder already in the list, so a badge sends no request of its own.
- `useBadge` runs as a hook, the same way a [document action](/cms/plugins-development/content-manager-apis#adddocumentaction) component does: it can call other hooks, and core renders each registration in its own component.
- `useBadge` returns a description, or `null` for no badge, which leaves no gap. Any other value, such as `undefined` or `false`, is invalid. A description has either a `text` or an `icon`, never both:

| Property | Type | Description |
|----------|------|-------------|
| `label` | `string` | Tooltip and accessible name of the badge, already translated. Required, and cannot be empty or only spaces. |
| `text` | `string` | 1 or 2 visible characters, drawn in white on `color`. An emoji counts as one character. |
| `color` | `string` | Background of `text`, as a CSS color, for example `#b72b1a`. Design system color names, `var()`, `env()`, and keywords such as `inherit` are invalid. Keep a contrast of at least 4.5:1 with the white text. |
| `icon` | `React.ReactElement` | Icon drawn on a neutral background instead of `text` and `color`, for example `<FolderIcon />`. It must be decorative, not focusable or interactive: the badge itself is not a tab stop. |

- Core checks every description. An invalid one shows no badge, and core logs a single console warning per plugin, with its `pluginId`.
- Core owns the badge's size (a 22px circle), alignment, and spacing, which are the same on asset and folder cards. The badge renders after the name and the [read-only lock](#marking-files-and-folders-as-read-only). Badges only show in the grid view, on the Media Library page and in the Content Manager's [asset picker](/cms/features/content-manager#asset-picker).
- Badges from several plugins render in the order they were registered. Calling `unstable_addItemBadge` again with the same `pluginId` replaces its earlier badge. The call returns a function that removes the badge. Register badges from `register` or `bootstrap`: the list reads them when it renders, so a badge added or removed later only shows at the next render.
- `@strapi/upload/strapi-admin` exports the types for this API: `unstable_MediaLibraryItemBadgeProps` for `useBadge`'s argument, `unstable_MediaLibraryItemBadgeDescription` for its return value, and `unstable_AddMediaLibraryItemBadge` for the function itself.

:::caution
`unstable_addItemBadge` and its types are experimental, hence the `unstable_` prefix on their names. Their shape can change in a minor release. The registration has no runtime check on `pluginId` or `useBadge`: only the types constrain them.
:::

## Marking files and folders as read-only

A plugin's server code can mark a file or folder as read-only, for example an asset that an external system manages. The Media Library still shows the item, but blocks changes to it.

The files and folders that the Media Library receives from the server accept 2 optional properties:

| Property | Type | Description |
|----------|------|-------------|
| `readOnly` | `boolean` | When `true`, the Media Library locks the item: a lock icon shows next to its name, its checkbox is disabled, and it cannot be edited, replaced, renamed, moved, deleted, or dragged. Core never sets this property. |
| `readOnlyReason` | `string` | Text shown in a tooltip when the user hovers the lock icon, explaining why the item is read-only. Without it, the tooltip reads "Read-only". |

<ThemedImage
  alt="Media Library grid with a writable file and a read-only file: the read-only file has a disabled checkbox and a lock icon, and hovering the lock shows the reason"
  sources={{
    light: '/img/assets/media-library/media-library_read-only-item.png',
    dark: '/img/assets/media-library/media-library_read-only-item_DARK.png',
  }}
/>

The Media Library reads files and folders from 5 admin routes of the upload plugin. These are not the [REST API](/cms/api/rest/upload) routes under `/api/upload`:

| Route | Handler | Response body |
|-------|---------|---------------|
| `GET /upload/files` | `admin-file.find` | `{ results, pagination }` |
| `GET /upload/files/:id` | `admin-file.findOne` | The file itself |
| `GET /upload/folders` | `admin-folder.find` | `{ data }`, plus `pagination` when the request asks for a page |
| `GET /upload/folders/:id` | `admin-folder.findOne` | `{ data }` |
| `GET /upload/folder-structure` | `admin-folder.getStructure` | `{ data }`, a tree of folders nested in `children`. Each folder of the tree only has its `id`, `name`, and `children`. |

The Media Library reads each response separately. An item flagged in one response but not in another locks only in some views, so flag the item in every response that can return it.

To flag the items, add a middleware to these 5 routes from the plugin's server `register`, which runs before the upload routes are registered, as for [a filter](#applying-a-filter-on-the-server). The middleware waits for the controller, then sets the properties on the items of `ctx.body`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/server/src/register.js"
const READ_HANDLERS = [
  'admin-file.find',
  'admin-file.findOne',
  'admin-folder.find',
  'admin-folder.findOne',
  'admin-folder.getStructure',
];

module.exports = ({ strapi }) => {
  const flag = (item) => {
    // isLocked is a rule of your plugin, for example the IDs that an external system manages
    if (strapi.plugin('my-plugin').service('locks').isLocked(item)) {
      item.readOnly = true;
      item.readOnlyReason = 'Managed by the DAM sync';
    }

    // Folders of GET /upload/folder-structure nest their subfolders in children
    if (Array.isArray(item.children)) {
      item.children.forEach(flag);
    }
  };

  const flagReadOnlyItems = async (ctx, next) => {
    await next();

    if (ctx.status !== 200 || !ctx.body) {
      return;
    }

    const items = ctx.body.results ?? ctx.body.data ?? ctx.body;
    [].concat(items).forEach(flag);
  };

  const { admin } = strapi.plugin('upload').routes;

  admin.routes
    .filter((route) => READ_HANDLERS.includes(route.handler))
    .forEach((route) => {
      route.config = route.config ?? {};
      route.config.middlewares = [...(route.config.middlewares ?? []), flagReadOnlyItems];
    });
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/server/src/register.ts"
import type { Core } from '@strapi/strapi';

type MediaLibraryItem = {
  readOnly?: boolean;
  readOnlyReason?: string;
  children?: unknown;
};

const READ_HANDLERS = [
  'admin-file.find',
  'admin-file.findOne',
  'admin-folder.find',
  'admin-folder.findOne',
  'admin-folder.getStructure',
];

export default ({ strapi }: { strapi: Core.Strapi }) => {
  const flag = (item: MediaLibraryItem) => {
    // isLocked is a rule of your plugin, for example the IDs that an external system manages
    if (strapi.plugin('my-plugin').service('locks').isLocked(item)) {
      item.readOnly = true;
      item.readOnlyReason = 'Managed by the DAM sync';
    }

    // Folders of GET /upload/folder-structure nest their subfolders in children
    if (Array.isArray(item.children)) {
      item.children.forEach(flag);
    }
  };

  const flagReadOnlyItems: Core.MiddlewareHandler = async (ctx, next) => {
    await next();

    if (ctx.status !== 200 || !ctx.body) {
      return;
    }

    const body = ctx.body as { results?: unknown; data?: unknown };
    const items = (body.results ?? body.data ?? body) as MediaLibraryItem | MediaLibraryItem[];
    ([] as MediaLibraryItem[]).concat(items).forEach(flag);
  };

  const { admin } = strapi.plugin('upload').routes as Record<string, Core.Router>;

  admin.routes
    .filter((route) => READ_HANDLERS.includes(route.handler as string))
    .forEach((route) => {
      route.config = route.config ?? {};
      route.config.middlewares = [...(route.config.middlewares ?? []), flagReadOnlyItems];
    });
};
```

</TabItem>
</Tabs>

:::caution
`readOnly` only changes what the Media Library displays. Core's upload routes don't enforce it, and the Content Manager's [asset picker](/cms/features/content-manager#asset-picker) can still pick a read-only file for a media field. The flag also covers the item only: deleting or moving a writable folder still changes the read-only items inside it. The plugin's server code must refuse these changes itself, for example with a middleware on the upload routes that change files and folders.
:::
