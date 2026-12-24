---
title: End Users GraphQL API
description: GraphQL types, queries and mutations that the End Users plugin adds to the GraphQL schema.
displayed_sidebar: cmsSidebar
toc_max_heading_level: 3
tags:
- plugins
- end users
- GraphQL
- authentication
- API
---

# End Users GraphQL API <BetaBadge />

<Tldr>
With the GraphQL plugin installed, the End Users plugin adds queries and mutations for end users and their profiles. Signing in is available only through the REST API, unless the plugin runs in Users & Permissions compatibility mode, which adds the `login`, `register` and password mutations.
</Tldr>

This page documents the GraphQL types, queries and mutations that the [End Users plugin](/cms/plugins/end-users) adds to the schema. For the authentication endpoints, see the [End Users REST API](/cms/plugins/end-users/rest-api).

:::prerequisites
The [GraphQL plugin](/cms/plugins/graphql) is installed. The End Users plugin adds nothing to the schema without it.
:::

Requests to the GraphQL endpoint are authenticated like requests to the REST API: browser apps send the session cookie, and other clients send the `set-auth-token` response header value as `Authorization: Bearer <session-token>`. See [Authenticating requests](/cms/plugins/end-users/rest-api#authenticating-requests) for details.

The GraphQL API uses the same permission engine as the REST API, so the roles, field rules and conditions that an administrator sets in **Settings > End users > Roles** apply to GraphQL requests too.

## Authentication

Without compatibility mode, the schema has no sign-in, sign-up or password mutation. A client signs in, signs out and manages passwords with the [`/api/auth` REST endpoints](/cms/plugins/end-users/rest-api#authentication), then sends the resulting session in its GraphQL requests.

With compatibility mode on, the schema gets the mutations described in [Users & Permissions compatibility operations](#users--permissions-compatibility-operations).

## Types

The names of the GraphQL types depend on whether the plugin runs in [Users & Permissions compatibility mode](/cms/plugins/end-users/migrating-from-users-permissions#running-in-compatibility-mode):

| | Compatibility mode off | Compatibility mode on |
| --- | --- | --- |
| User type | `EndUser` and `EndUsers` | `UsersPermissionsUser` and `UsersPermissionsUsers` |
| Role type | `EndUserRole` and `EndUserRoles` | `UsersPermissionsRole` and `UsersPermissionsRoles` |
| Profile type | `EndUserProfile` and `EndUserProfiles` | `EndUserProfile` and `EndUserProfiles` |

The tables that the authentication engine uses are hidden from the schema: sessions, accounts, verification records, two-factor data, rate-limit counters, lockout counters, permissions, and the tables of any Better Auth plugin. Role queries are disabled too, so a role is readable only through the `roles` relation of a user, and only when the caller's role has a `plugin::end-users.role.find` permission.

## Users and profiles

The GraphQL plugin generates the queries and mutations from the type names. The following names are what it generates for the types of the End Users plugin with compatibility mode off:

| Type | Queries | Mutations |
| --- | --- | --- |
| End user | `endUser`<br />`endUsers`<br />`endUsers_connection` | `createEndUser`<br />`updateEndUser`<br />`deleteEndUser` |
| Profile | `endUserProfile`<br />`endUserProfiles`<br />`endUserProfiles_connection` | `createEndUserProfile`<br />`updateEndUserProfile`<br />`deleteEndUserProfile` |

The arguments of these operations, such as filters, pagination and `data`, follow the [GraphQL plugin](/cms/api/graphql) conventions. A role can use an operation only when it is granted the matching permission. For example, `endUsers` needs the `plugin::end-users.user.find` permission, which no role has by default.

With compatibility mode on, the same operations use the Users & Permissions names: `usersPermissionsUser`, `usersPermissionsUsers`, `createUsersPermissionsUser`, and so on. The role mutations are removed.

The following query reads the end users that the caller is allowed to see:

```graphql
query {
  endUsers {
    documentId
    email
  }
}
```

The profile rules of the plugin apply to the profile mutations. Every end user has exactly one profile, so `createEndUserProfile` and `deleteEndUserProfile` are refused unless they are made together with the user.

### Policies and conditions

Route policies do not run on GraphQL requests, while [conditions](/cms/plugins/end-users#conditions) do. A rule that must hold on both the REST API and the GraphQL API belongs in a condition.

### Fields a role cannot read {#fields-a-role-cannot-read}

A field rule can hide a field from a role. In a GraphQL response, a hidden field is returned as `null`. A required attribute, however, is non-null in the schema the GraphQL plugin generates, and GraphQL answers a `null` in a non-null field with an error that also empties its parent object, so the client loses the whole entry rather than one field.

When a field rule hides a required field, set `relaxRequiredOutput` in the [GraphQL plugin configuration](/cms/plugins/graphql#available-options). Required attributes are then nullable in the output types, and the hidden field is returned as `null` on its own. Input types keep their required fields, and `documentId` stays non-null:

<Tabs groupId="js-ts">

<TabItem value="js" label="JavaScript">

```js title="/config/plugins.js"
module.exports = () => ({
  graphql: {
    config: {
      relaxRequiredOutput: true,
    },
  },
});
```

</TabItem>

<TabItem value="ts" label="TypeScript">

```ts title="/config/plugins.ts"
export default () => ({
  graphql: {
    config: {
      relaxRequiredOutput: true,
    },
  },
});
```

</TabItem>
</Tabs>

The option is off by default because it changes the generated schema for every client, not only for end users: a client generated from the schema sees those fields as nullable. While the GraphQL plugin is installed and the option is off, the End Users plugin logs a warning at startup.

## Users & Permissions compatibility operations

When the plugin runs with `compat.usersPermissions: true`, it adds the Users & Permissions operations to the schema, so existing front ends keep working while they move to the End Users endpoints. With compatibility mode off, the schema has none of these operations.

The following table lists the operations:

| Kind | Name | Arguments | Returns | Needs a session |
| --- | --- | --- | --- | --- |
| Query | `me` | None | `UsersPermissionsMe` | Yes |
| Mutation | `login` | `input: UsersPermissionsLoginInput!` | `UsersPermissionsLoginPayload!` | No |
| Mutation | `register` | `input: UsersPermissionsRegisterInput!` | `UsersPermissionsLoginPayload!` | No |
| Mutation | `forgotPassword` | `email: String!` | `UsersPermissionsPasswordPayload` | No |
| Mutation | `resetPassword` | `password: String!`, `passwordConfirmation: String!`, `code: String!` | `UsersPermissionsLoginPayload` | No |
| Mutation | `changePassword` | `currentPassword: String!`, `password: String!`, `passwordConfirmation: String!` | `UsersPermissionsLoginPayload` | Yes |
| Mutation | `emailConfirmation` | `confirmation: String!` | `UsersPermissionsLoginPayload` | No |

These operations call the compatibility REST endpoints, so account lockout, the password policy and the rate limits apply to them.

### Types of the compatibility operations

The following types are added with the operations:

| Type | Kind | Fields |
| --- | --- | --- |
| `UsersPermissionsLoginInput` | Input | `identifier: String!`<br />`password: String!`<br />`provider: String!`, which defaults to `"local"` |
| `UsersPermissionsRegisterInput` | Input | `username: String!`<br />`email: String!`<br />`password: String!` |
| `UsersPermissionsLoginPayload` | Response | `jwt: String`<br />`user: UsersPermissionsMe!` |
| `UsersPermissionsPasswordPayload` | Response | `ok: Boolean!` |
| `UsersPermissionsMe` | Response | `id: ID!`<br />`documentId: ID!`<br />`username: String`<br />`email: String`<br />`confirmed: Boolean`<br />`blocked: Boolean`<br />`role: UsersPermissionsMeRole`<br />and the scalar fields of the profile |
| `UsersPermissionsMeRole` | Response | `id: ID!`<br />`name: String!`<br />`description: String`<br />`type: String` |

### Get the signed-in user

The `me` query returns the signed-in user. It needs a session:

```graphql
query {
  me {
    id
    documentId
    username
    email
    confirmed
    blocked
    role {
      id
      name
      description
      type
    }
  }
}
```

### Log in

The `login` mutation signs in a user with an email address or a username. The `jwt` value in the answer works as a Bearer token:

```graphql
mutation {
  login(input: { identifier: "user@example.com", password: "<password>" }) {
    jwt
    user {
      documentId
      username
      email
    }
  }
}
```

### Register

The `register` mutation creates a user:

```graphql
mutation {
  register(
    input: { username: "janedoe", email: "user@example.com", password: "<password>" }
  ) {
    jwt
    user {
      documentId
      username
      email
    }
  }
}
```

### Forgot password

The `forgotPassword` mutation sends a password reset email. It answers `ok: true` whether or not the address has an account:

```graphql
mutation {
  forgotPassword(email: "user@example.com") {
    ok
  }
}
```

### Reset password

The `resetPassword` mutation sets a new password with the code from the reset email:

```graphql
mutation {
  resetPassword(
    password: "<new-password>"
    passwordConfirmation: "<new-password>"
    code: "<reset-code>"
  ) {
    jwt
    user {
      documentId
      email
    }
  }
}
```

### Change password

The `changePassword` mutation changes the password of the signed-in user:

```graphql
mutation {
  changePassword(
    currentPassword: "<current-password>"
    password: "<new-password>"
    passwordConfirmation: "<new-password>"
  ) {
    jwt
    user {
      documentId
      email
    }
  }
}
```

### Email confirmation

The `emailConfirmation` mutation confirms an email address with the token from the confirmation email:

```graphql
mutation {
  emailConfirmation(confirmation: "<confirmation-token>") {
    jwt
    user {
      documentId
      confirmed
    }
  }
}
```
