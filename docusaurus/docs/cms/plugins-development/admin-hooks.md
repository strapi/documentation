---
title: Admin hooks
description: Create and register hooks in Strapi plugins to let other plugins add personalized behavior to your application.
pagination_prev: cms/plugins-development/admin-redux-store
pagination_next: cms/plugins-development/list-extensions
displayed_sidebar: cmsSidebar
tags:
- admin panel
- admin panel customization
- admin panel API
- hooks API
- plugins development
---

import Prerequisite from '/docs/snippets/plugins-development-create-plugin-prerequisite-admin-panel.md'

# Admin Panel API: Hooks

<Tldr>

The Hooks API lets plugins create extension points (`createHook` in `register`) and subscribe to them (`registerHook` in `bootstrap`). Hooks run in series, waterfall, or parallel. Strapi includes predefined hooks for the Content Manager's List and Edit views.

</Tldr>

The Hooks API allows a plugin to create and register hooks, i.e. places in the application where plugins can add personalized behavior.

<Prerequisite />

## Creating hooks

Create hook extension points with `createHook()` during the [`register`](/cms/plugins-development/admin-panel-api#register) lifecycle. This declares that your plugin provides an extension point that other plugins can subscribe to.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/admin/src/index.js"
export default {
  register(app) {
    app.createHook('My-PLUGIN/MY_HOOK');
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

export default {
  register(app: StrapiApp) {
    app.createHook('My-PLUGIN/MY_HOOK');
  },
};
```

</TabItem>
</Tabs>

:::note
For predictable interoperability between plugins, use stable namespaced hook IDs such as `my-plugin/my-hook`.
:::

## Subscribing to hooks

Subscribe to hooks with `registerHook()` during the [`bootstrap`](/cms/plugins-development/admin-panel-api#bootstrap) lifecycle, once all plugins are loaded. The callback receives arguments from the hook caller and should return the (optionally mutated) data.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-other-plugin/admin/src/index.js"
export default {
  bootstrap(app) {
    app.registerHook('My-PLUGIN/MY_HOOK', (...args) => {
      console.log(args);

      // important: return the mutated data
      return args;
    });
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-other-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook('My-PLUGIN/MY_HOOK', (...args: unknown[]) => {
      console.log(args);

      // important: return the mutated data
      return args;
    });
  },
};
```

</TabItem>
</Tabs>

Async callbacks are also supported:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-other-plugin/admin/src/index.js"
export default {
  bootstrap(app) {
    app.registerHook('My-PLUGIN/MY_HOOK', async (data) => {
      const enrichedData = await fetchExternalData(data);

      // always return data for waterfall hooks
      return enrichedData;
    });
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-other-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook('My-PLUGIN/MY_HOOK', async (data: unknown) => {
      const enrichedData = await fetchExternalData(data);

      // always return data for waterfall hooks
      return enrichedData;
    });
  },
};
```

</TabItem>
</Tabs>

## Running hooks

Hooks can be run in 3 modes:

| Mode | Function | Return value |
|---|---|---|
| Series | `runHookSeries` | Array of results from each function, in order |
| Parallel | `runHookParallel` | Array of resolved promise results, in order |
| Waterfall | `runHookWaterfall` | Single value after all transformations applied sequentially |

:::caution
For `runHookWaterfall`, each subscriber must return the transformed value so that the next subscriber in the chain receives it. Failing to return a value will break the chain.
:::

## Using predefined hooks

Strapi includes predefined hooks for the Content Manager's List and Edit views. 2 of the List view hooks are experimental: they add a column to the bulk publish modal and change the selection label. Experimental hooks also add columns and filters to some Settings lists, as described in [Settings list columns and filters](/cms/plugins-development/list-extensions). Others add columns and filters to the Media Library, as described in [Media Library extensions](/cms/plugins-development/media-library-extensions). The [release details page](#unstable_inject-group-by-options) and the [release select of the Content Manager](#unstable_group-releases) have their own experimental hooks too.

### `INJECT-COLUMN-IN-TABLE`

The `Admin/CM/pages/ListView/inject-column-in-table` hook can add or mutate columns in the List view of the [Content Manager](/cms/intro):

```tsx
runHookWaterfall(INJECT_COLUMN_IN_TABLE, {
  displayedHeaders: ListFieldLayout[],
  layout: ListFieldLayout,
});
```

The following example subscribes to this hook to add a custom "External id" column:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/admin/src/index.js"
export default {
  bootstrap(app) {
    app.registerHook(
      'Admin/CM/pages/ListView/inject-column-in-table',
      ({ displayedHeaders, layout }) => {
        return {
          displayedHeaders: [
            ...displayedHeaders,
            {
              attribute: { type: 'custom' },
              label: 'External id',
              name: 'externalId',
              searchable: false,
              sortable: false,
              cellFormatter: (document) => document.externalId,
            },
          ],
          layout,
        };
      }
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'Admin/CM/pages/ListView/inject-column-in-table',
      ({ displayedHeaders, layout }) => {
        return {
          displayedHeaders: [
            ...displayedHeaders,
            {
              attribute: { type: 'custom' },
              label: 'External id',
              name: 'externalId',
              searchable: false,
              sortable: false,
              cellFormatter: (document) => document.externalId,
            },
          ],
          layout,
        };
      }
    );
  },
};
```

</TabItem>
</Tabs>

**ListFieldLayout and ListLayout type definitions**:

<ExpandableContent>

```tsx
interface ListFieldLayout {
  /**
   * The attribute data from the content-type's schema for the field
   */
  attribute: Attribute.Any | { type: 'custom' };
  /**
   * Typically used by plugins to render a custom cell
   */
  cellFormatter?: (
    data: Document,
    header: Omit<ListFieldLayout, 'cellFormatter'>,
    { collectionType, model }: { collectionType: string; model: string }
  ) => React.ReactNode;
  label: string | MessageDescriptor;
  /**
   * the name of the attribute we use to display the actual name e.g. relations
   * are just ids, so we use the mainField to display something meaninginful by
   * looking at the target's schema
   */
  mainField?: string;
  name: string;
  searchable?: boolean;
  sortable?: boolean;
}

interface ListLayout {
  layout: ListFieldLayout[];
  components?: never;
  metadatas: {
    [K in keyof Contracts.ContentTypes.Metadatas]: Contracts.ContentTypes.Metadatas[K]['list'];
  };
  options: LayoutOptions;
  settings: LayoutSettings;
}

type LayoutOptions = Schema['options'] & Schema['pluginOptions'] & object;

interface LayoutSettings extends Contracts.ContentTypes.Settings {
  displayName?: string;
  icon?: never;
}
```

</ExpandableContent>

### `UNSTABLE_INJECT-COLUMN-IN-BULK-PUBLISH` <UnstableBadge /> {#unstable_inject-column-in-bulk-publish}


:::caution
This hook is experimental, hence the `unstable_` prefix on its name and on its exported types. Its shape can change in a minor release.
:::

The `Admin/CM/pages/ListView/unstable_inject-column-in-bulk-publish` hook can add or mutate columns in the bulk publish modal. This modal opens when you [publish several entries at once](/cms/features/draft-and-publish#bulk-publishing-drafts) from the List view:

```tsx
runHookWaterfall(INJECT_COLUMN_IN_BULK_PUBLISH_TABLE, {
  displayedHeaders: InjectableBulkPublishHeader[],
  model: UID.ContentType,
});
```

The modal shows the following core headers, in this order: `documentId`, `name`, `status`, and `publicationStatus`. `name` is the main field, shown only when it is not `id` or `documentId`. The edit button column always stays last and is not part of `displayedHeaders`.

A header a plugin adds renders its cell with `cellFormatter(row, header, meta)`. `meta` holds `{ collectionType, model }`, like the `cellFormatter` of [`INJECT-COLUMN-IN-TABLE`](#inject-column-in-table), so a formatter can serve both tables. The header itself is lighter than a `ListFieldLayout`: it only takes `name`, `label`, and `cellFormatter`.

The following example adds a "Space" column after `status`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/index.js"
export default {
  bootstrap(app) {
    app.registerHook(
      'Admin/CM/pages/ListView/unstable_inject-column-in-bulk-publish',
      ({ displayedHeaders, model }) => {
        const index = displayedHeaders.findIndex(({ name }) => name === 'status');
        const space = {
          name: 'my-plugin.space',
          label: { id: 'my-plugin.space', defaultMessage: 'Space' },
          // SpaceCell is a component of your plugin
          cellFormatter: (row, _header, { model }) => (
            <SpaceCell documentId={row.documentId} model={model} />
          ),
        };

        return {
          model,
          displayedHeaders: [
            ...displayedHeaders.slice(0, index + 1),
            space,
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

```tsx title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import type {
  unstable_InjectBulkPublishColumnsArgs as InjectBulkPublishColumnsArgs,
  unstable_InjectableBulkPublishHeader as InjectableBulkPublishHeader,
} from '@strapi/content-manager/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'Admin/CM/pages/ListView/unstable_inject-column-in-bulk-publish',
      ({ displayedHeaders, model }: InjectBulkPublishColumnsArgs) => {
        const index = displayedHeaders.findIndex(({ name }) => name === 'status');
        const space: InjectableBulkPublishHeader = {
          name: 'my-plugin.space',
          label: { id: 'my-plugin.space', defaultMessage: 'Space' },
          // SpaceCell is a component of your plugin
          cellFormatter: (row, _header, { model }) => (
            <SpaceCell documentId={row.documentId} model={model} />
          ),
        };

        return {
          model,
          displayedHeaders: [
            ...displayedHeaders.slice(0, index + 1),
            space,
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

When writing a handler for this hook:

- Give plugin headers a name no core column uses, for example prefixed with the plugin id. A header that reuses the name of a core column conflicts with that column.
- Return the whole header list, as with `INJECT-COLUMN-IN-TABLE`: a handler that drops core headers removes those columns. Each modal gets its own copies of the core headers, so a handler that edits one in place only changes that modal.
- Never call hooks in `cellFormatter`. It is called as a plain function, in the modal and in the List view, and the rows change while the modal is open, once the validation fetch returns. Return a component that calls hooks instead, as `SpaceCell` above.
- Expect `row` to be the document the modal fetched for validation, not the List view row. That document has no field a plugin adds on the server, unless the plugin also adds that field to the validation response.
- `model` is typed `UID.ContentType` in the hook arguments and `string` in `meta`. `collectionType` in `meta` is always `collection-types`, since bulk publish only applies to collection types.

**InjectableBulkPublishHeader type definitions**:

<ExpandableContent>

```tsx
interface InjectableBulkPublishHeader {
  name: string;
  label: string | MessageDescriptor;
  cellFormatter?: (
    row: Document,
    header: InjectableBulkPublishHeader,
    meta: ListCellMeta
  ) => React.ReactNode;
}

interface InjectBulkPublishColumnsArgs {
  displayedHeaders: InjectableBulkPublishHeader[];
  model: UID.ContentType;
}

interface ListCellMeta {
  collectionType: string;
  model: string;
}
```

</ExpandableContent>

### `UNSTABLE_MUTATE-SELECTION-LABEL`


:::caution
This hook is experimental, hence the `unstable_` prefix on its name and on its exported types. Its shape can change in a minor release.
:::

The `Admin/CM/pages/ListView/unstable_mutate-selection-label` hook can change the label shown next to the bulk actions when entries are selected in the List view:

```tsx
runHookWaterfall(MUTATE_SELECTION_LABEL, {
  label: ReactNode,
  documents: Document[],
  model: UID.ContentType,
});
```

`label` is "2 entries selected" by default, or the label an earlier handler returned. The hook runs only when at least 1 row is selected.

The following example adds a plugin component after the default label:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/index.js"
export default {
  bootstrap(app) {
    app.registerHook(
      'Admin/CM/pages/ListView/unstable_mutate-selection-label',
      ({ label, documents, model }) => ({
        documents,
        model,
        label: (
          <>
            {label}
            {/* SelectionLabel is a component of your plugin */}
            <SelectionLabel documents={documents} model={model} />
          </>
        ),
      })
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import type { unstable_MutateSelectionLabelArgs as MutateSelectionLabelArgs } from '@strapi/content-manager/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'Admin/CM/pages/ListView/unstable_mutate-selection-label',
      ({ label, documents, model }: MutateSelectionLabelArgs) => ({
        documents,
        model,
        label: (
          <>
            {label}
            {/* SelectionLabel is a component of your plugin */}
            <SelectionLabel documents={documents} model={model} />
          </>
        ),
      })
    );
  },
};
```

</TabItem>
</Tabs>

When writing a handler for this hook:

- Rely on `id`, `documentId`, and `locale` only in `documents`, and load any other data in a component. `documents` are the selected List view rows. The selection survives pagination and is not refreshed when the list refetches. It can therefore hold rows from other pages, in the state they had when they were selected.
- Return the `label` you were given inside yours, so that other plugins and the count still show. A `null` or `undefined` label shows the count again.
- Never call hooks in the handler, because it runs during render. Return a component that loads its data with hooks, as `SelectionLabel` above.

`Table.ActionBar`, exported from `@strapi/admin/strapi-admin`, takes the same experimental `label` prop. Use it for any list built with `Table.Root` outside the Content Manager.

### `MUTATE-EDIT-VIEW-LAYOUT`

The `Admin/CM/pages/EditView/mutate-edit-view-layout` hook can mutate the Edit view layout of the [Content Manager](/cms/intro).

The following example subscribes to this hook to force all fields to full width:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/admin/src/index.js"
export default {
  bootstrap(app) {
    app.registerHook(
      'Admin/CM/pages/EditView/mutate-edit-view-layout',
      ({ layout, ...rest }) => {
        // Force all fields to full width in the default edit layout
        const updatedLayout = layout.map((rowGroup) =>
          rowGroup.map((row) => row.map((field) => ({ ...field, size: 12 })))
        );

        return {
          ...rest,
          layout: updatedLayout,
        };
      }
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'Admin/CM/pages/EditView/mutate-edit-view-layout',
      ({ layout, ...rest }) => {
        // Force all fields to full width in the default edit layout
        const updatedLayout = layout.map((rowGroup) =>
          rowGroup.map((row) => row.map((field) => ({ ...field, size: 12 })))
        );

        return {
          ...rest,
          layout: updatedLayout,
        };
      }
    );
  },
};
```

</TabItem>
</Tabs>

**EditLayout and EditFieldLayout type definitions:**

<ExpandableContent>

```tsx
interface EditLayout {
  layout: Array<Array<EditFieldLayout[]>>;
  components: {
    [uid: string]: {
      layout: Array<EditFieldLayout[]>;
      settings: Contracts.Components.ComponentConfiguration['settings'] & {
        displayName?: string;
        icon?: string;
      };
    };
  };
  metadatas: {
    [K in keyof Contracts.ContentTypes.Metadatas]: Contracts.ContentTypes.Metadatas[K]['edit'];
  };
  options: LayoutOptions;
  settings: LayoutSettings;
}

interface EditFieldSharedProps extends Omit<InputProps, 'hint' | 'type'> {
  hint?: string;
  mainField?: string;
  size: number;
  unique?: boolean;
  visible?: boolean;
}

/**
 * Map over all the types in Attribute Types and use that to create a union of new types where the attribute type
 * is under the property attribute and the type is under the property type.
 */
type EditFieldLayout = {
  [K in Attribute.Kind]: EditFieldSharedProps & {
    attribute: Extract<Attribute.Any, { type: K }>;
    type: K;
  };
}[Attribute.Kind];

type LayoutOptions = Schema['options'] & Schema['pluginOptions'] & object;

interface LayoutSettings extends Contracts.ContentTypes.Settings {
  displayName?: string;
  icon?: never;
}
```

</ExpandableContent>

:::note
The `EditLayout` and `ListLayout` shapes documented here come from the `useDocumentLayout` hook (see <ExternalLink to="https://github.com/strapi/strapi/blob/develop/packages/core/content-manager/admin/src/hooks/useDocumentLayout.ts" text="source code"/>). Internal package naming can vary, but plugin authors should rely on the `EditLayout` and `ListLayout` shapes exposed in this page.
:::

### `UNSTABLE_INJECT-GROUP-BY-OPTIONS`

:::caution
This hook is experimental, hence the `unstable_` prefix on its name and on its exported types. Its shape can change in a minor release.
:::

The `ContentReleases/pages/ReleaseDetails/unstable_inject-group-by-options` hook adds an option to the **Group by** list of the [release details page](/cms/features/releases#extending-releases-with-plugins):

```tsx
runHookWaterfall(INJECT_RELEASE_GROUP_BY_OPTIONS, {
  options: ReleaseGroupByOption[],
});
```

`options` starts empty: core's own options (content types, locales, and actions) are always offered first. A handler adds an option as `{ pluginId, label, GroupHeader? }`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="my-plugin/admin/src/index.js"
// GroupHeader is a component of your plugin
import { GroupHeader } from './components/GroupHeader';

export default {
  bootstrap(app) {
    app.registerHook(
      'ContentReleases/pages/ReleaseDetails/unstable_inject-group-by-options',
      ({ options }) => ({
        options: [
          ...options,
          {
            pluginId: 'my-plugin',
            label: { id: 'my-plugin.group-by.space', defaultMessage: 'Space' },
            GroupHeader,
          },
        ],
      })
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import type {
  unstable_InjectReleaseGroupByOptionsArgs as InjectReleaseGroupByOptionsArgs,
  unstable_ReleaseGroupByOption as ReleaseGroupByOption,
} from '@strapi/content-releases/strapi-admin';

// GroupHeader is a component of your plugin
import { GroupHeader } from './components/GroupHeader';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'ContentReleases/pages/ReleaseDetails/unstable_inject-group-by-options',
      ({ options }: InjectReleaseGroupByOptionsArgs) => {
        const space: ReleaseGroupByOption = {
          pluginId: 'my-plugin',
          label: { id: 'my-plugin.group-by.space', defaultMessage: 'Space' },
          GroupHeader,
        };

        return { options: [...options, space] };
      }
    );
  },
};
```

</TabItem>
</Tabs>

An option without a `pluginId` or a `label`, or a second option with the same `pluginId`, is left out. The option is sent to the server as `groupBy=plugin::<pluginId>`, and the server groups the entries with the matching [`unstable_addGroupBy`](#grouping-release-entries-on-the-server) option. `GroupHeader` replaces the default badge shown above each group, and receives `{ groupName, actions, release }`, with `actions` holding the entries of that group on the current page. Without `GroupHeader`, the group's name shows in a badge. If a `groupBy` from the URL points to a plugin that is no longer registered, the page falls back to grouping by content type.

#### Grouping release entries on the server

The admin hook only adds the option: a plugin also registers the matching group on the server, with `unstable_addGroupBy()` on the `release-action` service of the `content-releases` plugin, from `register()` or `bootstrap()`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/server/src/bootstrap.js"
// getSpaceOf is a function of your plugin
const { getSpaceOf } = require('./utils');

module.exports = ({ strapi }) => {
  strapi
    .plugin('content-releases')
    .service('release-action')
    // The service only exists when the Releases feature is enabled
    ?.unstable_addGroupBy({
      'my-plugin': {
        sort: 'space',
        getGroupName: async (action) => (await getSpaceOf(action)).name,
      },
    });
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/server/src/bootstrap.ts"
import type { Core } from '@strapi/strapi';

// getSpaceOf is a function of your plugin
import { getSpaceOf } from './utils';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  strapi
    .plugin('content-releases')
    .service('release-action')
    // The service only exists when the Releases feature is enabled
    ?.unstable_addGroupBy({
      'my-plugin': {
        sort: 'space',
        getGroupName: async (action) => (await getSpaceOf(action)).name,
      },
    });
};
```

</TabItem>
</Tabs>

`getGroupName` receives each entry of the page, with its content unsanitized, and returns the name of its group: it must not read from fields the requesting user cannot access. `sort` is optional and is sanitized the same way as core's own sort values. A plugin adds one group by; adding a second one, or an option without `getGroupName`, throws.

### `UNSTABLE_GROUP-RELEASES`

:::caution
This hook is experimental, hence the `unstable_` prefix on its name and on its exported types. Its shape can change in a minor release.
:::

The `ContentReleases/components/ReleaseSelect/unstable_group-releases` hook groups the releases listed by the Content Manager's **Add to release** action, in the edit view and as a bulk action:

```tsx
runHookWaterfall(GROUP_RELEASES_IN_SELECT, {
  releases: SelectRelease[],
  groups: ReleaseSelectGroup[],
});
```

`groups` starts as a single group with every release and no label. A handler returns its own groups, each shaped as `{ label?, releases }`, and an optional `help` line shown under the select:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="my-plugin/admin/src/index.js"
export default {
  bootstrap(app) {
    app.registerHook(
      'ContentReleases/components/ReleaseSelect/unstable_group-releases',
      ({ releases }) => ({
        releases,
        groups: [
          { label: 'France', releases: releases.filter((release) => release.space === 'fr') },
          {
            label: { id: 'my-plugin.project-wide', defaultMessage: 'Project-wide' },
            releases: releases.filter((release) => release.space === null),
          },
        ],
        help: 'Releases of France and project-wide releases.',
      })
    );
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import type { unstable_GroupReleasesInSelectArgs as GroupReleasesInSelectArgs } from '@strapi/content-releases/strapi-admin';

export default {
  bootstrap(app: StrapiApp) {
    app.registerHook(
      'ContentReleases/components/ReleaseSelect/unstable_group-releases',
      ({ releases }: GroupReleasesInSelectArgs) => ({
        releases,
        groups: [
          { label: 'France', releases: releases.filter((release) => release.space === 'fr') },
          {
            label: { id: 'my-plugin.project-wide', defaultMessage: 'Project-wide' },
            releases: releases.filter((release) => release.space === null),
          },
        ],
        help: 'Releases of France and project-wide releases.',
      })
    );
  },
};
```

</TabItem>
</Tabs>

A group without releases shows no label. A release left out of every group is not offered by the select. If a handler returns anything other than an array of groups, the select keeps core's list of releases instead, with a warning in the console.
