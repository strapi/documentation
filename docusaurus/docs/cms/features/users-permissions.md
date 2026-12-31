---
title: Users & Permissions
description: Learn to use the Users & Permissions feature to manage end-user accounts, authentication, and role-based access.
displayed_sidebar: cmsSidebar
toc_max_heading_level: 4
tags:
- admin panel
- users & permissions
- authentication
- features
---

# Users & Permissions

<Tldr>
Users & Permissions manages end-user accounts, JWT-based authentication, and role-based access to APIs. This documentation explains how to create roles, configure permissions, and secure access to your content API.
</Tldr>

The Users & Permissions feature allows the management of the end-users <Annotation>💡 **What are end users?** <br/> End-users are the users who consume the content that is created and managed with a Strapi application and displayed on front-end applications (e.g. websites, mobile applications, connected devices etc.). Unlike the administrators, they do not have access to the admin panel.</Annotation> of a Strapi project. It provides a full authentication process based on JSON Web Tokens (JWT) to protect your API, and an access-control list (ACL) strategy that enables you to manage permissions between groups of users.

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">Free feature</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">CRUD permissions in Roles > Plugins - Users & Permissions</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Available by default</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

:::tip
The [End Users plugin](/cms/plugins/end-users) <BetaBadge /> is an optional replacement for Users & Permissions, with sessions, two-factor authentication and conditions. A [migration guide](/cms/plugins/end-users/migrating-from-users-permissions) explains how to move an existing project.
:::

## Admin panel configuration

The Users & Permissions feature is configured from both the admin panel settings, and via the code base.

### Roles

The Users & Permissions feature allows creating and managing roles for end users, to configure what they can have access to.

#### Creating a new role

**Path:** <Icon name="gear-six" /> *Users & Permissions plugin > Roles*

On the top right side of the *Roles* interface, an **Add new role** button is displayed. It allows creating a new role for end users of your Strapi application.

Click on the **Add new role** button to be redirected to the roles edition interface, where you will be able to name your new role and define its details and permissions (see [Editing a role](#editing-a-role)).

<ThemedImage
  alt="End-users roles interface"
  sources={{
    light: '/img/assets/users-permissions/end-user_roles.png',
    dark: '/img/assets/users-permissions/end-user_roles_DARK.png',
  }}
/>

:::note
The end-user role attributed by default to all new end users can be defined in the *Advanced settings* sub-section of *Users & Permissions plugin* (see [Advanced settings](#advanced-settings)).
:::

#### Editing a role

**Path:** <Icon name="gear-six" /> *Users & Permissions plugin > Roles*

The *Roles* interface displays all created roles for the end users of your Strapi application.

By default, 2 end-user roles are defined for any Strapi application:

- Authenticated: for end users to access content only if they are logged in to a front-end application.
- Public: for end users to access content without being logged in to a front-end application.

More roles can however be created (see [Creating a new role](#creating-a-new-role)), and all can be edited through the role edition interface.

:::caution Upload permissions cover every Media Library file
The `upload` action of the *Upload* permissions does not only allow uploading new files. The Content API does not check who uploaded a file. A role with the `upload` action can also update and replace any existing file, including files uploaded by other users or by administrators. Only grant the `upload` action to roles trusted with the whole Media Library (see [Update or replace a file](/cms/api/rest/upload#update-fileinfo)).
:::

1. Click on the edit button <Icon name="pencil-simple" /> of the role to edit. Skip this step if you directly landed on the role edition interface from creating a new role.
2. Fill in the *Role details*, following the instructions from the table below:

| Role details  | Instructions |
| ------------- | ---------------------------------------- |
| Name          | Write the new name of the role in the textbox. |
| Description   | Write the description of the role in the textbox. It should help administrators understand what the role gives access to. |

3. Configure the end-user role's *Permissions* by:
    1. Clicking on the name of the permission category to configure (e.g. Application, Content-Manager, Email etc.).
    2. Ticking the boxes of the actions and permissions to grant for the role.
4. Click on the **Save** button.

:::tip
When ticking an action or permission box, related bound routes of the API are displayed in the right side of the interface.
:::

<ThemedImage
  alt="Configuring a role for end users"
  sources={{
    light: '/img/assets/users-permissions/end-user_roles-config.png',
    dark: '/img/assets/users-permissions/end-user_roles-config_DARK.png',
  }}
/>

#### Deleting a role

**Path:** <Icon name="gear-six" /> *Users & Permissions plugin > Roles*

Although the Public role cannot be deleted, other roles can be deleted. Users currently assigned to a deleted role are automatically reassigned to the Public role.

1. Click on the delete button <Icon name="trash" /> on the right side of the role's record.
2. In the deletion window, click on the <Icon name="trash" /> **Confirm** button to confirm the deletion.

### Providers

**Path:** <Icon name="gear-six" /> *Users & Permissions plugin > Providers*

The Users & Permissions feature allows enabling and configuring providers, for end users to log in via a third-party provider to access the content of a front-end application through the Strapi application API.

By default, a list of providers is available including one, "Email", enabled by default for all Strapi applications with Users & Permissions enabled.

1. Click on the edit <Icon name="pencil-simple" /> button of the provider to enable and configure.
2. In the provider edition window, click on the **TRUE** button of the *Enable* option.
3. Fill in the provider's configurations. Each provider has its own specific set of configurations (see [Users & Permissions providers documentation](/cms/configurations/users-and-permissions-providers#setting-up-the-provider---examples)).
4. Click on the **Save** button.

<ThemedImage
  alt="Providers interface"
  sources={{
    light: '/img/assets/settings/up_providers.png',
    dark: '/img/assets/settings/up_providers_DARK.png',
  }}
/>

Other providers that are not proposed by default by Strapi can be added manually through the code of your Strapi application. Click on any of the following cards to get additional information on configuring or creating third-party providers:

<CustomDocCardsWrapper>
<CustomDocCard icon="question" title="Setting up providers" description="Learn how Users & Permissions providers work, understand the login flow, and see common examples." link="/cms/configurations/users-and-permissions-providers" />
<CustomDocCard icon="list-plus" title="Creating a custom provider" description="Learn how to create your own custom provider for the Users & Permissions feature." link="/cms/configurations/users-and-permissions-providers/new-provider-guide" />
</CustomDocCardsWrapper>


<!---
:::tip
Click the search button <Icon name="search" classes="ph-bold" /> above the table to use a text search and find one of your providers more quickly!
:::
--->

:::note Username generation during provider registration
When an end user registers via an authentication provider (such as Google or GitHub), Strapi automatically generates a username from the provider email address, using the part before the `@` symbol (e.g., `joe` from `joe@gmail.com`).

If the generated username is already taken, Strapi appends a random number to make it unique (e.g., `joe1234`). The existing account's username is not affected.
:::

### Email templates

**Path:** <Icon name="gear-six" /> *Users & Permissions plugin > Email templates*

The Users & Permissions feature uses 2 email templates, "Email address confirmation" and "Reset password", that are sent to end users:

- if their account must be confirmed to be activated,
- if they need to reset the password of their Strapi account.

Both email templates can be modified.

1. Click on the edit <Icon name="pencil-simple" /> button of the email template to configure and edit.
2. Configure the email template:
    | Setting name   | Instructions |
    |--------------- | ----------------------------------------------- |
    | Shipper name   | Indicate the name of the shipper of the email.                                                   |
    | Shipper email  | Indicate the email address of the shipper of the email.                                          |
    | Response email | (optional) Indicate the email address to which responses emails from the end users will be sent. |
    | Subject        | Write the subject of the email. Variables can be used (see [templating emails](#templating-emails)).             |
3. Edit the content of the email in the "Message" textbox. Email templates content is in HTML and uses variables (see [templating emails](#templating-emails)).
4. Click on the **Finish** button.

<ThemedImage
  alt="Email templates interface"
  sources={{
    light: '/img/assets/settings/up_email-templates.png',
    dark: '/img/assets/settings/up_email-templates_DARK.png',
  }}
/>

### Advanced settings

**Path:** <Icon name="gear-six" /> *Users & Permissions plugin > Advanced settings*

All settings related to the Users & Permissions feature are managed from the *Advanced Settings* interface, including the choice of a default role for end users, the enablement of sign-ups and email confirmation, as well as the choice of landing page for resetting a password.

1. Configure the settings of your choice, following the instructions below:
    | Setting name  | Instructions         |
    | ------------------------------------ | --------------------------------------------------------------|
    | Default role for authenticated users | Click the drop-down list to choose the default role for new end users.                                                                                             |
    | One account per email address        | Click on the **TRUE** button to limit to 1 the number of end-user accounts with the same email address.<br/>Click on **FALSE** to disable this limitation and allow several end-user accounts to be associated with the same email address (e.g. `kai.doe@strapi.io` can be used when logging in via several different providers).  |
    | Enable sign-ups                      | Click on the **TRUE** button to enable end-user sign-ups.<br/>Click on **FALSE** to prevent end-user registration to your front-end application(s).                        |
    | Reset password page                  | Indicate the URL of the reset password page for your front-end application(s).                                                                                     |
    | Enable email confirmation            | Click on the **TRUE** button to enable end-user account confirmation by sending them a confirmation email.<br/>Click on **FALSE** to disable account confirmation.         |
    | Redirection url                      | Indicate the URL of the page where end users should be redirected after confirming their Strapi account.                                                           |

2. Click the **Save** button.

<ThemedImage
  alt="Advanced settings interface"
  sources={{
    light: '/img/assets/settings/up_settings.png',
    dark: '/img/assets/settings/up_settings_DARK.png',
  }}
/>

## Code-based configuration

While most of the Users & Permissions settings are handled via the admin panel, some more specific settings can be fine-tuned by configuring and customizing your Strapi project's code.

### JWT configuration

You can configure the JSON Web Token (JWT) generation by using the [plugins configuration file](/cms/configurations/plugins).

Strapi uses <ExternalLink to="https://www.npmjs.com/package/jsonwebtoken" text="jsonwebtoken"/> to generate the JWT.

#### JWT management modes

The Users & Permissions feature supports 2 JWT management modes.

Defining which mode is used is done by setting the `jwtManagement` property of the `users-permissions.config` object in the [`/config/plugins` file](/cms/configurations/plugins). The property accepts either `legacy-support` or `refresh`:

| Mode | Description | Use case |
|------|-------------|----------|
| `legacy-support` | (default) Issues long-lived JWTs using traditional configuration | Existing applications, simple authentication |
| `refresh` | Uses session management with short-lived access tokens and refresh tokens for enhanced security | New applications, enhanced security requirements |

For backwards compatibility, the Users & Permissions feature defaults to legacy mode:

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  'users-permissions': {
    config: {
      jwtManagement: 'legacy-support',
      jwt: {
        expiresIn: '30d', // Traditional JWT expiry
      },
    },
  },
});
```

:::note Notes
- `jwtSecret` is a random string used to create new JWTs, typically set using the `JWT_SECRET` [environment variable](/cms/configurations/environment#strapi).
- `jwt.expiresIn` is (legacy-mode only) is expressed in seconds or a string describing a time span.<br/>
  For example: 60, "45m", "10h", "2 days", "7d", "2y". A numeric value is interpreted as a seconds count. If you use a string be sure you provide the time units (minutes, hours, days, years, etc), otherwise milliseconds unit is used by default ("120" is equal to "120ms").
:::

:::warning
Setting JWT expiry for more than 30 days is not recommended due to security concerns.
:::

When the `refresh` mode is used, the configuration file looks like the following:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"

module.exports = ({ env }) => ({
  // …
  'users-permissions': {
    config: {
      jwtManagement: 'refresh',
      sessions: {
        accessTokenLifespan: 600, // 10 minutes (default)
        maxRefreshTokenLifespan: 2592000, // 30 days (default)
        idleRefreshTokenLifespan: 1209600, // 14 days (default)
        httpOnly: false, // Set to true for HTTP-only cookies
        cookie: {
          name: 'strapi_up_refresh',
          sameSite: 'lax',
          path: '/',
          secure: false, // true in production
        },
      },
    },
  },
  // ...
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"

export default ({ env }) => ({
  // …
  'users-permissions': {
    config: {
      jwtManagement: 'refresh',
      sessions: {
        accessTokenLifespan: 600, // 10 minutes (default)
        maxRefreshTokenLifespan: 2592000, // 30 days (default)
        idleRefreshTokenLifespan: 1209600, // 14 days (default)
        httpOnly: false, // Set to true for HTTP-only cookies
        cookie: {
          name: 'strapi_up_refresh',
          sameSite: 'lax',
          path: '/',
          secure: false, // true in production
        },
      },
    },
  },
  // ...
});
```

</TabItem>

</Tabs>

The following options can be set in the `sessions` object when `jwtManagement` is set to `refresh`. They only cover Content API sessions. The admin panel has its own [session options](/cms/configurations/admin-panel#session-management), set under `auth.sessions`, with different default values.

| Parameter | Description | Type | Default |
|-----------|-------------|------|---------|
| `sessions.accessTokenLifespan` | Access token lifespan in seconds | number | `600` (10 minutes) |
| `sessions.maxRefreshTokenLifespan` | Maximum refresh token lifespan in seconds | number | `2592000` (30 days) |
| `sessions.idleRefreshTokenLifespan` | Idle refresh token timeout in seconds | number | `1209600` (14 days) |
| `sessions.httpOnly` | When `true`, the refresh token is sent as an HTTP-only cookie instead of in the response body | boolean | `false`, but `true` in projects created with `create-strapi-app` |
| `sessions.cookie.name` | Name of the refresh token cookie | string | `'strapi_up_refresh'` |
| `sessions.cookie.sameSite` | `SameSite` attribute of the refresh token cookie | string | `'lax'` |
| `sessions.cookie.path` | `Path` attribute of the refresh token cookie | string | `'/'` |
| `sessions.cookie.domain` | `Domain` attribute of the refresh token cookie | string | `undefined` |
| `sessions.cookie.secure` | `Secure` attribute of the refresh token cookie | boolean | `true` in production, `false` otherwise |
| `sessions.cookie.maxAge` | Lifetime of the refresh token cookie in milliseconds. When unset, the cookie is a session cookie | number | `undefined` |

The `sessions.cookie` options only apply when the refresh token is sent as a cookie. This happens when `sessions.httpOnly` is `true`, or when a client requests it for a single request.

:::tip
Clients can also request the HTTP-only refresh token cookie for a single request. To do so, send the `x-strapi-refresh-cookie: httpOnly` header. This works even when `sessions.httpOnly` is `false`.
:::

In `refresh` mode, authenticated end users can [list their active sessions](/cms/features/users-permissions/rest-api#list-sessions) and [revoke a session](/cms/features/users-permissions/rest-api#revoke-a-session) through the REST API.

### Registration configuration

If you have added any additional fields in your User **model** <Annotation>Models, also called content-types in Strapi, define a representation of the content structure.<br/>Users are a special type of built-in content-type found in any new Strapi application. You can customize the Users model, adding more fields for instance, like any other models.<br/>For more information, please refer to the [models](/cms/backend-customization/models) documentation.</Annotation> that need to be accepted on registration, you need to add them to the list of allowed fields in the `config.register` object of [the `/config/plugins` file](/cms/configurations/plugins), otherwise they will not be accepted.

The following example shows how to ensure a field called "nickname" is accepted by the API on user registration:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  // ...
  "users-permissions": {
    config: {
      register: {
        allowedFields: ["nickname"],
      },
    },
  },
  // ...
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  // ...
  "users-permissions": {
    config: {
      register: {
        allowedFields: ["nickname"],
      },
    },
  },
  // ...
});
```

</TabItem>

</Tabs>

### Rate limiting configuration

Rate limiting is applied to authentication and registration endpoints to prevent abuse. The following parameters can be configured to change its behavior. Additional configuration options are provided by the <ExternalLink text="koa2-ratelimit" to="https://github.com/ysocorp/koa2-ratelimit?tab=readme-ov-file#configuration"/> package:


The following options are available in [the `/config/plugins` file](/cms/configurations/plugins):

| Parameter | Description | Type | Default |
| --------- | ----------- | ---- | ------- |
| `ratelimit` | Settings to customize the rate limiting of the authentications and registration endpoints | object | `{}` |
| `ratelimit.enabled` | Enable or disable the rate limiter | boolean | `true` |
| `ratelimit.interval` | Time window for requests to be considered as part of the same rate limiting bucket (in milliseconds) | integer | `60000` (1 minute) |
| `ratelimit.max` | Maximum number of requests allowed in the time window | integer | `10` |
| `ratelimit.prefixKey` | Prefix for the rate limiting key | string | `${userIdentifier}:${requestPath}:${ctx.request.ip}` |


<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  // ... other plugins configuration ...
  // Users & Permissions configuration
  'users-permissions': {
    config: {
      ratelimit: {
        enabled: true,
        interval: 60000, // 1 minute
        max: 10,
      },
    },
  },
  // ...
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  // ... other plugins configuration ...
  // Users & Permissions configuration
  'users-permissions': {
    config: {
      ratelimit: {
        enabled: true,
        interval: 60000, // 1 minute
        max: 10,
      },
    },
  },
  // ...
});
```

</TabItem>

</Tabs>

### Email template configuration {#templating-emails}

By default this plugin comes with two templates: reset password and email address confirmation. The templates use <ExternalLink to="https://lodash.com/docs/4.17.15#template" text="Lodash's `template()` method"/> to populate the variables.

You can update these templates under **Plugins** > **Roles & Permissions** > **Email Templates** tab in the admin panel (see [configuring email templates](#email-templates)).

The following variables can be used:

<Tabs>
<TabItem value="reset-password" label="Reset password">

<br/>
- `USER` (object)
  - `username`
  - `email`
- `TOKEN` corresponds to the token generated to be able to reset the password.
- `URL` is the link where the user will be redirected after clicking on it in the email.
- `SERVER_URL` is the absolute server URL (configured in server configuration).

</TabItem>

<TabItem value="email-address-confirmation" label="Email address confirmation">

<br/>
- `USER` (object)
  - `username`
  - `email`
- `CODE` corresponds to the CODE generated to be able confirm the user email.
- `URL` is the Strapi backend URL that confirms the code (by default `/auth/email-confirmation`).
- `SERVER_URL` is the absolute server URL (configured in server configuration).

</TabItem>

</Tabs>

### Security configuration

JWTs can be verified and trusted because the information is digitally signed. To sign a token, a _secret_ is required. By default, Strapi stores it as the `JWT_SECRET` environment variable in the `.env` file.

If you want to use a different environment variable, set `jwtSecret` in [the `/config/plugins` file](/cms/configurations/plugins):

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  // ... other plugins configuration ...
  'users-permissions': {
    config: {
      jwtSecret: env('SOME_ENV_VAR'),
    },
  },
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  // ... other plugins configuration ...
  'users-permissions': {
    config: {
      jwtSecret: env('SOME_ENV_VAR'),
    },
  },
});
```

</TabItem>

</Tabs>

#### Creating a custom callback validator {#creating-a-custom-password-validation}

By default, Strapi SSO only redirects to the redirect URL that is exactly equal to the url in the configuration:

<ThemedImage
  alt="Users & Permissions configuration"
  sources={{
      light: '/img/assets/users-permissions/sso-config-custom-validator.png',
      dark: '/img/assets/users-permissions/sso-config-custom-validator_DARK.png'
    }}
/>

If you need to configure a custom handler to accept other URLs, you can create a callback `validate` function in your `plugins.js` for the `users-permissions` plugin.

```tsx title="/config/plugins.js|ts"
  // ... other plugins configuration ...
  // Users & Permissions configuration
  'users-permissions': {
    enabled: true,
    config: {
      callback: {
        validate: (cbUrl, options) => {
          // cbUrl is where Strapi is being asked to redirect the auth info
          // that was received from the provider to

          // in this case, we will only validate that the 
          // if using a base url, you should always include the trailing slash
          // although in real-world usage you should also include the full paths
          if (cbUrl.startsWith('https://myproxy.mysite.com/') || 
              cbUrl.startsWith('https://mysite.com/')) {
            return;
          }

          // Note that you MUST throw an error to fail validation
          // return values are not checked
          throw new Error('Invalid callback url');
        },
      },
    },
  },
```

### Route and policy customization {#customizing-routes-and-policies}

The Users & Permissions feature routes and controllers can be extended and overridden through the [plugin extension system](/cms/plugins-development/plugins-extension). This is useful for adding custom policies to user endpoints, overriding controller logic, or adding new routes.

<CustomDocCardsWrapper>
<CustomDocCard icon="code" title="Customizing Users & Permissions plugin routes" description="Add custom policies, override controllers, and add new routes to the User collection." link="/cms/backend-customization/guides/customizing-users-permissions-plugin-routes" />
</CustomDocCardsWrapper>

## Usage

The Users & Permissions feature can be used both via the admin panel, to create new end-user accounts, and via the APIs.

### Admin panel usage

**Path to use the feature:** <Icon name="feather" /> Content Manager

With the Users & Permissions feature, the end users and their account information are managed as a content-type. When Users & Permissions is installed on a Strapi application, 3 collection types are automatically created, including "User" which is the only one available directly in the Content Manager.

<ThemedImage
  alt="Managing end users via the Content Manager"
  sources={{
    light: '/img/assets/users-permissions/end-user_content-manager.png',
    dark: '/img/assets/users-permissions/end-user_content-manager_DARK.png',
  }}
/>

Registering new end users in a front-end application with the Users & Permissions feature consists of adding a new entry to the User collection type.

1. Go to the User collection type in the <Icon name="feather" /> Content Manager.
2. Click on the **Create new entry** button in the top right corner.
3. Fill in the default fields of the entry. Additional fields added specifically for your Strapi application by your administrators may be displayed as well.
    | Field     | Instructions    |
    | --------- | ---------------------------- |
    | Username  | Write the username of the end user.    |
    | Email     | Write the complete email address of the end user in the textbox.   |
    | Password  | Write the password of the end user in the textbox. You can click on the <Icon name="eye" /> icon for the password to be shown. |
    | Confirmed | (optional) Click **ON** for the end-user account to be confirmed.                                           |
    | Blocked   | (optional) Click **ON** to block the account of the end user, to prevent them to access content.            |
    | Role      | Indicate the role that should be granted to the new end user. |
4. Click on the **Save** button.

:::note
If end users can register themselves on your front-end application (see "Enable signups" option in [advanced settings](#advanced-settings)), a new entry will automatically be created and the fields of that entry will be populated with the information indicated by the end user. All fields can however be edited by an administrator of the Strapi application.
:::

### API usage

Each time an API request is sent the server checks if an `Authorization` header is present and verifies if the user making the request has access to the resource.

:::note
If you use the `/api/auth/local/register` route, the user is given the role set as default (see "Default role" option in [advanced settings](#advanced-settings)), which is `authenticated` in a new project.
:::

The Users & Permissions feature exposes authentication, user management, and role/permission endpoints through both the REST API and the GraphQL API. Full endpoint references with request and response examples are available on the dedicated sub-pages:

<CustomDocCardsWrapper>
<CustomDocCard icon="cube" title="REST API" description="Authentication endpoints, user CRUD, roles, and permissions for the Users & Permissions feature." link="/cms/features/users-permissions/rest-api"/>
<CustomDocCard icon="cube" title="GraphQL API" description="Authentication mutations, user queries, and role management via GraphQL." link="/cms/features/users-permissions/graphql-api"/>
</CustomDocCardsWrapper>

### Token usage

The `jwt` received when logging in or registering may then be used for making permission-restricted API requests. To make an API request as a user, place the JWT into an `Authorization` header of the request using the Bearer token pattern:

```js
import axios from 'axios';

const token = 'YOUR_TOKEN_HERE';

// Request API.
axios
  .get('http://localhost:1337/api/posts', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  .then(response => {
    // Handle success.
    console.log('Data: ', response.data);
  })
  .catch(error => {
    // Handle error.
    console.log('An error occurred:', error.response);
  });
```

Any request without a token will assume the `public` role permissions by default. Modify the permissions of each user's role in the admin panel. Authentication failures return a `401 (unauthorized)` error.

### User object in Strapi context

The `user` object is available to successfully authenticated requests.

The authenticated `user` object is a property of `ctx.state`, as shown in the following example:

```js
create: async ctx => {
  const { id } = ctx.state.user;

  const depositObj = {
    ...ctx.request.body,
    depositor: id,
  };

  const data = await strapi.service('api::deposit.deposit').create({ data: depositObj });

  // Send 201 `created`
  ctx.created(data);
};
```

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), end users, the Public role, and the Authenticated role belong to the whole project. A public request or a request from a logged-in end user reads every space, or one space with the `space` parameter (see [Spaces and the Content API](/cms/plugins/spaces/content-api#public-and-authenticated-requests)).

:::caution
An end user who signs up on the website of one space gets the rights of the Authenticated role in every space. Read content that must stay private to one website on your server with a Space token.
:::

A Space token can read the roles, permissions, and end users of Users & Permissions, but cannot change any of these. Send sign-up, login, and password reset requests with no token, or with a Project-wide token.
