---
title: Admin panel configuration
sidebar_label: Admin panel
displayed_sidebar: cmsSidebar
toc_max_heading_level: 3
description: Strapi's admin panel offers a single entry point file for its configuration.
tags:
- admin panel
- API token
- authentication
- base configuration
- configuration
- minimal configuration
- password
---

import AdminUrlCookiePath from '/docs/snippets/admin-url-cookie-path.md'

# Admin panel configuration

<Tldr>
Options in `/config/admin` let you tweak admin panel behavior and server settings, including custom URLs, host, and port.
</Tldr>

The `/config/admin` file is used to define the [admin panel](/cms/features/admin-panel) configuration for the Strapi application.

The present page acts as a reference for all the configuration parameters and values that you can find in the `/config/admin` file, grouped by topic. For additional information on how each feature works, please refer to links given in the introduction of each sub-section.

## Admin panel behavior

The admin panel behavior can be configured with the following parameters:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `autoOpen`                        | Enable or disable administration opening on start.                                                                                                                                                 | boolean       | `true`                                                                                                                              |
| `watchIgnoreFiles`                | Add custom files that should not be watched during development.<br/><br/> See more <ExternalLink to="https://github.com/paulmillr/chokidar#path-filtering" text="here" /> (property `ignored`).                                        | array(string) | `[]`                                                                                                                                |
| `serveAdminPanel`                 | If false, the admin panel won't be served, and [`auth.secret`](#session-management) is not required at startup.<br/><br/>Note: the `index.html` will still be served                                            | boolean       | `true`                                                                                                                              |

:::note config/admin vs. src/admin/app configurations
Some UI elements of the admin panel must be configured in the `src/admin/app` file:

**Tutorial videos**  
To disable the information box containing the tutorial videos, set the `config.tutorials` key to `false`.

**Releases notifications**  
To disable notifications about new Strapi releases, set the `config.notifications.releases` key to `false`. This also hides the [upgrade banner](/cms/features/admin-panel#strapi-upgrade-banner) in *Settings > Global settings > Overview*.

```js title="/src/admin/app.js"
const config = {
  // … other customization options go here
  tutorials: false,
  notifications: { releases: false },
};

export default {
  config,
};
```

:::

## Admin panel server

By default, Strapi's admin panel is exposed via `http://localhost:1337/admin`. For security reasons, the host, port, and path can be updated.


The server configuration for the admin panel can be configured with the following parameters:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `url`                             | Path to access the admin panel. If the URL is relative, it will be concatenated with the server URL.<br/><br/>Example: `/dashboard` makes the admin panel accessible at `http://localhost:1337/dashboard`.                                                                                | string        | `/admin`                                                                                                                            |
| `host`                            | Host for the admin panel server. | string        | `localhost`                                                                                                                         |
| `port`                            | Port for the admin panel server. | string        | `8000`                                                                                                                              |

:::note
If you add a path to the `url` option, it won't prefix your application. To do so, use a proxy server like Nginx (see [optional software deployment guides](/cms/deployment#deployment-guides)).
:::

### Update the admin panel's path only

To make the admin panel accessible at another path, for instance at `http://localhost:1337/dashboard`, define or update the `url` property:

```js title="/config/admin.js"
module.exports = ({ env }) => ({
  // … other configuration properties
  url: "/dashboard",
});
```

<AdminUrlCookiePath />

Since by default the back-end server and the admin panel server run on the same host and port, only updating the `config/admin` file should work if you left the `host` and `port` property values untouched in the back-end [server configuration](/cms/configurations/server) file.

### Update the admin panel's host and port

If the admin panel server and the back-end server are not hosted on the same server, you will need to update the host and port of the admin panel. For example, to host the admin panel on `my-host.com:3000`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/admin.js"
module.exports = ({ env }) => ({
  host: "my-host.com",
  port: 3000,
  // Additionally you can define another path instead of the default /admin one 👇
  // url: '/dashboard' 
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/admin.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => ({
  host: "my-host.com",
  port: 3000,
  // Additionally you can define another path instead of the default /admin one 👇
  // url: '/dashboard'
});
```

</TabItem>
</Tabs>

### Trust additional hosts during development

When you run `strapi develop`, the admin panel is served through a Vite development server that Strapi boots in [middleware mode](https://vite.dev/config/server-options#server-middlewaremode) and proxies through the Koa app. By default, Vite validates the `Host` header against a small set of safe values. Requests that do not match are rejected with an "Invalid Host" response, which prevents you from previewing the admin panel when it is reached through a tunnel, reverse proxy, or custom domain. Strapi exposes Vite's [`server.allowedHosts`](https://vite.dev/config/server-options.html#server-allowedhosts) option so that you can extend that allowlist when necessary.

#### How Strapi loads custom Vite configuration

During development Strapi builds a base Vite configuration, then tries to load a user-supplied config from `./src/admin/vite.config.{js,ts,mjs}`. If the file exports a function it is invoked with the base configuration and Strapi uses the returned value. The project templates ship with an example file that simply merges a custom alias into the provided configuration, which is a good starting point for your own overrides.

#### Allow additional hosts

Create `./src/admin/vite.config.ts` (or `.js`) if it does not already exist and extend the dev-server configuration. The following example snippet adds 2 custom domains while keeping the rest of Strapi's defaults untouched:

<Tabs groupId="js-ts">

<TabItem label="JavaScript" value="js">

```js title="src/admin/vite.config.js"
import { mergeConfig } from 'vite';

export default (config) => {
  return mergeConfig(config, {
    server: {
      allowedHosts: ['preview.my-app.test', '.example-proxy.internal'],
    },
  });
};
```

</TabItem>

<TabItem label="TypeScript" value="ts">

```ts title="src/admin/vite.config.ts"
import { mergeConfig, type UserConfig } from 'vite';

export default (config: UserConfig) => {
  return mergeConfig(config, {
    server: {
      allowedHosts: ['preview.my-app.test', '.example-proxy.internal'],
    },
  });
};
```

</TabItem>
</Tabs>

A few tips while configuring `allowedHosts`:

- Pass a string array or `'all'`, matching Vite's accepted shapes.
- Leading dots (`.example.com`) allow any subdomain.
- Combine this option with Strapi's existing `hmr.clientPort` setting when accessing the admin panel through tunnels that rewrite ports.

After saving the file, restart `strapi develop`. Vite will now trust requests whose `Host` header matches the entries you provided, so proxied or tunneled URLs will load without triggering host validation errors.

### Deploy on different servers {#deploy-on-different-servers}

Unless you chose to deploy Strapi's back-end server and admin panel server on different servers, by default:
- The back-end server and the admin panel server both run on the same host and port (`http://localhost:1337/`)
- The admin panel is accessible at the `/admin` path while the back-end server is accessible at the `/api` path

To deploy the admin panel and the back-end on completely different servers, you need to configure both the server (`/config/server`) and admin panel (`/config/admin-panel`) configurations.

The following example setup allows you to serve the admin panel from one domain while the API runs on another:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/server.js"
module.exports = ({ env }) => ({
  host: env("HOST", "0.0.0.0"),
  port: env.int("PORT", 1337),
  url: "http://yourbackend.com",
});
```

```js title="/config/admin.js"
module.exports = ({ env }) => ({
  /**
   * Note: The administration will be accessible from the root of the domain 
   * (ex: http://yourfrontend.com/)
   */ 
  url: "/",
  serveAdminPanel: false, // http://yourbackend.com will not serve any static admin files
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/server.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env("HOST", "0.0.0.0"),
  port: env.int("PORT", 1337),
  url: "http://yourbackend.com",
});
```

```ts title="/config/admin.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => ({
  /**
   * Note: The administration will be accessible from the root of the domain 
   * (ex: http://yourfrontend.com/)
   */ 
  url: "/",
  serveAdminPanel: false, // http://yourbackend.com will not serve any static admin files
});
```

</TabItem>
</Tabs>

With this configuration:
- The admin panel will be accessible at `http://yourfrontend.com` 
- All API requests from the panel will be sent to `http://yourbackend.com`
- The backend server will not serve any static admin files due to `serveAdminPanel: false`

## API tokens

The [API tokens](/cms/features/api-tokens) feature can be configured with the following parameters:

| Parameter                          | Description                                                                                                                                                   | Type   | Default       |
|------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|--------|---------------|
| `apiToken.salt`                    | Salt used to generate API tokens (applies to both `content-api` and `admin` token kinds).                                                                     | string | Random string |
| `apiToken.secrets.encryptionKey`   | Encryption key used to set API token visibility in the admin panel. When set, token keys remain viewable at any time by the token's owner.                    | string | Random string |

:::tip
Admin tokens, the new kind of API token for programmatic access to the Admin pane features, are configured entirely from the admin panel. No additional code-based configuration is required beyond the parameters above (see [Admin tokens](/cms/features/admin-tokens)).
:::

## Audit logs

The [Audit Logs](/cms/features/audit-logs) feature can be configured with the following parameters:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `auditLogs.enabled`               | Enable or disable the Audit Logs feature                                                                                                                         | boolean       | `true`                                                                                                                              |
| `auditLogs.retentionDays`         | How long Audit Logs are kept, in days.<br /><br />_The behavior differs for self-hosted vs. Strapi Cloud customers, see the note under the table._               | integer       | 90                                                                                                                                  |
| `auditLogs.exportMaxRows`         | Maximum number of entries included in a single CSV export <VersionBadge version="5.53+" noTooltip />                                                           | integer       | `1000000`                                                                                                                           |
| `auditLogs.exportPartRows`        | Number of entries fetched per request when exporting Audit Logs to CSV. Values above `100000` are capped at `100000`. <VersionBadge version="5.53+" noTooltip /> | integer       | `50000`                                                                                                                             |

:::note Retention days for self-hosted vs. Strapi Cloud users
For Strapi Cloud customers, the `auditLogs.retentionDays` value stored in the license information is used, unless a _smaller_ `retentionDays` value is defined in the `config/admin.js|ts` configuration file.
:::

:::tip
Exporting audit logs requires the `read` and `export` Audit Logs permissions. Grant these under **Settings > Administration Panel > Roles**, in the Audit Logs section. The `GET /admin/audit-logs/export` endpoint returns a 403 if either permission is missing.
:::

## Authentication

The authentication system, including [SSO configuration](/cms/configurations/guides/configure-sso) and [session management](#session-management), can be configured with the following parameters:

### Basic authentication

To configure basic authentication, use the following parameters:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `auth`                            | Authentication configuration                                                                                                                                                                       | object        | -                                                                                                                                   |
| `auth.secret`                     | Secret used to encode JWT tokens. Required when [`serveAdminPanel`](#admin-panel-behavior) is `true` (the default). API-only deployments running with `serveAdminPanel: false` can omit it.                                                                                                                                                                   | string        | `undefined`                                                                                                                         |
| `auth.domain`                     | Domain used within the cookie for SSO authentication <EnterpriseBadge /> <SsoBadge />)                                                                                                                             | string        | `undefined`                                                                                                                         |
| `auth.providers`                  | List of authentication providers used for SSO                                                                                           | array(object) | -                                                                                                                                   |
| `auth.options`                    | Options object passed to jsonwebtoken.<br /><br />Deprecated: use [`auth.sessions.options`](#session-management) instead.                            | object        | -                                                                                                                                   |
| `auth.options.expiresIn`          | Deprecated. Does not set the access token lifetime (see `auth.sessions.accessTokenLifespan`). Only used as the fallback value of `auth.sessions.maxRefreshTokenLifespan` and `auth.sessions.maxSessionLifespan` when these are not set, in which case Strapi logs a deprecation warning at startup. | string \| number | `30d`                                                                                                                               |
| `auth.events`                     | Record of all the events subscribers registered for the authentication                                                                                                                             | object        | `{}`                                                                                                                                |
| `auth.events.onConnectionSuccess` | Function called when an admin user log in successfully to the administration panel                                                                                                                 | function      | `undefined`                                                                                                                         |
| `auth.events.onConnectionError`   | Function called when an admin user fails to log in to the administration panel                                                                                                                     | function      | `undefined`                                                                                                                         |
| `auth.registrationToken`          | Settings of the invitation links of new administrators (see [RBAC](/cms/features/rbac#creating-a-new-account)) | object | `{}` |
| `auth.registrationToken.expiresIn` | Time-to-live of an invitation link. Accepts a duration in seconds or a shorthand string (e.g., `'48h'`, `'7d'`). An invalid value falls back to the default. | number \| string | `'7d'` |

Additional configuration parameters are available for [session management](#session-management).

### Session management

Admin authentication uses session management by default for enhanced security.

Session management provides enhanced security for authentication in Strapi applications by using short-lived access tokens paired with longer-lived refresh tokens. This approach reduces the risk of token theft and allows for more granular control over user sessions.

:::caution Serving the admin panel over HTTPS
Since <VersionBadge version="v5.24.0" />, Strapi stores admin authentication data in secure, HTTP-only cookies. Browsers only accept and send these cookies over HTTPS connections, so attempting to access the admin panel via plain HTTP prevents the session cookie from being set and results in failed logins. Always expose the admin panel through HTTPS in production (for example, by placing Strapi behind a TLS-terminating proxy or load balancer). Local development continues to work with the default configuration because cookies are not marked as secure in that environment.
:::

Strapi's session management system supports both admin panel authentication and Content API authentication through the [Users & Permissions feature](/cms/features/users-permissions). The system provides:

- Short-lived access tokens (typically 30 minutes) for API requests
- Refresh tokens for obtaining new access tokens
- Device-specific sessions for targeted logout
- Configurable token lifespans for different security requirements

Logging out of the admin panel always logs the browser out. If the server cannot end the session, for instance because of a database error, the admin panel also displays a warning: the session stays valid on the server until it expires or is revoked.

An expired access token does not end the admin session. With Strapi <VersionBadge version="5.54.0+" noTooltip /> a tab left idle past `accessTokenLifespan` stays open, keeps any unsaved work, and the next request renews the token without the user noticing. What ends a session is the refresh window: `idleSessionLifespan` and `maxSessionLifespan` below, or a session revoked from the Sessions page. The admin panel warns about unsaved changes only in those cases, and when the user logs out.

To configure session lifespans and behavior, use the following parameters:

| Parameter                                 | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `auth.sessions`                           | Session management configuration                                                                                                                                                                   | object        | `{}`                                                                                                                                |
| `auth.sessions.accessTokenLifespan`       | Access token lifespan in seconds                                                                                                                                                                   | number        | `1800` (30 minutes)                                                                                                                 |
| `auth.sessions.maxRefreshTokenLifespan`   | Maximum refresh token lifespan in seconds                                                                                                                                                          | number        | `2592000` (30 days, or legacy `expiresIn` value)                                                                                   |
| `auth.sessions.idleRefreshTokenLifespan`  | Idle refresh token timeout in seconds                                                                                                                                                              | number        | `1209600` (14 days)                                                                                                                 |
| `auth.sessions.maxSessionLifespan`        | Maximum session duration in seconds                                                                                                                                                                | number        | `2592000` (30 days, or legacy `expiresIn` value)                                                                                   |
| `auth.sessions.idleSessionLifespan`       | Session idle timeout in seconds                                                                                                                                                                    | number        | `7200` (2 hours)                                                                                                                   |
| `auth.sessions.options`                   | Options passed to jsonwebtoken to sign and verify admin tokens. Merged on top of the deprecated `auth.options`. `expiresIn` is stripped before tokens are signed, so it never sets a token lifetime, but it is still read as the fallback value of `maxRefreshTokenLifespan` and `maxSessionLifespan` when these are not set.  | object        | `{}`                                                                                                                                |
| `auth.sessions.options.algorithm`         | Algorithm used to sign admin tokens (e.g., `HS256`, `RS256`, `ES256`). Symmetric `HS*` algorithms use `auth.secret` as the key.                                                                    | string        | `HS256`                                                                                                                             |
| `auth.sessions.options.privateKey`        | Private key used to sign tokens. Required for asymmetric algorithms (`RS*`, `ES*`, `PS*`): tokens cannot be signed without it, and the resulting error names the legacy `admin.auth.options.privateKey` path.  | string        | -                                                                                                                                   |
| `auth.sessions.options.publicKey`         | Public key used to verify tokens. Required for asymmetric algorithms (`RS*`, `ES*`, `PS*`): tokens cannot be verified without it, and the resulting error names the legacy `admin.auth.options.publicKey` path.  | string        | -                                                                                                                                   |

:::note Notes
Apps scaffolded with `create-strapi-app` have `jwtManagement: 'refresh'` and `sessions.httpOnly: true` set by default for the Users & Permissions feature in the generated `config/plugins.*` file. This enables refresh-token-based authentication with HTTP-only session cookies for Content API users out of the box.
:::

### Cookie configuration

To configure HTTP cookies for admin authentication, use the following parameters:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `auth.cookie`                     | Cookie configuration for admin authentication                                                                                                                                                      | object        | `{}`                                                                                                                                |
| `auth.cookie.name`                | Name of the admin access-token cookie. The value is trimmed and validated against RFC 6265 cookie-name characters. Invalid values fall back to the default.                                        | string        | `'jwtToken'`                                                                                                                        |
| `auth.cookie.domain`              | Cookie domain (inherits from server if not set)                                                                                                                                                   | string        | `undefined`                                                                                                                         |
| `auth.cookie.path`                | Path for admin authentication cookies. When unset, the access-token cookie derives from `admin.url` so the panel reads it; the refresh cookie stays at `/admin` for the auth endpoints. When set, applies to both cookies. Both include any `server.url` subpath. A configured path not covering the admin API is ignored for the refresh cookie with a warning. | string        | `undefined` (auto-derives from `admin.url`)                                                                                                                          |
| `auth.cookie.sameSite`            | <ExternalLink to="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#samesitesamesite-value" text="SameSite cookie attribute"/>                                                                                                                                                                          | string        | `'lax'`                                                                                                                             |
| `auth.cookie.secure`              | Whether the `Secure` attribute is set on the admin authentication cookie. When unset, it is enabled automatically in production over HTTPS; setting it to `false` in production logs a warning.       | boolean       | `undefined`                                                                                                                         |

### Two-factor authentication <FeatureFlagBadge feature="unstableAdminMfa" /> {#two-factor-authentication}

[Two-factor authentication](/cms/features/two-factor-authentication) for administrators can be configured with the following parameters. They only apply when the `unstableAdminMfa` [future flag](/cms/configurations/features) is enabled, and are read when the server starts.

Who must use two-factor authentication, trusted devices, and passkeys are configured from the admin panel, in _Settings > Administration Panel > Security_ (see [Two-factor authentication](/cms/features/two-factor-authentication#admin-panel-configuration)), not from this file.

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `auth.mfa`                        | Two-factor authentication configuration                                                                                                                                                            | object        | `{}`                                                                                                                                |
| `auth.mfa.enabled`                | Turns two-factor authentication off when set to `false`, even with the future flag enabled. Nobody is asked for a code and nobody is locked. Authenticator apps, recovery codes, passkeys, and trusted devices are kept. | boolean       | `true`                                                                                                                              |
| `auth.mfa.issuer`                 | Name displayed for the account in authenticator apps                                                                                                                                              | string        | The `info.name` value of the application, or `'Strapi'`                                                                            |
| `auth.mfa.digits`                 | Number of digits of the codes. Must be `6`, `7`, or `8`: any other value falls back to `6` with a warning.                                                                                         | integer       | `6`                                                                                                                                 |
| `auth.mfa.step`                   | Number of seconds each code is valid for                                                                                                                                                          | integer       | `30`                                                                                                                                |
| `auth.mfa.window.back`            | Number of previous codes still accepted, to tolerate clock differences                                                                                                                            | integer       | `1`                                                                                                                                 |
| `auth.mfa.window.forward`         | Number of next codes already accepted, to tolerate clock differences                                                                                                                              | integer       | `0`                                                                                                                                 |
| `auth.mfa.challengeTtl`           | Number of seconds an administrator has to enter a code after entering their password                                                                                                               | integer       | `300`                                                                                                                               |
| `auth.mfa.maxChallengeAttempts`   | Number of wrong codes allowed for a single login attempt                                                                                                                                          | integer       | `5`                                                                                                                                 |
| `auth.mfa.maxUserAttempts`        | Number of wrong codes allowed for an account within `userAttemptWindow`. Once reached, new attempts are refused until the window ends.                                           | integer       | `10`                                                                                                                                |
| `auth.mfa.userAttemptWindow`      | Number of seconds over which wrong codes are counted for `maxUserAttempts`. The window starts at the first code entered after the previous window ended, and the count restarts when it ends.                                                                                                                        | integer       | `900`                                                                                                                               |
| `auth.mfa.recoveryCodeCount`      | Number of recovery codes generated each time recovery codes are created                                                                                                                           | integer       | `10`                                                                                                                                |
| `auth.mfa.emailTemplate`          | Template of the email sent when two-factor authentication is enabled, disabled, or reset on an account, or when its authenticator app is replaced or removed. An object with `subject`, `text`, and `html` properties. | object        | Default template                                                                                                                    |
| `auth.mfa.webauthn.rpId`          | Domain that passkeys are bound to                                                                                                                                                                 | string        | Hostname of the admin panel URL                                                                                                     |
| `auth.mfa.webauthn.origins`       | Origins allowed to use passkeys. Each origin must use `https`, or be `http://localhost`, and must be the `rpId` domain or one of its subdomains.                                                   | array(string) | Origin of the admin panel URL                                                                                                       |

:::note Notes
- Values that would prevent administrators from logging in, such as a `challengeTtl` of `0`, fall back to the default with a warning. Values that only weaken the protection, such as a wider `window`, are applied with a warning.
- Authenticator app secrets are encrypted with the `secrets.encryptionKey` parameter. Without it, administrators cannot set up two-factor authentication. Changing it makes existing authenticator apps unusable, while recovery codes keep working (see [Two-factor authentication](/cms/features/two-factor-authentication#prerequisites)).
:::

## Content history

The [Content History](/cms/features/content-history) feature can be configured with the following parameter:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `history.retentionDays`           | How long history versions are kept, in days.<br /><br />_The value can only shorten the retention period, see the note under the table._                                                            | integer       | Defined by the license                                                                                                              |
| `history.contentApi.enabled`      | Whether Content History also records writes made through the Content API (REST and GraphQL).                                                                                                      | boolean       | `true`                                                                                                                              |

:::note Retention days for Content History
The `history.retentionDays` value is only taken into account if it is _smaller_ than the value stored in the license information. It cannot be used to keep history versions for longer than the license allows. The license sets the retention period to 14 days on the Growth plan and 30 days on the Enterprise plan, where it can be raised up to a 90-day maximum (see [Content History](/cms/features/content-history#configuration)).
:::

## Feature flags

The feature flags can be configured with the following parameters:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `flags`                           | Settings to turn certain features or elements of the admin on or off                                                                                                                               | object        | {}                                                                                                                                  |
| `flags.nps`                       | Enable/Disable the Net Promoter Score popup                                                                                                                                                        | boolean       | `true`                                                                                                                              |
| `flags.promoteEE`                 | Enable/Disable the promotion of Strapi Enterprise features                                                                                                                                         | boolean       | `true`                                                                                                                              |
| `flags.docLinks`                  | Enable/Disable the documentation links displayed in the admin panel                                                                                                                                | boolean       | `true`                                                                                                                              |

## Forgot password

The forgot password functionality, including [email templating](/cms/features/users-permissions#templating-emails), can be configured with the following parameters:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `forgotPassword`                  | Settings to customize the forgot password email                                                        | object        | {}                                                                                                                                  |
| `forgotPassword.emailTemplate`    | Email template as defined in email plugin                                                                                         | object        | Default template |
| `forgotPassword.from`             | Sender mail address                                                                                                                                                                                | string        | Default value defined in <br />your provider configuration                             |
| `forgotPassword.replyTo`          | Default address or addresses the receiver is asked to reply to                                                                                                                                     | string        | Default value defined in <br />your provider configuration                             |
| `forgotPassword.expiresIn`        | Time-to-live for password-reset tokens. Accepts a duration in seconds or a shorthand string (e.g., `'15m'`, `'1h'`). Tokens issued before this option was configured are treated as expired and rejected. | string \| number | `'1h'`                                                                             |

## Rate limiting

The rate limiting for the admin panel's authentication endpoints can be configured with the following parameters. Additional configuration options come from the <ExternalLink text="koa2-ratelimit" to="https://www.npmjs.com/package/koa2-ratelimit"/> package:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `rateLimit`                       | Settings to customize the rate limiting of the admin panel's authentication endpoints | object        | {}                                                                                                                                  |
| `rateLimit.enabled`               | Enable or disable the rate limiter                                                                                                                                                                 | boolean       | `true`                                                                                                                              |
| `rateLimit.interval`              | Time window for requests to be considered as part of the same rate limiting bucket                                                                                                                 | object        | `{ min: 5 }`                                                                                                                        |
| `rateLimit.max`                   | Maximum number of requests allowed in the time window                                                                                                                                              | integer       | `5`                                                                                                                                 |
| `rateLimit.delayAfter`            | Number of requests allowed before delaying responses                                                                                                                                               | integer       | `1`                                                                                                                                 |
| `rateLimit.timeWait`              | Time to wait before responding to a request (in milliseconds)                                                                                                                                      | integer       | `3000`                                                                                                                              |
| `rateLimit.prefixKey`             | Prefix for the rate limiting key                                                                                                                                                                   | string        | `${userEmail}:${ctx.request.path}:${ctx.request.ip}`                                                                                |
| `rateLimit.whitelist`             | Array of IP addresses to whitelist from rate limiting                                                                                                                                              | array(string) | `[]`                                                                                                                                |
| `rateLimit.store`                 | Rate limiting storage location (Memory, Sequelize, or Redis). For more information see the koa2-ratelimit documentation               | object        | `MemoryStore`                                                                                                                       |

## Strapi AI <NewBadge /> {#strapi-ai}

Strapi AI, adding features to the [Content-Type Builder](/cms/features/content-type-builder#strapi-ai), [Internationalization](/cms/features/internationalization#ai-powered-internationalization) and [Media Library](/cms/features/media-library#ai-powered-metadata-generation), can be enabled or disabled. The setting applies whether Strapi AI runs on Strapi AI Growth, on the <GrowthBadge /> plan, or on [Strapi AI Enterprise](/cms/plugins/strapi-ai-enterprise), on the <EnterpriseBadge /> plan with the <ExternalLink to="https://strapi.io/contact-sales" text="Strapi AI Enterprise add-on" />:

| Parameter    | Description                              | Type     | Default         |
| ------------ | ---------------------------------------- | -------- | --------------- |
| `ai.enabled` | Whether Strapi AI is enabled or not      |  boolean | `true`          |

## Transfer tokens

Transfer tokens for the [Data transfer](/cms/features/data-management/transfer) feature can be configured with the following parameters:

| Parameter                         | Description                                                                                                                                                                                        | Type          | Default                                                                                                                             |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|-------------------------------------------------------------------------------------------------------------------------------------|
| `transfer.token.salt`             | Salt used to generate Transfer tokens.<br/><br/>If no transfer token salt is defined, transfer features will be disabled.               | string        | a random string                                                                                                                       |

## Configuration examples

The `/config/admin` file should at least include a minimal configuration with required parameters for [authentication](#authentication) and [API tokens](#api-tokens). Additional parameters can be included for a full configuration.

:::note
[Environmental configurations](/cms/configurations/environment.md) (i.e. using the `env()` helper) do not need to contain all the values so long as they exist in the default `/config/server`.
:::

<Tabs>
<TabItem value="minimal config" label="Minimal configuration">

The default configuration created with any new project should at least include the following:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/admin.js"
module.exports = ({ env }) => ({
  apiToken: {
    salt: env('API_TOKEN_SALT', 'someRandomLongString'),
  },
  auditLogs: { // only accessible with an Enterprise plan
    enabled: env.bool('AUDIT_LOGS_ENABLED', true),
  },
  auth: {
    secret: env('ADMIN_JWT_SECRET', 'someSecretKey'),
  },
  transfer: { 
    token: { 
      salt: env('TRANSFER_TOKEN_SALT', 'anotherRandomLongString'),
    } 
  },
});

```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/admin.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => ({
  apiToken: {
    salt: env('API_TOKEN_SALT', 'someRandomLongString'),
  },
   auditLogs: { // only accessible with an Enterprise plan
    enabled: env.bool('AUDIT_LOGS_ENABLED', true),
  },
  auth: {
    secret: env('ADMIN_JWT_SECRET', 'someSecretKey'),
  },
  transfer: { 
    token: { 
      salt: env('TRANSFER_TOKEN_SALT', 'anotherRandomLongString'),
    } 
  },
});
```

</TabItem>

</Tabs>
</TabItem>

<TabItem value="full config" label="Full configuration">

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/admin.js"

module.exports = ({ env }) => ({
  apiToken: {
    salt: env('API_TOKEN_SALT', 'someRandomLongString'),
    secrets: {
      encryptionKey: env('ENCRYPTION_KEY'),
    },
  },
  ai: {
    enabled: false, // use this to disable Strapi AI
  },
  auditLogs: { // only accessible with an Enterprise plan
    enabled: env.bool('AUDIT_LOGS_ENABLED', true),
    retentionDays: 120,
  },
  auth: {
    events: {
      onConnectionSuccess(e) {
        console.log(e.user, e.provider);
      },
      onConnectionError(e) {
        console.error(e.error, e.provider);
      },
    },
    secret: env('ADMIN_JWT_SECRET', 'someSecretKey'),
    sessions: {
      accessTokenLifespan: 1800, // 30 minutes
      maxRefreshTokenLifespan: 2592000, // 30 days
      idleRefreshTokenLifespan: 604800, // 7 days
      maxSessionLifespan: 604800, // 7 days
      idleSessionLifespan: 3600, // 1 hour
    },
    cookie: {
      domain: env('ADMIN_COOKIE_DOMAIN'),
      path: '/admin',
      sameSite: 'lax',
    },
  },
  history: { // only accessible with a Growth or Enterprise plan
    retentionDays: 30,
  },
  url: env('PUBLIC_ADMIN_URL', '/dashboard'),
  autoOpen: false,
  watchIgnoreFiles: [
    './my-custom-folder', // Folder
    './scripts/someScript.sh', // File
  ],
  host: 'localhost',
  port: 8003,
  serveAdminPanel: env.bool('SERVE_ADMIN', true),
  forgotPassword: {
    from: 'no-reply@example.com',
    replyTo: 'no-reply@example.com',
  },
  rateLimit: {
    interval: { hour: 1, min: 30 },
    timeWait: 3*1000,
    max: 10,
  },
  transfer: { 
    token: { 
      salt: env('TRANSFER_TOKEN_SALT', 'anotherRandomLongString'),
    } 
  },
});

```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/admin.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => ({
  apiToken: {
    salt: env('API_TOKEN_SALT', 'someRandomLongString'),
    secrets: {
      encryptionKey: env('ENCRYPTION_KEY'),
    },
  },
  ai: {
    enabled: false, // use this to disable Strapi AI
  },
  auditLogs: { // only accessible with an Enterprise plan
    enabled: env.bool('AUDIT_LOGS_ENABLED', true),
    retentionDays: 120,
  },
  auth: {
    events: {
      onConnectionSuccess(e) {
        console.log(e.user, e.provider);
      },
      onConnectionError(e) {
        console.error(e.error, e.provider);
      },
    },
    secret: env('ADMIN_JWT_SECRET', 'someSecretKey'),
    sessions: {
      accessTokenLifespan: 1800, // 30 minutes
      maxRefreshTokenLifespan: 2592000, // 30 days
      idleRefreshTokenLifespan: 604800, // 7 days
      maxSessionLifespan: 604800, // 7 days
      idleSessionLifespan: 3600, // 1 hour
    },
    cookie: {
      domain: env('ADMIN_COOKIE_DOMAIN'),
      path: '/admin',
      sameSite: 'lax',
    },
  },
  history: { // only accessible with a Growth or Enterprise plan
    retentionDays: 30,
  },
  url: env('PUBLIC_ADMIN_URL', '/dashboard'),
  autoOpen: false,
  watchIgnoreFiles: [
    './my-custom-folder', // Folder
    './scripts/someScript.sh', // File
  ],
  host: 'localhost',
  port: 8003,
  serveAdminPanel: env.bool('SERVE_ADMIN', true),
  forgotPassword: {
    from: 'no-reply@example.com',
    replyTo: 'no-reply@example.com',
  },
  rateLimit: {
    interval: { hour: 1, min: 30 },
    timeWait: 3*1000,
    max: 10,
  },
  transfer: { 
    token: { 
      salt: env('TRANSFER_TOKEN_SALT', 'anotherRandomLongString'),
    } 
  },
});
```

</TabItem>

</Tabs>
</TabItem>
</Tabs>
