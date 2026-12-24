---
title: Migrating from Users & Permissions to End Users
displayed_sidebar: cmsSidebar
description: Move the users, roles and permissions of a Users & Permissions project to the End Users plugin, then roll back if needed.
toc_max_heading_level: 3
tags:
- plugins
- end users
- users & permissions
- migration
---

# Migrating from Users & Permissions to End Users <BetaBadge />

<Tldr>
The End Users plugin migrates the users, roles and permissions of a Users & Permissions project when the application starts. A check mode reports what the migration would do first, a compatibility mode keeps existing front ends working afterwards, and a rollback undoes the migration until the old tables are cleaned up.
</Tldr>

The migration works the same on Strapi Cloud and on a self-hosted project. No step requires a command: changes reach production through the repository and a deployment, and the information to review is displayed in the admin panel.

The migration has the following stages:

1. [Check](#checking-the-migration): End Users reports what it would do, while Users & Permissions keeps serving users.
2. [Migrate](#running-the-migration): End Users copies the data when the application starts.
3. [Run in compatibility mode](#running-in-compatibility-mode): the routes and tokens of Users & Permissions keep working while front ends move to the End Users endpoints.
4. [Clean up](#cleaning-up): once compatibility mode is off, the `migration.cleanup` option removes the tables and columns that Users & Permissions left behind.

Until the cleanup runs, the migration can be [rolled back](#rolling-back).

:::caution
Back up the production database before starting. The migration copies and rewrites user data, and once the cleanup has run, restoring a backup is the only way back.
:::

## Checking the migration {#checking-the-migration}

1. Install the End Users plugin (see [installation](/cms/plugins/end-users#installation)).
2. In the `/config/plugins` file, enable End Users with the migration in check mode, and leave the `users-permissions` entry as it is:

   <Tabs groupId="js-ts">
   <TabItem value="js" label="JavaScript">

   ```js title="/config/plugins.js"
   module.exports = ({ env }) => ({
     'end-users': {
       enabled: true,
       config: {
         migration: {
           fromUsersPermissions: 'check',
         },
       },
     },
   });
   ```

   </TabItem>
   <TabItem value="ts" label="TypeScript">

   ```ts title="/config/plugins.ts"
   export default ({ env }) => ({
     'end-users': {
       enabled: true,
       config: {
         migration: {
           fromUsersPermissions: 'check',
         },
       },
     },
   });
   ```

   </TabItem>
   </Tabs>

3. Deploy the application.

In check mode, End Users stays dormant: it creates no table, answers no Content API route and only writes its report, so Users & Permissions keeps serving users. The application refuses to start if Users & Permissions is not loaded, because Strapi would otherwise drop the Users & Permissions tables.

### Reading the migration report

**Path:** <Icon name="gear-six" /> *Settings > End users > Advanced*

On the environment that holds the data, the _Migration_ section displays the number of users, roles and permissions to migrate, and a list of items:

- An item marked _Action_ needs a decision.
- An item marked _Info_ describes what the migration will do.

Typical items are users whose email address or username only differs by letter case, providers that need a secret, and edited email templates that use expressions End Users cannot carry over.

1. Fix what each _Action_ item asks for.
2. Deploy again if the fix is in code or configuration.
3. Click **Check again**.
4. Repeat until the list only holds expected items.

The report can be downloaded as a file. The file holds ids and counts, never an email address, a name or a secret.

### Choosing how duplicates and sign-up fields are handled

The following `migration` options change how the migration treats data. Both are only read from the `/config/plugins` file:

| Option | Description | Default value |
| --- | --- | --- |
| `duplicates` | What to do with users whose email address or username only differs by letter case. `'keep-oldest'` keeps the oldest user of each group and rewrites the others. `'abort'` stops the migration instead. | `'keep-oldest'` |
| `registrationFields` | The profile fields a sign-up can write, as an array of field names. When left out, the migration decides from the profile. | `null` |

```ts title="/config/plugins.ts"
migration: {
  fromUsersPermissions: 'check',
  duplicates: 'keep-oldest',
  registrationFields: ['firstName', 'lastName'],
},
```

## Preparing the project files

The _Project files_ part of the _Migration_ section is only displayed in development. It shows the change the migration makes to each schema file and to the `/config/plugins` file:

- For schema files, the old and the new content are displayed side by side.
- For the `/config/plugins` file, only the `end-users` entry that will be set is displayed. Compare it with your own file.

The plan makes the following changes:

- Attributes added to the Users & Permissions user move to the End Users profile, and the schema file of the old user content-type is deleted. The attributes Users & Permissions defines itself are not moved.
- The `end-users` entry of the `/config/plugins` file gets `compat.usersPermissions: true`, the legacy token settings and the `END_USERS_SECRET` environment variable, and Users & Permissions is disabled. An existing `end-users` entry is merged into, not replaced, so options such as `duplicates` and `registrationFields` are kept.
- Code that names Users & Permissions is listed but not changed (see [updating custom code](#updating-custom-code)).

To apply the changes:

1. Review the displayed changes.
2. Click **Write the files**.

Files are only written by a development server that reloads (`NODE_ENV` set to `development` and `autoReload` enabled), and only inside the `src` and `config` folders. The write applies every change or none. On any other server, or if the configuration file cannot be edited automatically, the page displays the configuration to add and the line that disables Users & Permissions, to copy manually.

In both cases, the development database migrates when the server restarts with the new configuration.

### Updating custom code {#updating-custom-code}

Each finding of the _Project files_ part names a file and a line. Update the code manually:

| Finding | Replacement |
| --- | --- |
| `plugin::users-permissions.user` in code | `plugin::end-users.user` for account fields, `plugin::end-users.profile` for custom fields |
| A lifecycle subscription on the Users & Permissions user | A subscription on `plugin::end-users.user` (account fields) or `plugin::end-users.profile` (custom fields) |
| A call to a `strapi.plugin('users-permissions')` service | The equivalent service of the End Users plugin |
| A custom login provider registered with `providers-registry` | An End Users provider |
| A `strapi-server` extension of `users-permissions` | Code in the End Users plugin or in custom routes |
| A relation to `plugin::users-permissions.role` | A decision: End Users has its own roles |
| The inverse side of a relation owned by another content-type | Nothing: the owning side now targets the End Users user, without an inverse side |
| An attribute on both the Users & Permissions user and the profile | Nothing: the profile attribute is kept and the user attribute is not moved |
| A `/config/env/<name>/plugins` file | The same edits, applied manually |

Configuration findings point to Users & Permissions settings that are not carried over, with what replaces each of them. For instance, `validationRules.validatePassword` is replaced by the password rules of the _Sign-in_ settings, and `callback.validate` is replaced by `compat.connect.callbacks`.

## Running the migration {#running-the-migration}

1. Set the `END_USERS_SECRET` environment variable to a long random string, where the project runs. End Users signs sessions with it and logs a warning below 32 characters. On Strapi Cloud, add it as an [environment variable](/cloud/projects/settings#variables) of the project.
2. Set the `JWT_SECRET` environment variable to the secret Users & Permissions signs its tokens with, so tokens issued before the migration keep working.
3. Commit the changes and deploy with a single instance running.

:::note
In development, End Users generates a secret and stores it in the `.env` file when none is set. With any other `NODE_ENV` value, including `production`, `staging` and `test`, the application refuses to start without a secret, or with a published placeholder such as the one of an `.env.example` file.
:::

The migration runs when the application starts, before the database schema is synchronized:

- A second instance that starts in the meantime waits for the first one to finish.
- If a start stops partway, for instance because the process was killed, the next start resumes from the step it reached, after waiting up to 15 minutes for the interrupted start to release the migration.

After the migration, the `/config/plugins` file looks like the following, along with any option set manually:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  'users-permissions': { enabled: false },
  'end-users': {
    enabled: true,
    config: {
      secret: env('END_USERS_SECRET'),
      migration: {
        fromUsersPermissions: true,
      },
      compat: {
        usersPermissions: true,
        legacyJwt: {
          secret: env('JWT_SECRET'),
        },
      },
    },
  },
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  'users-permissions': { enabled: false },
  'end-users': {
    enabled: true,
    config: {
      secret: env('END_USERS_SECRET'),
      migration: {
        fromUsersPermissions: true,
      },
      compat: {
        usersPermissions: true,
        legacyJwt: {
          secret: env('JWT_SECRET'),
        },
      },
    },
  },
});
```

</TabItem>
</Tabs>

A project that runs Users & Permissions in refresh mode keeps its session lifetimes: the idle lifespan (`idleRefreshTokenLifespan` or `idleSessionLifespan`) becomes `session.expiresIn`, the idle timeout, and the maximum lifespan (`maxRefreshTokenLifespan` or `maxSessionLifespan`) becomes `session.maxSessionLifespan`, the limit that renewing a session never resets. `session.updateAge`, which only sets how often a renewal is written, keeps its default.

The application refuses to start, with a message that explains why, in the following cases:

- `fromUsersPermissions` is `true` and the End Users tables already hold users.
- The Users & Permissions tables exist and `fromUsersPermissions` is not set.
- Users & Permissions is still enabled, unless `fromUsersPermissions` is `'check'`.
- `fromUsersPermissions` is removed after the migration while compatibility mode is off and the old data has not been [cleaned up](#cleaning-up), because Strapi would otherwise drop the old columns.

### Planning the migration window

As a reference, a project with 100,008 users migrated in about 87 seconds on SQLite and in about 166 seconds on PostgreSQL 17, on a 16-core workstation. Rolling it back on SQLite took about 2 seconds.

Durations depend on the database server and its disk. Time the migration on a copy of your own data before planning a maintenance window. For databases with a measured rate, the _Migration_ section also displays an estimate, which should be read as a lower bound.

## Running in compatibility mode {#running-in-compatibility-mode}

After the migration, the _Migration_ section of <Icon name="gear-six" /> *Settings > End users > Advanced* displays the status of the migration and the items to resolve. Mark an item as resolved once it has been dealt with. Provider, template and rewritten address items resolve themselves once the requested change is made.

While compatibility mode is enabled (`compat.usersPermissions: true`):

- The Users & Permissions routes, such as `/api/auth/local` and `/api/auth/local/register`, keep answering as before.
- Providers keep their `/api/connect/<provider>/callback` address, so nothing changes on the identity provider side.
- Tokens issued by Users & Permissions are accepted for 30 days after the moment the data was migrated, and until each token's own expiry if that comes first. The 30 days are counted from the cutover the migration records when the application migrates the data, in each environment, and not from the day the configuration file was rewritten. A project can set `compat.legacyJwt.until` to a date to replace that window, or to `null` to accept none.
- A _Legacy token use_ block counts the requests that still send a Users & Permissions token, and displays when the last one arrived.
- New passwords are hashed with bcrypt at 10 rounds, as Users & Permissions did, so a rollback still accepts them. With compatibility mode disabled, new passwords use the hashing of Better Auth, and migrated bcrypt hashes keep working.

To end the transition:

1. Move front ends to the [End Users REST API](/cms/plugins/end-users/rest-api).
2. Based on the _Legacy token use_ counts, set `compat.legacyJwt.until` to the date you want, for instance `'2027-01-31'`. Users & Permissions tokens are accepted until the end of that day, in UTC.
3. When the counts show no more legacy token use, set `compat.usersPermissions` to `false` and deploy. The old data stays in the database.
4. When you no longer need to roll back, [clean up](#cleaning-up).

## Cleaning up {#cleaning-up}

The old Users & Permissions data stays in the database until you ask for its removal. It includes password hashes and reset tokens, so do not keep it longer than needed: with compatibility mode disabled, each start logs a reminder while the data is still there.

1. Set `compat.usersPermissions` to `false`.
2. Set `migration.cleanup` to `true`:

   ```ts title="/config/plugins.ts"
   migration: {
     fromUsersPermissions: true,
     cleanup: true,
   },
   ```

3. Deploy the application.

`migration.cleanup` is `false` by default, and has no effect while compatibility mode is enabled. The next start removes the following:

- The staging tables the migration carried over.
- The columns Users & Permissions kept on the user.
- The custom columns the migration copied to profiles.

A column the migration did not copy stays in place, and the report lists it as an item to resolve.

:::caution
After the cleanup, the migration cannot be rolled back. Restoring a backup is the only way back.
:::

## Rolling back {#rolling-back}

A migration can be rolled back until the [cleanup](#cleaning-up) has run. Compatibility mode must be enabled: if you disabled it, set `compat.usersPermissions` back to `true` in the same deployment.

To roll back:

1. Set `migration.rollback` to `true` in the `/config/plugins` file and deploy. The rollback runs when the application starts, in one transaction, and then stops the start with the next steps.
2. Revert the commit that switched the project to End Users, so Users & Permissions is loaded again.
3. Remove `migration.rollback` and deploy.

A start that finds `migration.rollback` still set after a rollback is refused in the same way, so a process manager cannot start the project on empty tables. An interrupted rollback is finished by the next start with the same option.

The rollback restores what the migration moved in its current state, including users created after the migration and the spelling of each username. The following is not restored, and the log counts it:

- Profile attributes added after the migration.
- Passwords set while compatibility mode was disabled. The old password is not restored either: these users must reset their password.
- Provider accounts beyond the first account of a user.
- Roles beyond the first role of a user, since Users & Permissions gives a user one role.
- Changes made to role permissions after the migration, because the permissions saved before the migration are restored.
- Settings, provider and email template changes made after the migration. Users & Permissions uses the ones it had.

When the permission of an admin role on profiles cannot be merged into the matching permission on users without granting more than the user permission did, the permission is dropped and the log names the fields to grant again in the admin panel.

A rollback also ends pending confirmation links. The migration stores the confirmation tokens it carried over hashed, and Users & Permissions looks tokens up in plain text, so every confirmation link that was pending stops working. The users ask for a new one.

After a rollback, the project can start in check mode again: set `fromUsersPermissions` back to `'check'` and disable `migration.rollback`. To migrate again, set `migration.fromUsersPermissions` to `true`. The Users & Permissions tables are still in place.

## What is not carried over

The migration does not carry over the following:

- Pending password reset tokens. Users request a new reset. Pending email confirmation links keep working for 7 days after the migration, once each, while compatibility mode is enabled. The migration stores their tokens hashed. A [rollback](#rolling-back) ends them.
- The Content Manager layout of the user content-type, meaning list columns and the edit view. Configure them again in the admin panel.
- The per-email rate limit of Users & Permissions. Sign-in is protected by the account lockout and a per-address limit. Forgot password and registration have no per-email limit.
- Providers registered with `providers-registry`. They are listed as items to register as End Users providers.
- `strapi-server` extensions of `users-permissions`.

The following behaviors change:

- Signing in through a provider to an existing account with the same email address is refused when the provider does not state that the address is verified, until an administrator enables _Trust for account linking_ for that provider in <Icon name="gear-six" /> *Settings > End users > Providers*. Facebook, VK, LINE and Spotify never state it. Facebook users who signed up with Users & Permissions, confirmed their address and were not blocked are an exception: while compatibility mode is enabled, their first Facebook sign-in with the same address links to their account, once.
- `GET /api/users/:id` answers 404 for a missing user, instead of 204.
- The GraphQL role mutations and the `UsersPermissionsPermission` type are removed. Roles are managed in the admin panel.
- The `blocked` field of another user's record is hidden from callers whose role does not include the `banned` field. Users still see it on their own record.
- `PUT /api/users/:id` refuses to change `email`. The address changes through the `/api/auth/change-email` endpoint, which proves the new address belongs to the user.
- Users of a role that could not update users in Users & Permissions cannot edit their own profile. To allow it, grant the permission in <Icon name="gear-six" /> *Settings > End users > Roles*.
