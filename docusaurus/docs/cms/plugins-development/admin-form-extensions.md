---
title: Admin form extensions
description: Add fields to the role, user, and content API token forms using the formFields.unstable_register() API.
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

`app.formFields.unstable_register()` lets a plugin add its own fields to the role, user, and content API token forms. Each field renders on its own row and sends its value to the server under `plugins.<pluginId>`, where the plugin's server part checks and saves it. On user forms only, a field can also replace the built-in roles field.

</Tldr>

<Prerequisite />

A plugin can add fields to 3 admin forms: roles (create, duplicate, edit), users (invite, edit), and content API tokens (create, edit; admin tokens are left out). Without a plugin, the forms and the requests they send are unchanged.

This page covers the admin part. The server refuses values that no plugin declared, so the plugin also needs a server part, described in [Server API: Form extensions](/cms/plugins-development/server-form-extensions). The [form fields guide](/cms/plugins-development/guides/add-fields-to-admin-forms) puts both parts together.

:::caution
This API and its types are unstable: they can change in a minor release.
:::

## Adding fields

A plugin registers its fields with `app.formFields.unstable_register(form, fields)`, like `app.widgets.register()`. `form` is `role`, `user`, or `content-api-token`, and `fields` is a list, or a reducer that receives the fields already registered and returns the new list:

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

Adding the same plugin id to a form twice throws. `Component` renders on a row of its own at the end of the role Details card, the content API token Details card, and the user roles card. It receives the following props:

| Prop | Description |
|------|--------------|
| `value` | The plugin's value, sent to the server as `plugins.<pluginId>`. It is `undefined` until the component changes it, including on edit: Strapi never sends plugin values back, so the component loads them itself, for example from `entityId`. |
| `onChange` | Sets the plugin's value. It only changes `plugins.<pluginId>`, so 2 plugins on the same form keep both their values. `onChange` stays the same function while the field is on screen, so it can be listed in an effect's dependencies. |
| `disabled` | `true` when the form cannot be edited, for example without the update permission. |
| `entityId` | The edited entity, `undefined` when the form creates one. It is also `undefined` on role duplicate: plugin values start empty. |
| `error` | The server error at `plugins.<pluginId>`, a string or an object of errors by path (see [Showing server errors](#showing-server-errors)). |
| `replacedFields` | The built-in fields the plugin replaces (see [Replacing a built-in field](#replacing-a-built-in-field)). Empty for a plugin that replaces none. |

Load saved values in the component, not through `onChange`: calling `onChange` marks the form as changed.

### After a save

What happens to the field after a successful save depends on the form:

- On an edit form, `value` goes back to `undefined` and the field remounts, so the component loads its saved values again.
- On role and token create, the admin opens the edit page with fresh fields.
- On user invite, the fields stay on screen, disabled, until the modal closes.

On role edit, the page saves the permissions before the name, the description, and the plugin values. When the server refuses the plugin values, the new permissions stay saved, as they do when the server refuses the name.

## Replacing a built-in field

On user forms only, a field can hide the built-in roles field, which Strapi provides on the form, and take it over with the `replaces` option. Registering `replaces` on another form throws, and only one plugin can replace a given field: registering a second one throws too.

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

The component shows and sets the roles through `replacedFields.roles`, which carries `value`, `onChange`, and `error`. The admin then sends the roles as the component sets them, even none. On the server, the plugin's [`beforeSave` step](/cms/plugins-development/server-form-extensions#beforesave) returns the roles that Strapi checks and saves.

## Showing server errors

The plugin's server part refuses a value by throwing a validation error (see [Server API: Form extensions](/cms/plugins-development/server-form-extensions#returning-errors)). The error comes back as `error`, or as `replacedFields.<field>.error` for a replaced field. The component should render it, because where else it shows depends on the form:

- On role and content API token forms, a refused save shows its validation errors on the fields only, without a notification.
- On user forms, a refused save shows its validation errors on the fields and in an error notification.
