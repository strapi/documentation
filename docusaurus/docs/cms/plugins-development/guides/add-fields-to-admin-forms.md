---
title: How to add fields to admin forms from plugins
description: Add a plugin field to the admin user form, then check, store, and load the field value on the server.
sidebar_label: Add fields to admin forms
displayed_sidebar: cmsSidebar
tags:
- admin panel
- admin panel customization
- guides
- plugins
- plugins development guides
---

# How to add fields to admin forms from plugins

<Tldr>

A plugin field on the role, user, or content API token form needs 2 parts. The admin part renders the field with `app.formFields.unstable_register()`. The server part declares, checks, and stores the field value with the `admin::form-extensions` service. Strapi never sends plugin values back, so the plugin also exposes a route to load the saved values.

</Tldr>

:::caution unstable APIs
The present guide uses 2 unstable APIs.
:::

This guide adds a _Team_ text field to the user form of a `my-plugin` plugin. The guide uses 2 unstable APIs, each described in a reference page:

- [Admin Panel API: Form extensions](/cms/plugins-development/admin-form-extensions) for the field,
- [Server API: Form extensions](/cms/plugins-development/server-form-extensions) for the field value.

:::prerequisites
- A Strapi plugin created with the [Plugin SDK](/cms/plugins-development/plugin-sdk), with an admin part and a server part.
- An admin user who can read and update users.
:::

## Accept the value on the server <UnstableBadge /> {#accept-the-value-on-the-server}

The server refuses values that no plugin declared, so start with the server part (see [Form extensions (server)](/cms/plugins-development/server-form-extensions) for more details). In the plugin's `register()` function, declare a `my-plugin` parameter on the `user` form. The schema accepts a `team` string. `afterSave` stores the team in the plugin store once Strapi has saved the user:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/server/src/register.js"
const { z } = require('@strapi/utils');

module.exports = ({ strapi }) => {
  strapi.service('admin::form-extensions').unstable_addInputParams('user', {
    'my-plugin': {
      schema: z.object({ team: z.string().max(50) }),
      afterSave: async ({ values, entityId }) => {
        // values is undefined when the field was not changed
        if (!values) {
          return;
        }

        await strapi
          .store({ type: 'plugin', name: 'my-plugin' })
          .set({ key: `team-${entityId}`, value: values.team });
      },
    },
  });
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/server/src/register.ts"
import type { Core } from '@strapi/strapi';
import { z } from '@strapi/utils';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  strapi.service('admin::form-extensions').unstable_addInputParams('user', {
    'my-plugin': {
      schema: z.object({ team: z.string().max(50) }),
      afterSave: async ({ values, entityId }) => {
        // values is undefined when the field was not changed
        if (!values) {
          return;
        }

        await strapi
          .store({ type: 'plugin', name: 'my-plugin' })
          .set({ key: `team-${entityId}`, value: values.team });
      },
    },
  });
};
```

</TabItem>
</Tabs>

A team longer than 50 characters now gets a 400 response, with the error at `plugins.my-plugin.team`. To see when `schema`, `afterSave`, and the other steps run during a save, see [Handling a save](/cms/plugins-development/server-form-extensions#handling-a-save).

## Expose the saved value

Strapi never sends plugin values back with the user, so the field loads the saved value from a plugin route. Add an admin route that reads the plugin store, protected by the same permission as Strapi's own user routes:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/server/src/routes/index.js"
module.exports = {
  admin: {
    type: 'admin',
    routes: [
      {
        method: 'GET',
        path: '/users/:id/team',
        handler: 'team.find',
        config: {
          policies: [
            { name: 'admin::hasPermissions', config: { actions: ['admin::users.read'] } },
          ],
        },
      },
    ],
  },
};
```

```js title="my-plugin/server/src/controllers/team.js"
module.exports = ({ strapi }) => ({
  async find(ctx) {
    const team = await strapi
      .store({ type: 'plugin', name: 'my-plugin' })
      .get({ key: `team-${ctx.params.id}` });

    ctx.body = { team: team ?? '' };
  },
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/server/src/routes/index.ts"
export default {
  admin: {
    type: 'admin',
    routes: [
      {
        method: 'GET',
        path: '/users/:id/team',
        handler: 'team.find',
        config: {
          policies: [
            { name: 'admin::hasPermissions', config: { actions: ['admin::users.read'] } },
          ],
        },
      },
    ],
  },
};
```

```ts title="my-plugin/server/src/controllers/team.ts"
import type { Core } from '@strapi/strapi';

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async find(ctx) {
    const team = await strapi
      .store({ type: 'plugin', name: 'my-plugin' })
      .get({ key: `team-${ctx.params.id}` });

    ctx.body = { team: team ?? '' };
  },
});
```

</TabItem>
</Tabs>

Export the `team` controller from `server/src/controllers/index`, as described in [Controllers & services](/cms/plugins-development/server-controllers-services#controllers). The route answers on `/my-plugin/users/:id/team`.

## Render the field in the admin panel <UnstableBadge /> {#render-the-field-in-the-admin-panel}

The field component receives the plugin's value as `value`, which stays `undefined` until the admin user changes the field. On edit, the component loads the saved team from the plugin route with `entityId`, and shows the saved team until the user types. On invite, `entityId` is `undefined`, so there is nothing to load:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```jsx title="my-plugin/admin/src/components/TeamField.jsx"
import { useEffect, useState } from 'react';
import { Field, TextInput } from '@strapi/design-system';
import { useFetchClient } from '@strapi/strapi/admin';

export const TeamField = ({ value, onChange, disabled, entityId, error }) => {
  const { get } = useFetchClient();
  const [savedTeam, setSavedTeam] = useState('');

  useEffect(() => {
    if (entityId === undefined) {
      return;
    }

    get(`/my-plugin/users/${entityId}/team`).then(({ data }) => setSavedTeam(data.team));
  }, [entityId, get]);

  // The server error is a string, or an object of errors by path
  const message = typeof error === 'string' ? error : error?.team;

  return (
    <Field.Root name="my-plugin-team" error={message}>
      <Field.Label>Team</Field.Label>
      <TextInput
        value={value?.team ?? savedTeam}
        onChange={(event) => onChange({ team: event.target.value })}
        disabled={disabled}
      />
      <Field.Error />
    </Field.Root>
  );
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/components/TeamField.tsx"
import { useEffect, useState } from 'react';
import { Field, TextInput } from '@strapi/design-system';
import { useFetchClient } from '@strapi/strapi/admin';
import type { unstable_FormFieldsProps } from '@strapi/admin/strapi-admin';

type TeamValue = { team: string } | undefined;

export const TeamField = ({
  value,
  onChange,
  disabled,
  entityId,
  error,
}: unstable_FormFieldsProps) => {
  const { get } = useFetchClient();
  const [savedTeam, setSavedTeam] = useState('');

  useEffect(() => {
    if (entityId === undefined) {
      return;
    }

    get<{ team: string }>(`/my-plugin/users/${entityId}/team`).then(({ data }) =>
      setSavedTeam(data.team)
    );
  }, [entityId, get]);

  // The server error is a string, or an object of errors by path
  const message =
    typeof error === 'string' ? error : (error as Record<string, string> | undefined)?.team;

  return (
    <Field.Root name="my-plugin-team" error={message}>
      <Field.Label>Team</Field.Label>
      <TextInput
        value={(value as TeamValue)?.team ?? savedTeam}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
          onChange({ team: event.target.value })
        }
        disabled={disabled}
      />
      <Field.Error />
    </Field.Root>
  );
};
```

</TabItem>
</Tabs>

The component keeps the saved team in the component state and never calls `onChange` to load the saved team, because `onChange` marks the form as changed.

Then register the component on the `user` form, in the plugin's admin `register()` function (see [Form extensions (admin panel)](/cms/plugins-development/admin-form-extensions)) for details:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
import { TeamField } from './components/TeamField';

export default {
  register(app) {
    app.formFields.unstable_register('user', [
      {
        pluginId: 'my-plugin',
        Component: TeamField,
      },
    ]);
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

import { TeamField } from './components/TeamField';

export default {
  register(app: StrapiApp) {
    app.formFields.unstable_register('user', [
      {
        pluginId: 'my-plugin',
        Component: TeamField,
      },
    ]);
  },
};
```

</TabItem>
</Tabs>

The `pluginId` must match the parameter name declared on the server: the admin sends the value as `plugins.my-plugin`, and the server only accepts the plugin ids added with `unstable_addInputParams()`.

## Validation
To validate that the new field works, do as follows:
1. Restart the Strapi server and open the admin panel.
2. Go to <Icon name="gear-six" /> _Settings > Administration panel > Users_ and edit a user. The _Team_ field shows at the end of the roles card.
3. Type a team and save. Reload the page: the field shows the saved team.
4. Type a team longer than 50 characters and save. The error shows under the field.

## <Icon name="bug" /> Troubleshooting

The following issues are the most common ones when adding a form field:

- **Every save fails with a 400 response at `plugins.my-plugin`.** The server has no parameter for this plugin id, or the parameter has no `schema`. Add the parameter with a schema, and check that the server `pluginId` matches the admin `pluginId`.
- **The field is empty after a reload.** Strapi never sends plugin values back. Load the saved value from a plugin route with `entityId`.
- **The form shows unsaved changes as soon as the form opens.** The component calls `onChange` to load the saved value. Keep the saved value in the component's state instead.
