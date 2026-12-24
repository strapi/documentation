---
title: End Users plugin
displayed_sidebar: cmsSidebar
description: Authenticate the end users of your application with sessions, roles, conditions and providers, built on Better Auth.
toc_max_heading_level: 4
tags:
- plugins
- end users
- authentication
- users & permissions
---

# End Users plugin <BetaBadge />

<Tldr>
The End Users plugin authenticates the end users of a Strapi application with sessions, roles, permissions and conditions, built on Better Auth. This documentation covers installation, the admin panel settings, the code-based configuration, and the security behaviors to know before deploying.
</Tldr>

The End Users plugin manages the end users <Annotation>💡 **What are end users?** <br/> End users are the users who consume the content that is created and managed with a Strapi application and displayed on front-end applications (e.g. websites, mobile applications, connected devices etc.). Unlike the administrators, they do not have access to the admin panel.</Annotation> of a Strapi project. It is built on <ExternalLink to="https://www.better-auth.com" text="Better Auth"/> and is an optional replacement for the [Users & Permissions](/cms/features/users-permissions) feature.

<IdentityCard isPlugin>
  <IdentityCardItem icon="navigation-arrow" title="Location">Configured in the admin panel settings and in the `/config/plugins` file. End users are managed in the Content Manager.</IdentityCardItem>
  <IdentityCardItem icon="package" title="Package name">`@strapi/plugin-end-users`</IdentityCardItem>
  <IdentityCardItem icon="plus-square" title="Additional resources"><ExternalLink to="https://www.better-auth.com/docs" text="Better Auth documentation"/></IdentityCardItem>
</IdentityCard>

:::caution Beta
The End Users plugin is in beta and is expected to stay in beta during the Strapi 5 lifecycle. Its configuration options and APIs may change between minor versions. Users & Permissions stays available and unchanged: nothing changes for a project that does not install the End Users plugin.
:::

With the End Users plugin, you can:

- Let end users sign up and sign in with an email address or a username and a password, and with social and OpenID Connect providers
- Require two-factor authentication per role, with an authenticator app, an emailed code or backup codes
- Add magic links, emailed sign-in codes, passkeys and other sign-in methods through Better Auth plugins
- List and revoke sessions, from the client or from the admin panel
- Grant Content API permissions per role, narrowed by conditions such as "is owner"
- Store custom user data in a profile content-type, edited with the Content-Type Builder
- Migrate a Users & Permissions project, with a compatibility mode for existing front ends

## Installation

Install the End Users plugin by adding the dependency to your Strapi application:

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="Yarn">

```bash
yarn add @strapi/plugin-end-users
```

</TabItem>

<TabItem value="npm" label="NPM">

```bash
npm install @strapi/plugin-end-users
```

</TabItem>

</Tabs>

{/* TODO: state the first Strapi version that ships the plugin and its core changes once released. */}

The End Users plugin requires Node.js 22.12 or later.

:::caution
The End Users plugin and Users & Permissions both answer on `/api/auth`, so the application refuses to start when both are enabled. The only exception is the check mode of the migration. To move an existing Users & Permissions project, follow the [migration guide](/cms/plugins/end-users/migrating-from-users-permissions) instead of enabling both plugins.
:::

### Setting the secret

The End Users plugin signs sessions and encrypts stored provider tokens with a secret, read from the `END_USERS_SECRET` environment variable by default:

- In development, if no secret is set, the plugin generates one and appends it to the `.env` file.
- With any other `NODE_ENV` value, including `production`, `staging` and `test`, the application refuses to start without a secret of at least 32 characters. Published placeholders, such as the value of an `.env.example` file, are refused.

Changing the secret signs every user out and makes the stored provider tokens unreadable, so users sign in with their provider again.

### First start

On the first start, the End Users plugin:

- creates its database tables, prefixed with `eu_`,
- creates the _Public_ and _Authenticated_ roles,
- grants the _Authenticated_ role access to its own account and profile (see [roles](#roles)),
- creates a profile for every existing user.

The plugin also uses the following Strapi settings:

| Setting | Use |
| --- | --- |
| `url` in the [`/config/server` file](/cms/configurations/server) | Builds the links of emails and redirects, and the callback URL of providers. Set it in production: a warning is logged when it is missing. |
| `proxy` in the `/config/server` file | Behind a reverse proxy, determines the client address used by rate limits (see [running behind a proxy](#running-behind-a-proxy)). |
| `secrets.encryptionKey` in the [`/config/admin` file](/cms/configurations/admin-panel) | Encrypts the provider secrets saved in the admin panel. |

## Configuration

The End Users plugin is configured both in the admin panel and in the code. Settings that may change while the application runs, such as sign-in methods, password rules and providers, are managed in the admin panel. Settings that depend on the environment, such as the secret, sessions and trusted origins, are set in the `/config/plugins` file and displayed read-only in the admin panel.

### Admin panel settings

**Path:** <Icon name="gear-six" /> *Settings > End users*

The _End users_ section of the settings includes the following pages:

| Page | Description | Admin permission to view |
| --- | --- | --- |
| [Roles](#roles) | End-user roles and their Content API permissions | _Roles: Read_ |
| [Sign-in](#sign-in) | Sign-in methods, registration, password rules and account lockout | _Settings: Read_ |
| [Providers](#providers) | Social and OpenID Connect providers | _Providers: Read_ |
| [Email templates](#email-templates) | Emails sent to end users | _Email templates: Read_ (Email plugin) |
| [Conditions](#conditions) | Conditions that narrow permissions to some entries | _Conditions: Read_ |
| [Advanced](#advanced) | Redirects, the settings made in code, and the migration from Users & Permissions | _Settings: Read_ |

Saving changes requires the matching _Update_ permission. Without it, the forms are read-only. The admin permissions of the plugin are listed in [admin permissions](#admin-permissions).

#### Roles {#roles}

**Path:** <Icon name="gear-six" /> *Settings > End users > Roles*

Roles define what end users can do with the Content API. A user can hold several roles, and receives the permissions of all of them.

The plugin creates 2 default roles, which cannot be deleted:

- _Public_ applies to requests sent without credentials. It cannot be a default role for new users and cannot require two-factor authentication.
- _Authenticated_ is given to new users when no other default role is chosen (see [registration](#sign-in)). It can read the user's own account through `/api/users/me`, and read and update the user's own profile.

To create a role:

1. Click **Add new role**.
2. Enter a _Name_ and, optionally, a _Description_.
3. Optionally, enable _Require two-factor authentication_: users of the role then set up a second factor before they can sign in.
4. Grant permissions (see [editing permissions](#editing-permissions)).
5. Click **Save**, review the changes, and confirm.

Roles can also be duplicated, exported as a JSON file and imported from one, for instance to copy a role from one environment to another.

Deleting a role moves its users to their other roles. Users left without a role get the default role. A role held by more than 5,000 users cannot be deleted.

##### Editing permissions {#editing-permissions}

The permissions of a role are organized in tabs: _Collection types_, _Single types_, _Plugins_ and _Custom routes_. For each content-type, the following actions can be granted:

| Action | Description |
| --- | --- |
| Find, Find one | Read entries, and the selected fields only |
| Create, Update | Write entries, and the selected fields only |
| Delete | Delete entries |
| Read drafts | Lets _Find_ and _Find one_ return drafts. Only for content-types with [Draft & Publish](/cms/features/draft-and-publish). |
| Publish | Lets the user publish entries. Without it, a write that names no status creates a draft, and a write that asks for `published` is refused with a 403 error. Only for content-types with Draft & Publish. |

The settings of a content-type also define:

- the [conditions](#conditions) that restrict each action to some entries,
- the populate depth, meaning how many levels of relations a request may populate (`populate=*` counts as one level).

The _Custom routes_ tab lists the routes of the project and of plugins that do not belong to a content-type.

Before saving, a summary displays the changes. A warning is displayed when the change lets users write a field that a condition reads, since users could then satisfy the condition themselves.

:::note
A permission change applies at once on the server that saved it. On other servers of the same project, it applies within 30 seconds.
:::

#### Sign-in {#sign-in}

**Path:** <Icon name="gear-six" /> *Settings > End users > Sign-in*

| Section | Setting | Description | Default value |
| --- | --- | --- | --- |
| Methods | Email and password | Sign-up, sign-in and password reset with an email address and a password | Enabled |
| Methods | Username | Sign-in with a username and a password | Enabled |
| Methods | Two-factor authentication | Lets users set up two-factor authentication. Disabling it only stops new setups. | Enabled |
| Methods | Magic link, Email one-time code, Passkeys | Sign-in methods that need a Better Auth plugin (see [adding Better Auth plugins](#adding-better-auth-plugins)). They display _Not installed_ until the plugin is added. | Enabled once installed |
| Registration | Allow sign-up | Lets visitors create an account, with any method | Enabled |
| Registration | Require email verification | Users must verify their email address before they can sign in and use the Content API | Disabled |
| Registration | Default roles | Roles given to new users. When none is chosen, new users get _Authenticated_. | None |
| Registration | Registration fields | Profile fields a user can fill in when signing up. Any other field in a sign-up request is refused. | None |
| Account | Let unverified users change their email | Lets users whose current address is not verified change it (see [email address changes](#email-address-changes)) | Disabled |
| Passwords | Minimum length, Maximum length | Password length, between 8 and 256 characters | 8, 128 |
| Passwords | Require mixed character classes | Passwords must mix several types of characters | Disabled |
| Passwords | Reject breached passwords | Read-only. Enabled when the `haveIBeenPwned()` Better Auth plugin is added in the code. | Disabled |
| Lockout | Lock accounts after failed sign-ins | Locks an account after repeated wrong passwords | Enabled |
| Lockout | Failed attempts, Lockout minutes | Attempts before the lock (1 to 100), and its duration (1 to 1,440 minutes) | 5, 15 |
| Sessions | Session lasts, Session renewed after, Session cookie cache | Read-only (see [sessions](#sessions)) | 14 days, 1 day, disabled |

A disabled sign-in method answers its endpoints with a 404 error from the next request.

:::caution
A user whose email address is not verified, and who signs in with a magic link or an emailed or texted code, loses their password account and every other session: Better Auth does this to stop someone who registered an address they do not own from keeping access once the real owner signs in. The sign-in itself marks the address as verified. A user who verified the address first keeps their password and their sessions. Require email verification, or ask users to verify, if users can have both a password and a link or code sign-in.
:::

#### Providers {#providers}

**Path:** <Icon name="gear-six" /> *Settings > End users > Providers*

Providers let end users sign in with an external account. The plugin includes the social providers of Better Auth (Apple, Discord, Facebook, GitHub, GitLab, Google, LinkedIn, Microsoft, X and many more) and presets for Auth0, Keycloak, Microsoft Entra ID, Okta and other OpenID Connect services. Nothing needs to be installed.

To add a provider:

1. Click **Add new provider** and choose the provider.
2. Enter the _Client ID_ and the _Client secret_ given by the provider, and any field specific to the provider, such as a domain or a tenant.
3. Copy the _Redirect URI_ and register it on the provider side. The redirect URI is computed from the server URL, for instance `https://api.example.com/api/auth/callback/github`.
4. Enable the provider and click **Save**.

To add an identity provider that is not listed, click **Custom OIDC** and enter a _Name_, a _Discovery URL_, a _Client ID_ and a _Client secret_. The discovery document is fetched when the provider is saved and whenever the authentication engine restarts.

Each provider also has the following options:

| Option | Description | Default value |
| --- | --- | --- |
| Scopes | The scopes requested, separated by spaces | Depends on the provider |
| Trust for account linking | A sign-in with this provider is linked to an existing account that has the same email address. Only enable it for a provider that verifies email addresses. | Disabled |
| Update user details on each sign-in | The name and image sent by the provider replace the user's on every sign-in. The email address never changes this way. | Disabled |
| Profile mapping | Copies claims sent by the provider to profile fields, on sign-up or on every sign-in | None |

Changes apply at once on the server that saved them, and on other servers at their next authentication request. A provider whose secret can no longer be decrypted, for instance after the encryption key changed, displays _Needs a new secret_.

Providers can also be set in the code (see [providers in code](#providers-in-code)). They are then displayed read-only, and cannot be trusted for account linking.

#### Email templates {#email-templates}

**Path:** <Icon name="gear-six" /> *Settings > End users > Email templates*

The End Users plugin sends its emails through the [Email feature](/cms/features/email), which must have a provider configured. Templates are edited in the _Templates_ page of the Email feature, filtered to the templates of the plugin, and can be translated per locale. The plugin uses the locale of the user (the `preferredLocale` field), then English.

| Template | Sent when | Variables |
| --- | --- | --- |
| Verify email | A user signs up while email verification is required, or asks to resend the link | `user.name`, `user.email`, `url` |
| Reset password | A user or an administrator requests a password reset | `user.name`, `user.email`, `url` |
| Change email | A user asks to change their email address | `user.name`, `user.email`, `newEmail`, `url` |
| Email changed | The email address of a user changed. Sent to the former address. | `appName`, `newEmailMasked`, `changedAt` |
| Magic link | A user asks for a sign-in link (`magicLink()` plugin) | `email`, `url` |
| Email OTP | A user asks for a one-time code (`emailOTP()` plugin) | `email`, `otp`, `type` |
| Two-factor OTP | A user signs in with an emailed second factor | `user.name`, `otp` |
| Welcome | A new user verifies their address, or signs up when verification is not required | `user.name`, `user.email` |

Variables are written as `{{ user.name }}` and are HTML-escaped.

#### Conditions {#conditions}

**Path:** <Icon name="gear-six" /> *Settings > End users > Conditions*

Conditions restrict a permission to some entries, for instance to the entries a user created. They are applied in the [settings of a content-type](#editing-permissions) in a role.

The plugin includes 2 conditions:

| Condition | Applies to | Description |
| --- | --- | --- |
| Is self | The end-user content-type | The entry is the account of the user. The email address and the username can then only change through the authentication endpoints. |
| Is owner | Content-types with a relation to end users | The entry's owner field points to the user. On create, the owner field is set to the user. The owner field cannot change on update. |

The _Conditions_ page lists every condition, where it comes from, and the roles that use it. A condition that refers to a content-type or a field that no longer exists displays _Needs fixing_, and denies every entry until it is fixed.

To create a condition, click **Add new condition**. The builder defines:

- the name and the content-types the condition applies to,
- who it applies to, based on the roles, the email verification or the attributes of the user and their profile,
- which entries it keeps, based on field values compared to a value, an input, the user, their profile or the current date,
- the fields set automatically when an entry is created.

A preview counts the entries the condition keeps for a given user. Saving writes a JSON file in the `src/end-users/conditions` folder and restarts the server.

:::note
Conditions can only be created, edited or deleted while Strapi runs with `strapi develop`. In production, the page is read-only and conditions are deployed with the code.
:::

Conditions can also be written in code (see [conditions in code](#conditions-in-code)).

#### Advanced {#advanced}

**Path:** <Icon name="gear-six" /> *Settings > End users > Advanced*

The _Advanced_ page includes the following sections:

- _Redirects_ defines where users land after following a link of an email: when the email is verified, when the password is reset, and when an error occurs. Each value is a relative path, such as `/welcome`, or an address on a [trusted origin](#trusted-origins).
- _Set in config/plugins.ts_ displays the settings made in the code, read-only. The secret is only displayed as set or not set.
- _Migration_ displays the migration from Users & Permissions (see the [migration guide](/cms/plugins/end-users/migrating-from-users-permissions)).

### Code-based configuration

The End Users plugin is configured in the `/config/plugins` file, under the `end-users` key:

<Tabs groupId="js-ts">

<TabItem value="js" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  'end-users': {
    enabled: true,
    config: {
      secret: env('END_USERS_SECRET'),
      trustedOrigins: ['https://www.example.com'],
      session: { expiresIn: '14d', updateAge: '12h', maxSessionLifespan: '30d' },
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
      secret: env('END_USERS_SECRET'),
      trustedOrigins: ['https://www.example.com'],
      session: { expiresIn: '14d', updateAge: '12h', maxSessionLifespan: '30d' },
    },
  },
});
```

</TabItem>

</Tabs>

The following options are available:

| Option | Description | Type | Default value |
| --- | --- | --- | --- |
| `secret` | Secret used to sign sessions and encrypt provider tokens (see [setting the secret](#setting-the-secret)) | String | `env('END_USERS_SECRET')` |
| `appName` | Name displayed by authenticator apps, and in the _Email changed_ email. Defaults to the project name. | String | - |
| `trustedOrigins` | Origins allowed to use the session cookie and to receive redirects (see [trusted origins](#trusted-origins)) | Array of strings | `[]` |
| `cookies.crossSite` | Sets cookies as `SameSite=None; Secure`, for front ends on another site | Boolean | `false` |
| `cookies.domain` | Shares the session cookie with every subdomain of this domain | String | - |
| `session.expiresIn` | How long a session stays open without use: the idle timeout (see [sessions](#sessions)) | Number of seconds or duration | `'14d'` |
| `session.updateAge` | Age after which a request extends the session | Number of seconds or duration | `'1d'` |
| `session.maxSessionLifespan` | The longest a session lasts from its first sign-in, however often it is used or refreshed | Number of seconds or duration | `'30d'` |
| `session.cookieCache` | Lets `/api/auth/get-session` answer from a signed cookie for this duration | Duration or `false` | `false` |
| `rateLimit.enabled` | Enables rate limits on authentication endpoints, in every environment | Boolean | `true` |
| `rateLimit.window` | Duration of the rate limit window, in seconds | Integer | `10` |
| `rateLimit.max` | Requests allowed per window and client address | Integer | `100` |
| `rateLimit.customRules` | Limits per endpoint path, in the <ExternalLink to="https://www.better-auth.com/docs/concepts/rate-limit" text="Better Auth format"/> | Object | - |
| `rateLimit.storage` | Where counters are stored: `'database'` or `'memory'` | String | `'database'` in production, `'memory'` otherwise |
| `providers` | Providers set in the code (see [providers in code](#providers-in-code)) | Array | `[]` |
| `auth` | Better Auth options, written with `defineAuth()` (see [adding Better Auth plugins](#adding-better-auth-plugins)) | Object | - |
| `explain` | Enables [explain mode](#explain-mode) in production | Boolean | `false` |
| `compat` | Users & Permissions compatibility mode (see [compatibility options](#compatibility-options)) | Object | - |
| `migration` | Migration from Users & Permissions (see the [migration guide](/cms/plugins/end-users/migrating-from-users-permissions)) | Object | - |

Durations are a number of seconds, or a number followed by a unit: `s`, `m`, `h`, `d` or `w` (for instance `'30m'` or `'2w'`).

The application refuses to start when an option has an invalid value, with a message that names the option.

#### Sessions {#sessions}

A session stays open `session.expiresIn` after the last time it was extended. A request sent after `session.updateAge` extends it by `session.expiresIn` again. A session also has an absolute lifetime, `session.maxSessionLifespan`, counted from the sign-in it began with. Nothing resets it: using the session extends it only up to that limit, and refreshing it on the compatibility routes carries the first sign-in's time over to the new session. With the default values, a session used at least once every 14 days is signed out 30 days after the user signed in.

The default idle timeout, `session.expiresIn`, is 14 days. Earlier versions of the plugin used 7 days, so after an upgrade a project that does not set the option keeps an unused session open twice as long.

A session ends in the following cases, and every case answers the same 401 error:

- The session expires.
- The user signs out, or signs the session out from another device.
- An administrator signs the user out or bans the user.
- The user changes their password or email address. Other sessions of the user end, and the session that made the change stays signed in.

`session.cookieCache` lets the `/api/auth/get-session` endpoint answer from a signed cookie, without reading the database, for the configured duration. A revoked session or a banned user then still looks signed in to that endpoint until the cache expires. The Content API always reads the database.

#### Trusted origins {#trusted-origins}

A browser application served from another origin than the Strapi server must be listed in `trustedOrigins` to use the session cookie. Otherwise:

- A Content API request that sends the cookie from that origin is refused with a 403 `ORIGIN_NOT_TRUSTED` error.
- A request to `/api/auth` from that origin is processed without the cookie, so the user looks signed out.

Requests without an `Origin` header and requests that send a Bearer token are not affected.

`trustedOrigins` also lists the addresses that redirects and email links may point to. The following values are accepted:

- exact origins, such as `https://www.example.com`,
- a wildcard for subdomains, such as `https://*.example.com`, which logs a warning on start,
- custom schemes for native apps, such as `myapp://`, which allows every address of that scheme, or `myapp://reset`, which allows that path and the paths below it.

Values that trust every origin, such as `*`, or that match a host by its beginning, such as `https://app.example.com/**`, are refused. The `BETTER_AUTH_TRUSTED_ORIGINS` environment variable, a comma-separated list, is also read and checked the same way.

:::caution
Another application installed on the same device can register the same custom scheme and receive the link. For emailed links, prefer an `https` address opened by the app as an Android App Link or an iOS Universal Link.
:::

With `cookies.crossSite: true`, the [CORS middleware](/cms/configurations/middlewares#cors) must list the allowed origins explicitly. A warning is logged when it allows every origin with credentials.

With `cookies.domain` set, every subdomain of that domain receives the session cookie and can set it for the others. Only use it when every subdomain is yours and trusted.

#### Rate limiting {#rate-limiting}

Rate limits apply to the `/api/auth` endpoints in every environment, per client address. The Content API has no rate limit of its own. A request over the limit receives a 429 error with an `X-Retry-After` header, in seconds.

An integration test suite that signs up and signs in several users from the same address quickly reaches the limit. Disable rate limits for the test run with an environment variable:

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  'end-users': {
    config: {
      rateLimit: { enabled: env.bool('END_USERS_RATE_LIMIT', true) },
    },
  },
});
```

#### Running behind a proxy {#running-behind-a-proxy}

Rate limits count requests per client address. Behind a reverse proxy, set `proxy` and `proxy.maxIpsCount` in the [`/config/server` file](/cms/configurations/server):

- Without `proxy`, every request has the address of the proxy, and all clients share the same limits.
- With `proxy: { koa: true }` and no `maxIpsCount`, the address is the first entry of the `X-Forwarded-For` header, which the client writes. Clients can then choose the address the limits see. A warning is logged on start in this case.

Set `maxIpsCount` to the number of proxies in front of Strapi.

#### Adding Better Auth plugins {#adding-better-auth-plugins}

Additional sign-in methods and features are added with <ExternalLink to="https://www.better-auth.com/docs/concepts/plugins" text="Better Auth plugins"/>, passed to the `auth` option with `defineAuth()`:

<Tabs groupId="js-ts">

<TabItem value="js" label="JavaScript">

```js title="/config/plugins.js"
const { defineAuth } = require('@strapi/plugin-end-users/auth');
const { magicLink, emailOTP, haveIBeenPwned } = require('@strapi/plugin-end-users/auth/plugins');
const { passkey } = require('@strapi/plugin-end-users/auth/passkey');

module.exports = () => ({
  'end-users': {
    config: {
      auth: defineAuth({
        plugins: [magicLink(), emailOTP(), passkey(), haveIBeenPwned()],
      }),
    },
  },
});
```

</TabItem>

<TabItem value="ts" label="TypeScript">

```ts title="/config/plugins.ts"
import { defineAuth } from '@strapi/plugin-end-users/auth';
import { magicLink, emailOTP, haveIBeenPwned } from '@strapi/plugin-end-users/auth/plugins';
import { passkey } from '@strapi/plugin-end-users/auth/passkey';

export default () => ({
  'end-users': {
    config: {
      auth: defineAuth({
        plugins: [magicLink(), emailOTP(), passkey(), haveIBeenPwned()],
      }),
    },
  },
});
```

</TabItem>

</Tabs>

Import Better Auth plugins from `@strapi/plugin-end-users/auth/plugins`, not from `better-auth`, so the project uses a single copy of Better Auth. The following plugins are available:

| Plugin | Adds |
| --- | --- |
| `magicLink()` | Sign-in with a link sent by email |
| `emailOTP()` | Sign-in, verification and password reset with a code sent by email |
| `passkey()` | Sign-in with a passkey. Imported from `@strapi/plugin-end-users/auth/passkey`. |
| `phoneNumber()` | Sign-in with a phone number. The project provides the function that sends the code. |
| `haveIBeenPwned()` | Refuses passwords found in known data breaches |
| `anonymous()` | Sign-in without credentials |
| `multiSession()` | Several signed-in accounts on the same device |
| `oneTimeToken()`, `jwt()`, `oneTap()`, `captcha()`, `openAPI()`, `genericOAuth()` | The matching Better Auth features |

Each plugin adds its endpoints under `/api/auth` (see the [REST API](/cms/plugins/end-users/rest-api#optional-sign-in-methods)) and, when it needs them, its own database tables. Restart the server after adding a plugin. Magic links, email codes and passkeys can then be enabled in the [_Sign-in_ settings](#sign-in).

:::caution
`anonymous()` creates a user and a session for anyone who asks, with the default role. Only add it if this is the intended behavior, and limit the default role to what a visitor may do.
:::

`defineAuth()` accepts the plugins and the following email senders, which replace the templates of the plugin:

- `emailVerification.sendVerificationEmail`
- `emailAndPassword.sendResetPassword`
- `user.changeEmail.sendChangeEmailConfirmation`

Other Better Auth options are experimental and not supported: a warning is logged on start when one is set. Options managed by Strapi are refused, such as the database, the secret, the base URL, the trusted origins, the password lengths and `user.additionalFields`. Store custom user fields in the [profile](#user-and-profile-content-types) instead.

#### Providers in code {#providers-in-code}

The `providers` option sets providers in the code instead of the admin panel. Each entry is either the name of a provider package, configured afterwards in the admin panel, or an object that configures a provider entirely:

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  'end-users': {
    config: {
      providers: [
        {
          provider: 'github',
          options: {
            clientId: env('GITHUB_CLIENT_ID'),
            clientSecret: env('GITHUB_CLIENT_SECRET'),
            scopes: ['read:user', 'user:email'],
          },
        },
      ],
    },
  },
});
```

| Key | Description |
| --- | --- |
| `provider` | The id of a built-in provider, such as `github` or `keycloak`, or the name of a provider package |
| `options` | `clientId`, `clientSecret`, `scopes`, `updateUserOnSignIn`, `profileMapping`, and the fields specific to the provider, such as `domain` or `issuer` |
| `enabled` | Whether the provider is enabled. Defaults to `true`. |

A provider package name is resolved as `@strapi/provider-end-users-<name>` first, then as the name itself. Packages create providers with `defineProvider()`, exported by `@strapi/plugin-end-users/providers`.

#### Compatibility options {#compatibility-options}

The `compat` options keep the routes, payloads and tokens of Users & Permissions working after a migration. They are described in the [migration guide](/cms/plugins/end-users/migrating-from-users-permissions#running-in-compatibility-mode).

| Option | Description | Default value |
| --- | --- | --- |
| `compat.usersPermissions` | Enables the Users & Permissions routes and payloads | `false` |
| `compat.legacyJwt.secret` | Secret Users & Permissions signed its tokens with | `env('JWT_SECRET')` |
| `compat.legacyJwt.until` | Date until which Users & Permissions tokens are accepted, such as `'2027-01-31'` (end of that day, UTC). A token also has to pass its own expiry. When it is not set, tokens are accepted for 30 days after the cutover that the migration records when it migrates the data. `null` accepts none. | Not set |
| `compat.legacyJwt.algorithm` | Algorithm of the Users & Permissions tokens: `HS256`, `HS384` or `HS512` | `'HS256'` |
| `compat.refresh.enabled` | Enables refresh tokens on the compatibility routes | `false` |
| `compat.refresh.httpOnly` | Sends the refresh token in a cookie and never in the response body, where the `jwt` is the only token | `false` |
| `compat.refresh.cookie` | `name`, `sameSite`, `path`, `domain`, `maxAge` and `secure` of the refresh token cookie | `name: 'strapi_up_refresh'`, `sameSite: 'lax'`, `path: '/'` |
| `compat.connect.callbacks` | Front-end URL that receives the sign-in for each provider, on a trusted origin | `{}` |

## Usage

### Managing end users

**Path:** <Icon name="feather" /> *Content Manager > User*

End users are created, edited and deleted in the [Content Manager](/cms/features/content-manager). Users get roles through the _Roles_ relation field, and new users get the default role when none is set. Deleting a user also deletes their profile, sessions and linked accounts.

#### User and profile content-types {#user-and-profile-content-types}

The End Users plugin uses 2 content-types for end users:

- The user content-type (`plugin::end-users.user`) holds the account: email address, username, name, image, email verification and roles. It cannot be modified in the Content-Type Builder, and relations to it must be one-way.
- The profile content-type (`plugin::end-users.profile`) holds custom user data. Add fields to it in the [Content-Type Builder](/cms/features/content-type-builder). Every user has exactly one profile, created and deleted with the user.

:::note
A required profile field without a default value makes user creation fail when the field cannot be filled, for instance on sign-up. A warning is logged on start for such fields.
:::

#### Security panel

The edit view of an end user includes a _Security_ panel, with the following actions:

| Section | Actions |
| --- | --- |
| Status | Ban the user, with a reason and a duration, unban, or unlock an account locked by failed sign-ins |
| Sessions | List the sessions and sign out one or all of them |
| Sign-in methods | Unlink a provider or a passkey. The last sign-in method cannot be removed. |
| Two-factor | Reset two-factor authentication. The user can then sign in without a second step until they set it up again. |
| Emails | Send a password reset email or a new verification email |
| Permissions | Display the effective permissions of the user, with the role each one comes from |

Viewing the panel requires the Content Manager _Read_ permission on end users. Every action requires the _Manage the Security panel of end users_ admin permission and the Content Manager _Update_ permission on end users.

### Admin permissions {#admin-permissions}

**Path:** <Icon name="gear-six" /> *Settings > Administration panel > Roles > Plugins > End users*

| Permission | Allows |
| --- | --- |
| Roles: Read, Create, Update, Delete | Managing end-user roles |
| Conditions: Read, Update | Viewing and building conditions |
| Settings: Read, Update | The _Sign-in_ and _Advanced_ pages, and the migration |
| Providers: Read, Update | Viewing providers and updating their client id, secret and status |
| Manage custom providers and account linking | Adding and editing custom OpenID Connect providers, changing _Trust for account linking_, and setting the fields a provider address is built from, such as a domain, a tenant or an issuer |
| Manage the Security panel of end users | The actions of the Security panel, and writing the security fields of a user in the Content Manager: `email`, `emailVerified`, `twoFactorEnabled`, `banned`, `banReason`, `banExpires`, `lockedUntil` and `failedSignIns` |

:::caution
_Manage custom providers and account linking_ and _Manage the Security panel of end users_ give control over the accounts of end users. Only grant them to administrators you trust with any end-user account. Super Admins have them by default.

A provider pointed at an identity provider controlled by the administrator, or trusted for account linking, lets an account at that provider attach to an existing user with the same email address. The discovery URL of a custom OpenID Connect provider is fetched by the server, from your network.
:::

When an administrator changes the email address of a user, the user is signed out everywhere.

### API usage

End users authenticate through the endpoints under `/api/auth`, then use the Content API with their session. See the [REST API](/cms/plugins/end-users/rest-api) and [GraphQL API](/cms/plugins/end-users/graphql-api) pages for every endpoint.

A client authenticates its requests in one of the following ways:

- A browser application sends the session cookie. When it is served from another origin than Strapi, it must be a [trusted origin](#trusted-origins).
- A native application or a server sends the session token as `Authorization: Bearer <token>`. The token is the value of the `set-auth-token` response header of the sign-in. The `token` field of the JSON response is refused.

#### Email address changes {#email-address-changes}

Changing an email address with `/api/auth/change-email` takes 2 confirmations: the current address approves the change, then the new address proves it belongs to the user. Other sessions of the user end when the change completes, and the link that confirms it signs nobody in.

A user whose current address was never verified is refused, and verifies it first. A user with two-factor authentication needs a session that passed the second factor. The _Let unverified users change their email_ setting lets unverified users through: only the new address then confirms the change.

#### Two-factor authentication

A role with _Require two-factor authentication_ refuses its users until they set up a second factor and sign in with it. The following count as a second factor:

- a code from an authenticator app,
- a code sent by email,
- a backup code,
- a trusted device,
- a passkey used with user verification, such as a PIN or a fingerprint.

A session created by a provider, or by a passkey that did not verify the user, does not prove a second factor, and is refused for such a role.

A user who turned two-factor authentication on is asked for it at every sign-in with a password, a magic link, an emailed code or a texted code, whether or not a role requires it. The link that confirms a change of email address signs nobody in, so it asks for nothing. When it is opened by a browser that already holds the user's own session, that session is left as it is.

Two sign-ins are exempt: signing in with a provider (the identity provider is responsible for the second factor, as with single sign-on in the admin panel) and signing in with a passkey that verified the user, with a PIN or a fingerprint for instance (that passkey is already a second factor). A passkey that only proved possession of the device is asked for the second factor like a magic link.

The answer to a sign-in that needs the second factor is `{ "twoFactorRedirect": true, "twoFactorMethods": [...] }` with a `two_factor` cookie, and no session. When the sign-in was a link that carries a `callbackURL`, the browser follows a redirect instead of reading a body, so the redirect goes to the same `callbackURL` with the `twoFactorRedirect=true` query parameter added. A front end that finds that parameter asks the user for the code, and calls the `/api/auth/two-factor/verify-*` endpoints, which read the `two_factor` cookie the redirect set (it lasts 10 minutes by default). The methods offered are the ones the plugin has turned on, an authenticator app when the user confirmed one and the emailed code.

:::note
For a user without an authenticator app or a passkey, the code sent by email is the second factor, so access to the mailbox is enough to complete it.
:::

### Route policies

The End Users plugin includes 4 [policies](/cms/backend-customization/policies) for the custom routes of a project:

| Policy | Configuration | Refused with |
| --- | --- | --- |
| `plugin::end-users.is-authenticated` | None | `AUTHENTICATION_REQUIRED` |
| `plugin::end-users.has-role` | `{ roles: string[], mode?: 'any' \| 'all' }` | `ROLE_REQUIRED` |
| `plugin::end-users.is-verified` | None | `EMAIL_NOT_VERIFIED` |
| `plugin::end-users.has-two-factor` | None | `TWO_FACTOR_REQUIRED` |

```ts title="/src/api/report/routes/custom-report.ts"
export default {
  routes: [
    {
      method: 'GET',
      path: '/reports/summary',
      handler: 'report.summary',
      config: {
        policies: [
          'plugin::end-users.is-verified',
          { name: 'plugin::end-users.has-role', config: { roles: ['Editors', 'Reviewers'] } },
        ],
      },
    },
  ],
};
```

`has-role` names roles by name or by `documentId`. With `mode: 'any'`, the default, one of the roles is enough. With `mode: 'all'`, every role is needed.

A refusal is a 403 error whose `error.name` is `PolicyError` and whose `error.details.code` is the code of the table. A request that reaches a policy without a signed-in end user, including a request with an API token, is refused with `AUTHENTICATION_REQUIRED`.

The route action must still be granted to the roles that call it, and the route must not set `auth: false`. Strapi checks this permission before any policy runs, so a request without a token on a route the _Public_ role is not granted receives a 403 `ForbiddenError`, not `AUTHENTICATION_REQUIRED`.

:::note
GraphQL does not run route policies. A rule that must apply to both APIs belongs in a [condition](#conditions).
:::

### Custom controllers

The core controllers of a content-type apply the conditions of a role: before an update or a delete, they check that the entry matches the conditions, and on a create or an update, they check the written data. These checks are not part of the [Document Service API](/cms/api/document-service), so a custom controller that calls `strapi.documents()` or a service directly skips them.

A custom controller that writes on behalf of an end user can use `strapi.contentAPI.permissions.write()` instead, which runs the same checks as the core controllers. The method is experimental and may change in a minor release:

```ts title="/src/api/note/controllers/note.ts"
import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::note.note', ({ strapi }) => ({
  async archive(ctx) {
    await this.validateQuery(ctx);
    const { locale, status, ...params } = await this.sanitizeQuery(ctx);

    // Answers 404 when the conditions of the caller do not match the entry
    const entity = await strapi.contentAPI.permissions.write(ctx.state.auth, 'api::note.note', {
      action: 'update',
      documentId: ctx.params.id,
      data: { archived: true },
      locale,
      status,
      params,
    });

    return this.transformResponse(await this.sanitizeOutput(entity, ctx));
  },
}));
```

`write()` accepts the following options:

| Option | Description |
| --- | --- |
| `action` | `'create'`, `'update'` or `'delete'`. A single type is written with `'update'`. |
| `documentId` | The entry to update or delete. Not used for a single type. |
| `data` | The data to write. It is validated and sanitized with the permissions of the caller, so the role needs access to every field it holds. |
| `locale`, `status` | The locale and the status to write, as in the Document Service API |
| `params` | Other Document Service parameters, such as `fields` and `populate`. Validate and sanitize a request's query before passing it. |

`write()` returns the entry as stored. Pass it through `sanitizeOutput` before sending it.

#### Routes that update or delete an entry

For an `update` or `delete` route of a content-type of the project, Strapi also checks the entry before the controller runs, so replacing the `update` or `delete` action of a core controller does not remove the conditions. An entry that does not match answers 404. This check:

- applies to end users whose permission has a condition, and not to API tokens,
- reads the entry from the `id` parameter of the route, which must be its `documentId`, in the `locale` of the query,
- does not cover creates, custom actions such as `archive`, the content of the request, or an entry the controller finds in another way.

To turn it off for a route, for instance because its `id` parameter is a slug, set `entryCheck` to `false` and check the entry in the controller:

```ts title="/src/api/note/routes/note.ts"
import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::note.note', {
  config: {
    update: { entryCheck: false },
  },
});
```

In development, the plugin logs a warning for each route where an end user's write on a conditional permission succeeded without any of these checks.

The signed-in end user is available in `ctx.state.user`, with the `id`, `documentId`, `email`, `username`, `name`, `image`, `emailVerified` and `roles` properties.

### Conditions in code {#conditions-in-code}

Conditions can be added as files in the `src/end-users/conditions` folder:

- A JavaScript or TypeScript file exports a condition definition with `name`, `displayName`, `subjects`, `params` and `query`. A name without `::` is registered as `api::<name>`.
- A JSON file is a condition created with the builder of the [_Conditions_ page](#conditions).

A condition that refers to a content-type or a field that no longer exists denies every entry and logs an error. Other errors stop the start.

For a caller whose roles have conditions, relations in a write must reference entries by `documentId`: a numeric `id` is refused with a 400 error. Such a caller cannot connect or set a polymorphic relation, but can disconnect one.

:::caution
Conditions apply to the entries of content-types. Files have no owner: the Media Library does not record which end user uploaded one. For a signed-in end user, the routes that act on a file that already exists are therefore refused with a 403 error: the lists (`GET /api/upload/files` and `/api/upload/files/page`), reading one file (`GET /api/upload/files/:id`), replacing or updating one by id (`POST /api/upload?id=`) and deleting one, and their GraphQL equivalents. Uploading new files (`POST /api/upload`) is allowed for a role that is granted it. The refusal does not apply to a request sent without credentials, which the _Public_ role governs: granting an upload action to _Public_ is a decision that anyone may use it, and the routes above then answer as the role allows.
:::

### Explain mode {#explain-mode}

Explain mode describes how the permissions of a request were decided, for requests sent by end users:

- The `x-strapi-permissions-explain` response header lists the decisions, cut at 8 KB.
- With the `explain=true` query parameter, the response also includes them in `meta.permissions`.

Explain mode is always enabled in development with `strapi develop`. In production, it is only enabled with the `explain` option, and otherwise written to the debug log. It never applies to API tokens.

### Security considerations

The following behaviors are worth knowing before deploying:

- Sign-up and the username availability check answer differently for an address or a username that already has an account. Enable _Require email verification_ in the [_Sign-in_ settings](#sign-in) to hide which accounts exist.
- After repeated wrong passwords, an account is locked for the lockout duration, whoever sent the attempts. Anyone who knows an address can keep that account locked. The owner gets back in when the lock ends or by resetting the password, and an administrator can unlock the account from the Security panel.
- After an upgrade, users of a role that requires two-factor authentication sign in once more, since sessions opened before the upgrade carry no record of a second factor.
- Provider access and refresh tokens are stored encrypted with the plugin secret. ID tokens are stored as sent by the provider.
- [Data transfers](/cms/features/data-management/transfer), exports and imports copy the tables of the plugin entirely, including sessions, accounts and stored provider secrets. Only transfer between environments you trust with each other's users.

### Testing

Better Auth is only published as ES modules. Jest without an ES module transform cannot load it, and Strapi then reports an `Unknown error` while loading the configuration. Compile `better-auth`, `@better-auth/*` and their ES module dependencies with a transform in Jest (`transformIgnorePatterns` and a transform for `.mjs` files), or use Vitest. See [Testing](/cms/testing) for the general setup.

Disable [rate limiting](#rate-limiting) for test runs that create several users from the same address.
