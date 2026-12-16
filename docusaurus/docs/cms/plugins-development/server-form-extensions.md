---
title: Server form extensions
description: Check and save the values that plugin fields send with the role, user, content API token, release, and Media Library folder forms, and make some roles or releases read-only, using the admin::form-extensions service.
sidebar_label: Form extensions (server)
pagination_prev: cms/plugins-development/extend-mcp-server
pagination_next: cms/plugins-development/guides/pass-data-from-server-to-admin
displayed_sidebar: cmsSidebar
toc_max_heading_level: 4
tags:
- server API
- plugin APIs
- plugins development
- admin panel customization
---

import Prerequisite from '/docs/snippets/plugins-development-create-plugin-prerequisite-server.md'

# Server API: Form extensions

<Tldr>

The `admin::form-extensions` service lets a plugin accept the plugin's own values on the role, user, content API token, release, and Media Library folder forms. `unstable_addInputParams()` declares, for each plugin id, a Zod schema and up to 3 steps (`validate`, `beforeSave`, `afterSave`) that check the values, adjust the values of the form's built-in fields, and store the plugin's values once Strapi has saved the entity. `unstable_addReadOnlyReasons()` makes some roles or releases read-only, with a reason shown in the admin panel.

</Tldr>

<Prerequisite />

A plugin can [add fields to admin forms](/cms/plugins-development/admin-form-extensions): roles, users, content API tokens, releases, and Media Library folders. The admin panel sends the values of these fields under `plugins.<pluginId>` in the request body. Strapi passes these values to the plugin without storing the values. The plugin's server part declares which values the plugin accepts, checks these values, and stores these values. The [form fields guide](/cms/plugins-development/guides/add-fields-to-admin-forms) puts the admin panel and server API parts together. The same service can also make some roles or releases read-only, with a reason shown in the admin panel (see [Making roles read-only](#making-roles-read-only) and [Making releases read-only](#making-releases-read-only)).

:::caution
The form extensions API and the types of the API are unstable: the API and the types can change in a minor release.
:::

## Adding input parameters

<UnstableBadge />

A plugin declares the plugin's values with `unstable_addInputParams(form, params)` on the `admin::form-extensions` service, from the plugin's `register()` or `bootstrap()` function:

- `form` is the form to extend: `role`, `user`, `content-api-token`, `release` (see [Handling release forms](#handling-release-forms)), or `upload-folder` (see [Handling Media Library folder forms](#handling-media-library-folder-forms)).
- `params` is an object whose keys are plugin ids. Each entry describes the values that plugin sends under `plugins.<pluginId>` in the request body.

The method works like `strapi.contentAPI.addInputParams()` (see [Routes](/cms/backend-customization/routes#addinputparams)). For example, the following code lets `my-plugin` send a list of teams with the user form:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/server/src/register.js"
const { errors, z } = require('@strapi/utils');

module.exports = ({ strapi }) => {
  strapi.service('admin::form-extensions').unstable_addInputParams('user', {
    'my-plugin': {
      schema: z.object({ teams: z.array(z.string()).min(1) }),
      validate: async ({ values, ability }) => {
        if (values && !ability.can('plugin::my-plugin.teams.assign')) {
          throw new errors.ValidationError('You cannot assign teams');
        }
      },
      afterSave: async ({ values, entityId }) => {
        // Store the values in the plugin's own tables
      },
    },
  });
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/server/src/register.ts"
import type { Core } from '@strapi/strapi';
import { errors, z } from '@strapi/utils';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  strapi.service('admin::form-extensions').unstable_addInputParams('user', {
    'my-plugin': {
      schema: z.object({ teams: z.array(z.string()).min(1) }),
      validate: async ({ values, ability }) => {
        if (values && !ability.can('plugin::my-plugin.teams.assign')) {
          throw new errors.ValidationError('You cannot assign teams');
        }
      },
      afterSave: async ({ values, entityId }) => {
        // Store the values in the plugin's own tables
      },
    },
  });
};
```

</TabItem>
</Tabs>

Adding the same plugin id to a form twice throws, and so does a form other than `role`, `user`, `content-api-token`, `release`, or `upload-folder`.

### `schema`

`schema` is optional. `schema` is a Zod schema, or a synchronous factory that receives Strapi's Zod and returns a Zod schema. Use `z` from `@strapi/utils`. Strapi calls the factory once, when the plugin adds the parameter. Any other `schema` value, such as `null` or a factory that returns nothing, throws when the plugin adds the parameter.

The schema checks the plugin's values when the request body contains values for the plugin. The schema can be async, for example with an async `refine`. Without a schema, the plugin accepts no values: a request body with values for the plugin gets a 400 response. The steps below receive the values with the type that the schema returns, or `undefined` when the request body has no values for the plugin.

### `validate`

`validate` is optional. `validate` runs checks that need more than the shape of the values, such as a database lookup or a permission check. `validate` runs before Strapi's own checks, even when the request body has no values for the plugin. This way, a plugin can refuse a save even when the admin user did not fill in the plugin's field.

To refuse the save, throw a `ValidationError` in `validate` (see [Returning errors](#returning-errors)). Returning a value from `validate`, such as `false`, refuses nothing: Strapi treats the returned value as a plugin bug and answers with a 500 response.

### `beforeSave`

`beforeSave` is optional. `beforeSave` receives the values of the form's built-in fields, such as a user's email or roles, as `data`. `beforeSave` returns the built-in values that Strapi then checks and saves. If `beforeSave` returns anything but an object, Strapi answers with a 500 response. With several plugins, each `beforeSave` receives what the previous plugin's `beforeSave` returned.

For example, a plugin that [replaces the roles field](/cms/plugins-development/admin-form-extensions#replacing-a-built-in-field) of the user form returns the roles to save in `data.roles`. Strapi still requires at least one role in what `beforeSave` returns.

On user update, `data` can hold the new password in plain text: never log or store the password.

### `afterSave`

`afterSave` is optional. `afterSave` runs once Strapi has saved the entity, and receives the entity's id as `entityId`. `afterSave` does not run when Strapi saved nothing. Store the plugin's values in `afterSave`.

Any error thrown in `afterSave` answers with a 500 response, even a `ValidationError`, because every check has already passed. On create, Strapi then deletes the new entity, so the client can send the request again. On update, the entity stays saved. Every plugin's `afterSave` runs, even when another plugin's `afterSave` fails.

:::caution
`validate` and `beforeSave` must not write anything. Strapi's own checks run after `validate` and `beforeSave` and can still refuse the request, for example unique names and emails, and the plugin is not told. Write in `afterSave` only.
:::

### Step arguments

Each step receives an object with the following properties:

| Property | Description |
|----------|-------------|
| `values` | The plugin's values, as returned by `schema`.<br/>`undefined` when the request body has no values for the plugin. |
| `data` | `beforeSave` only: the built-in values to check and save. |
| `entityId` | <ul><li>On update, the id of the edited entity, in every step.</li><li>On create, `entityId` is missing in `validate` and `beforeSave`, and `afterSave` receives the id of the saved entity.</li></ul> |
| `copyOf` | On create only, the id of the entity the new entity starts from: the source release when creating a release from skipped entries.<br/>Missing on every other create and on update. |
| `user` | The admin user who sends the request.<br/>With an admin token, the token's owner. |
| `ability` | What the request may do: the admin user's permissions, or the admin token's own permissions, which can be narrower than the permissions of the token's owner.<br/>Check permissions with `ability.can(action)`, not with `user.roles`. |

## Returning errors

<UnstableBadge />

Schema errors, and a `ValidationError` thrown in `validate` or `beforeSave`, answer with a 400 response. Strapi puts these errors under `plugins.<pluginId>`.

For instance, for a `ValidationError`:

- When the details of the `ValidationError` hold no field errors, Strapi adds a field error at `plugins.<pluginId>`.
- Each field error keeps the error message, and Strapi puts the path of the field error under `plugins.<pluginId>`: a path of `['teams']` becomes `plugins.<pluginId>.teams`.

The admin panel shows these errors on the plugin's field, as the `error` prop of the field component (see [Showing server errors](/cms/plugins-development/admin-form-extensions#showing-server-errors)). A plugin cannot set an error on a built-in field.

Other Strapi errors answer as errors do in any controller, not under `plugins.<pluginId>`, so the admin panel does not show these errors on the plugin's field. When a body has errors on both plugin fields and built-in fields, the response contains the plugin errors.

## Handling a save

<UnstableBadge />

On the create and update routes of these forms, Strapi handles a save as shown in the following diagram. Each refusal stops the save, and only a failure in `afterSave` happens after Strapi has saved the entity:

<MermaidWithFallback
    chartFile="/diagrams/form-extensions-save.mmd"
    fallbackImage="/img/assets/diagrams/form-extensions-save.png"
    fallbackImageDark="/img/assets/diagrams/form-extensions-save_DARK.png"
    alt="Diagram of how Strapi handles a save with form extensions, from the entity checks to the afterSave steps"
/>

The steps are the following:

1. On update, checks that the entity exists and, for roles, that the role is not the default administrator role or a [read-only role](#making-roles-read-only).
2. Refuses with a 400 response a `plugins` value that is not an object, a key that no plugin added to the form, and values for a plugin that added no schema. `plugins: {}` and `plugins: null` mean no values.
3. For each plugin, in the order the plugins were added, runs `schema`.
4. For each plugin, in the order the plugins were added, runs `validate`.
5. Runs every `beforeSave`.
6. Runs Strapi's own checks on the values `beforeSave` returned: validation, unique names and emails, and on Enterprise Edition the seat limit.
7. Saves the entity.
8. Runs every `afterSave`.
9. On create, deletes the new entity when an `afterSave` fails.

The save and the `afterSave` steps are not one transaction. When Strapi deletes a new entity after a failed `afterSave`, Strapi emits the usual delete event (`role.delete`, `admin-user.delete`, or `token.delete`). A plugin can listen to this event to clean up. Values that an `afterSave` stored before the failure stay.

## Running input parameters on form saves only

<UnstableBadge />

Input parameters are not an access-control hook: only the create and update routes of the role, user, content API token, release, and Media Library folder forms run the input parameter steps. Everything else skips the input parameter steps, for example:

- users created or changed elsewhere: the first admin registration, accepting an invite, forgot and reset password, the `admin:create-user` CLI command, and SSO auto-registration,
- `PUT /admin/users/me`, which updates the user's own profile,
- `PUT /admin/roles/:id/permissions`, which updates a role's permissions,
- API token regeneration, and admin tokens,
- deletes of roles, users, tokens, and releases,
- adding, changing, and removing the entries of a release, and publishing a release,
- Media Library folders moved with `POST /upload/actions/bulk-move`, created from other code, or deleted.

A plugin that needs values for every user must handle the users created elsewhere, for example with a default value.

To block permission changes and deletes for a whole role, [make the role read-only](#making-roles-read-only): read-only reasons also apply to `PUT /admin/roles/:id/permissions` and to role deletes. To block other permission changes, a plugin has to guard `PUT /admin/roles/:id/permissions` with the plugin's own code.

## Making roles read-only

<UnstableBadge />

A plugin can make some roles read-only, with a reason the admin user sees. Call `unstable_addReadOnlyReasons()` on the `admin::form-extensions` service in the plugin's `register()` or `bootstrap()` function:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/server/src/bootstrap.js"
// isSharedRole is a function of your plugin
const { isSharedRole } = require('./utils');

module.exports = ({ strapi }) => {
  strapi.service('admin::form-extensions').unstable_addReadOnlyReasons('role', {
    'my-plugin': async ({ entityId }) =>
      (await isSharedRole(entityId)) ? 'Shared roles are edited elsewhere.' : null,
  });
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/server/src/bootstrap.ts"
import type { Core } from '@strapi/strapi';

// isSharedRole is a function of your plugin
import { isSharedRole } from './utils';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  strapi.service('admin::form-extensions').unstable_addReadOnlyReasons('role', {
    'my-plugin': async ({ entityId }) =>
      (await isSharedRole(entityId)) ? 'Shared roles are edited elsewhere.' : null,
  });
};
```

</TabItem>
</Tabs>

The reason function receives the id of the role as `entityId`, and the same `user` and `ability` as the [input parameter steps](#step-arguments). The reason function returns the reason, a string written for the admin user, or `null` or `undefined` to leave the role editable. Strapi trims the reason, and an empty reason counts as no reason.

### Restrictions

- `unstable_addReadOnlyReasons()` only accepts `'role'` and `'release'` as the first argument. Any other value throws.
- Each plugin registers at most one reason function per form. Calling `unstable_addReadOnlyReasons()` twice with the same plugin id on the same form throws.
- Each reason must be a function. Any other value throws, and Strapi registers none of the reasons passed in the same call.
- The reason function can return a plain value or a `Promise`, but the resolved value must be a string, `null`, or `undefined`. Any other resolved value makes the request fail with a 500 response. An error thrown inside the reason function fails the request as an error thrown in any controller does.
- When several plugins register a reason for the same role, Strapi uses the first non-empty reason, in the order the plugins were added.

:::tip
Strapi calls each reason function once per role, until a plugin returns a reason. Strapi makes these calls on `GET /admin/roles`, `GET /admin/roles/:id`, and the routes that refuse changes to read-only roles. On `GET /admin/roles`, Strapi checks all the roles at the same time.

A plugin that needs database data for the check should query the database once per request, not once per role. Store the pending promise of the query, not the query result, so that the checks running at the same time share a single query. For example, store the promise on the request context returned by [`strapi.requestContext.get()`](/cms/backend-customization/requests-responses#accessing-the-request-context-anywhere).
:::

### Effect on the roles API and admin panel

- `GET /admin/roles` and `GET /admin/roles/:id` add `readOnly: true` and `readOnlyReason` to the roles that have a reason. Roles without a reason are returned unchanged.
- Strapi refuses `PUT /admin/roles/:id`, `PUT /admin/roles/:id/permissions`, `DELETE /admin/roles/:id`, and `POST /admin/roles/batch-delete` for a read-only role, with a 400 response whose error message is the reason.
- The read-only check runs after the checks that Strapi always runs on the role first: on update, that the role exists and is not the default administrator role (see [Handling a save](#handling-a-save)), and on delete, the usual delete checks, such as roles still assigned to users. Editing the default administrator role still answers with the same error.
- The read-only check runs before the input parameter steps, so `validate` and `beforeSave` never run for a read-only role.
- A batch delete that includes a read-only role deletes none of the roles in the batch.
- In the admin panel, a read-only role shows a view button instead of an edit button in the roles list, and has no delete button. Opening the role shows the reason above a disabled form. Users who can create roles can still duplicate the role. Opening a read-only role still requires the `admin::roles.update` permission, as editing any other role does.

## Making releases read-only

<UnstableBadge />

A plugin can make some [releases](/cms/features/releases) read-only too, with a reason the admin user sees, for example a release managed from somewhere else. Call `unstable_addReadOnlyReasons('release', ...)` the same way as for roles:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/server/src/bootstrap.js"
// isManagedElsewhere is a function of your plugin
const { isManagedElsewhere } = require('./utils');

module.exports = ({ strapi }) => {
  strapi.service('admin::form-extensions').unstable_addReadOnlyReasons('release', {
    'my-plugin': async ({ entityId, user }) =>
      (await isManagedElsewhere(entityId, user)) ? 'Managed from the Control center.' : null,
  });
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/server/src/bootstrap.ts"
import type { Core } from '@strapi/strapi';

// isManagedElsewhere is a function of your plugin
import { isManagedElsewhere } from './utils';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  strapi.service('admin::form-extensions').unstable_addReadOnlyReasons('release', {
    'my-plugin': async ({ entityId, user }) =>
      (await isManagedElsewhere(entityId, user)) ? 'Managed from the Control center.' : null,
  });
};
```

</TabItem>
</Tabs>

The reason function receives the id of the release as `entityId`, and follows the same rules as for [read-only roles](#making-roles-read-only): it returns a trimmed string, `null`, or `undefined`, the first plugin to return a reason wins, and any other resolved value answers with a 500 response.

### Effect on the releases API and admin panel

- `GET /content-releases` and `GET /content-releases/:id` add `readOnly: true` and `readOnlyReason` to the releases that have a reason. Releases without a reason are returned unchanged.
- Strapi refuses `PUT /content-releases/:id`, `DELETE /content-releases/:id`, `POST /content-releases/:id/publish`, and `POST /content-releases/:id/create-from-skipped-entries` for a read-only release, with a 400 response whose error message is the reason.
- The read-only check runs after Strapi checks that the release exists, so a bad id or a missing release still answers with a 404 response. On update and on create from skipped entries, the read-only check runs before the input parameter steps, so `validate` and `beforeSave` never run for a read-only release.
- Creating a release from the skipped entries of a read-only release is refused too: the new release carries the entries over without going through the action routes a plugin uses to guard them.
- This API does not restrict adding, removing, or changing the entries of a read-only release. A plugin that wants to limit this flags the entries themselves and refuses the changes on its own (see [Extending releases with plugins](/cms/features/releases#extending-releases-with-plugins)).
- A scheduled release still publishes at its scheduled time: the scheduler does not ask plugins for a reason.
- In the admin panel, a read-only release has no **Edit**, **Delete**, **Publish**, or **Create release from skipped entries** button, and shows the reason above its entries.

## Handling release forms

<UnstableBadge />

`release` is the form behind the New release, Edit release, and Create release from skipped entries drawers of the [Releases](/cms/features/releases) feature (see [Release forms](/cms/plugins-development/admin-form-extensions#adding-fields-to-release-forms) in the admin panel API). The following routes run the input parameter steps like the other forms:

| Route | Drawer | `entityId` | `copyOf` |
|---|---|---|---|
| `POST /content-releases` | New release | Missing until `afterSave` | Missing |
| `PUT /content-releases/:id` | Edit release | The release id | Missing |
| `POST /content-releases/:id/create-from-skipped-entries` | Create release from skipped entries | Missing until `afterSave` | The id of the source release |

- On update and on create from skipped entries, Strapi checks that the release in the URL exists before running any input parameter step. A missing release, or an id that is not a plain integer, answers with a 404 response.
- `copyOf` lets a plugin carry its own values over from the source release to the new release.
- On create, when an `afterSave` fails, Strapi deletes the new release.

## Handling Media Library folder forms

<UnstableBadge />

`upload-folder` is the form behind the Media Library's New folder and Rename folder dialogs (see [Media Library folder forms](/cms/plugins-development/admin-form-extensions#adding-fields-to-media-library-folder-forms) in the admin panel API). The create and update routes (`POST /upload/folders` and `PUT /upload/folders/:id`) run the input parameter steps like the other 3 forms, with a few differences:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/server/src/register.js"
const { errors, z } = require('@strapi/utils');

module.exports = ({ strapi }) => {
  strapi.service('admin::form-extensions').unstable_addInputParams('upload-folder', {
    'my-plugin': {
      schema: z.object({ space: z.string().min(1) }),
      validate: async ({ values, ability }) => {
        if (values && !ability.can('plugin::my-plugin.spaces.assign')) {
          throw new errors.ValidationError('You cannot assign a space');
        }
      },
      afterSave: async ({ values, entityId }) => {
        // Store the value in the plugin's own tables
      },
    },
  });
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/server/src/register.ts"
import type { Core } from '@strapi/strapi';
import { errors, z } from '@strapi/utils';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  strapi.service('admin::form-extensions').unstable_addInputParams('upload-folder', {
    'my-plugin': {
      schema: z.object({ space: z.string().min(1) }),
      validate: async ({ values, ability }) => {
        if (values && !ability.can('plugin::my-plugin.spaces.assign')) {
          throw new errors.ValidationError('You cannot assign a space');
        }
      },
      afterSave: async ({ values, entityId }) => {
        // Store the value in the plugin's own tables
      },
    },
  });
};
```

</TabItem>
</Tabs>

- On update, Strapi checks that the folder exists, and that its id is a plain integer, before running any input parameter step. A folder that does not exist, or an id that is not a plain integer, answers with a 404 response, `folder not found`, even with a body that `validate` or `schema` would otherwise refuse.
- `data` in `beforeSave` only holds `name` and `parent`. `beforeSave` can only change `name` and `parent`: returning any other key answers with a 500 response. A plugin that needs the parent folder, for instance to refuse a value that a subfolder must inherit from its top-level folder, reads `data.parent` in `beforeSave`, because `validate` runs before `data` exists.
- To save a value as part of the same insert as the folder, instead of in `afterSave`, a plugin can use a `beforeCreate` [lifecycle](/cms/backend-customization/models#lifecycle-hooks) on `plugin::upload.folder`, which Strapi runs after every `beforeSave`. The lifecycle reads the plugin's checked values from the request body, for example with [`strapi.requestContext.get()`](/cms/backend-customization/requests-responses#accessing-the-request-context-anywhere).
- On create, when an `afterSave` fails, Strapi deletes the new folder and emits `media-folder.delete`, as for a folder deleted normally.

`upload-folder` does not take part in [Save as copy](/cms/features/media-library#cropping-images), which creates a new asset through a plain `POST /upload/files` request and runs no input parameter step.
