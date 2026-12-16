---
title: Admin form extensions
description: Add fields to the role, user, content API token, release, and Media Library folder forms using the formFields.unstable_register() API.
sidebar_label: Form extensions (admin panel)
pagination_prev: cms/plugins-development/list-extensions
pagination_next: cms/plugins-development/admin-localization
displayed_sidebar: cmsSidebar
tags:
- admin panel
- admin panel customization
- admin panel API
- plugins development
---

import Prerequisite from '/docs/snippets/plugins-development-create-plugin-prerequisite-admin-panel.md'

# Admin Panel API: Form extensions

<Tldr>

`app.formFields.unstable_register()` lets a plugin add fields to the role, user, content API token, release, and Media Library folder forms. Each plugin field renders on a separate row and sends the field value to the server under `plugins.<pluginId>`, where the plugin's server part checks and saves the field value. On user forms only, a plugin field can also replace the built-in roles field.

</Tldr>

<Prerequisite />

A plugin can add fields to the following admin forms: roles (create, duplicate, edit), users (invite, edit), content API tokens (create, edit; admin tokens are left out), releases (create, edit, create from skipped entries; see [Release forms](#adding-fields-to-release-forms)), and Media Library folders (new folder, rename; see [Media Library folder forms](#adding-fields-to-media-library-folder-forms)). Without a plugin, the forms and the requests that the forms send are unchanged.

This page covers the admin part. The server refuses values that no plugin declared, so the plugin also needs a server part, described in [Server API: Form extensions](/cms/plugins-development/server-form-extensions). The [form fields guide](/cms/plugins-development/guides/add-fields-to-admin-forms) puts both parts together.

:::caution
The form fields API and the types of the API are unstable: the API and the types can change in a minor release.
:::

## Adding fields

<UnstableBadge />

A plugin registers plugin fields with `app.formFields.unstable_register(form, fields)`, like `app.widgets.register()`. `form` is `role`, `user`, `content-api-token`, `release` (see [Release forms](#adding-fields-to-release-forms)), or `upload-folder` (see [Media Library folder forms](#adding-fields-to-media-library-folder-forms)), and `fields` is a list, or a reducer that receives the fields already registered and returns the new list:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
// TeamSelect is a component of your plugin
import { TeamSelect } from './components/TeamSelect';

export default {
  register(app) {
    app.formFields.unstable_register('user', [
      {
        pluginId: 'my-plugin',
        Component: TeamSelect,
      },
    ]);
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

// TeamSelect is a component of your plugin
import { TeamSelect } from './components/TeamSelect';

export default {
  register(app: StrapiApp) {
    app.formFields.unstable_register('user', [
      {
        pluginId: 'my-plugin',
        Component: TeamSelect,
      },
    ]);
  },
};
```

</TabItem>
</Tabs>

Types `unstable_FormFieldsArgs`, `unstable_FormFieldsForm`, and `unstable_FormFieldsProps` can be imported from `@strapi/admin/strapi-admin`.

Registering the same plugin id twice on a form throws. On the role, user, and content API token forms, `Component` renders on a separate row at the end of the role Details card, the content API token Details card, and the user roles card. On the `release` form, `Component` renders in a section of its own below the release mode in the release drawers (see [Release forms](#adding-fields-to-release-forms)). On the `upload-folder` form, `Component` renders below the folder name, in the New folder and Rename folder dialogs (see [Media Library folder forms](#adding-fields-to-media-library-folder-forms)). `Component` receives the following props:

| Prop | Description |
|------|--------------|
| `value` | The plugin's value, sent to the server as `plugins.<pluginId>`. `value` is `undefined` until the component changes the value, including on edit: Strapi never sends plugin values back, so the component loads the saved values, for example from `entityId`. |
| `onChange` | Sets the plugin's value. `onChange` only changes `plugins.<pluginId>`, so 2 plugins on the same form keep the values of both plugins. `onChange` stays the same function while the field is on screen, so `onChange` can be listed in an effect's dependencies. |
| `disabled` | `true` when the form cannot be edited, for example without the update permission or on a [read-only role](/cms/plugins-development/server-form-extensions#making-roles-read-only). Always `false` on release forms: the release drawers only open for users who can save. On the `upload-folder` form, `disabled` is `true` while the create or rename request runs. |
| `entityId` | The edited entity, `undefined` when the form creates an entity. `entityId` is also `undefined` on role duplicate and on both release creates: plugin values start empty. |
| `copyOf` | The entity a create starts from, for example the source release when creating a release from skipped entries. `undefined` on every other form and on every other action. |
| `error` | The server error at `plugins.<pluginId>`, a string or an object of errors by path (see [Showing server errors](#showing-server-errors)). |
| `replacedFields` | The built-in fields the plugin replaces (see [Replacing a built-in field](#replacing-a-built-in-field)). Empty for a plugin that replaces none. |
| `parentFolderId` | `upload-folder` form only: the parent folder of the new folder, or of the renamed folder, `null` for Home. |

Load saved values in the component, not through `onChange`: calling `onChange` marks the form as changed.

### Adding fields after a save

What happens to the field after a successful save depends on the form:

- On an edit form, `value` goes back to `undefined` and the field remounts, so the component loads the saved values again.
- On role and token create, the admin opens the edit page with fresh fields.
- On user invite, the fields stay on screen, disabled, until the modal closes.

On role edit, the page saves the permissions before the name, the description, and the plugin values. When the server refuses the plugin values, the new permissions stay saved, as when the server refuses the name.

### Adding fields to Release forms

The `release` form is the New release, Edit release, and Create release from skipped entries drawers of the [Releases](/cms/features/releases) feature. Registering fields on `release` works like the other forms, with a few differences specific to these drawers. `Component` renders below the release mode, in a section of its own that only shows once a plugin registers a field:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
// SpaceSelect is a component of your plugin
import { SpaceSelect } from './components/SpaceSelect';

export default {
  register(app) {
    app.formFields.unstable_register('release', [
      {
        pluginId: 'my-plugin',
        Component: SpaceSelect,
      },
    ]);
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

// SpaceSelect is a component of your plugin
import { SpaceSelect } from './components/SpaceSelect';

export default {
  register(app: StrapiApp) {
    app.formFields.unstable_register('release', [
      {
        pluginId: 'my-plugin',
        Component: SpaceSelect,
      },
    ]);
  },
};
```

</TabItem>
</Tabs>

- `entityId` is the release id on edit, and `undefined` on both creates.
- `copyOf` is the source release id when creating a release from skipped entries, and `undefined` everywhere else, including on a regular release create.
- The drawers send `plugins` only once a plugin field changed: a plugin loads its own saved values from `entityId`, not from the request.
- A refused save shows the server error in a notification, as on the user invite form, and the field errors from `error` on the plugin's fields.

### Adding fields to Media Library folder forms

The `upload-folder` form is the New folder and Rename folder dialogs of the [Media Library](/cms/features/media-library#organizing-assets-with-folders). Registering fields on `upload-folder` works like the other forms, with a few differences specific to this dialog:

- `entityId` is the renamed folder, `undefined` on create.
- The dialog closes after a successful save, so `value` starts `undefined` again each time the dialog opens, whether the save succeeded or the dialog was closed without saving.
- On rename, the save button stays disabled until the folder name or a plugin value changes, so a plugin can save a new value without changing the name.
- Closing the dialog asks for confirmation once the folder name or a plugin value has changed. A component that calls `onChange` to set a default value as soon as it mounts therefore always triggers this confirmation. To show a default value without marking the dialog as changed, show the default in the UI and leave `value` itself `undefined` until the admin user interacts with the field.
- A server error at `plugins.<pluginId>` shows on the plugin's field, as described in [Showing server errors](#showing-server-errors). A plugin without a field in this dialog has no field to show the error on: its error shows under the folder name instead, until the folder name or a plugin value changes.

## Replacing a built-in field

<UnstableBadge />

On user forms only, a plugin field can hide the built-in roles field, which Strapi provides on the form, and take over the roles with the `replaces` option. Registering `replaces` on another form throws, and only one plugin can replace a given field: registering a second plugin for the same field throws too.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
// RolesPerTeam is a component of your plugin
import { RolesPerTeam } from './components/RolesPerTeam';

export default {
  register(app) {
    app.formFields.unstable_register('user', [
      {
        pluginId: 'my-plugin',
        Component: RolesPerTeam,
        replaces: ['roles'],
      },
    ]);
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

// RolesPerTeam is a component of your plugin
import { RolesPerTeam } from './components/RolesPerTeam';

export default {
  register(app: StrapiApp) {
    app.formFields.unstable_register('user', [
      {
        pluginId: 'my-plugin',
        Component: RolesPerTeam,
        replaces: ['roles'],
      },
    ]);
  },
};
```

</TabItem>
</Tabs>

The component shows and sets the roles through `replacedFields.roles`, which carries `value`, `onChange`, and `error`. The admin panel then sends the roles as the component sets the roles, even when the component sets no role. On the server, the plugin's [`beforeSave` step](/cms/plugins-development/server-form-extensions#beforesave) returns the roles that Strapi checks and saves.

## Showing server errors

<UnstableBadge />

The plugin's server part refuses a value by throwing a validation error (see [Server API: Form extensions](/cms/plugins-development/server-form-extensions#returning-errors)). The error comes back as `error`, or as `replacedFields.<field>.error` for a replaced field. The component should render the error, because where else the error shows depends on the form:

- On role and content API token forms, a refused save shows the validation errors on the fields only, without a notification.
- On user forms, a refused save shows the validation errors on the fields and in an error notification.
- On the `upload-folder` form, a refused save shows the validation errors on the fields only, without a notification, as described in [Media Library folder forms](#adding-fields-to-media-library-folder-forms).
