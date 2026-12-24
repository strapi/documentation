---
title: Server configuration
sidebar_label: Server
description: Strapi offers a single entry point file for its server configuration.
displayed_sidebar: cmsSidebar
tags:
  - app keys
  - base configuration
  - configuration
  - cron job
  - host
  - openapi
  - port
---

# Server configuration

<Tldr>
`/config/server` manages host, port, URL, proxy, cron, and more; changes require rebuilding the admin panel.
</Tldr>

The `/config/server.js` file is used to define the server configuration for a Strapi application.

:::caution
Changes to the `server.js` file require rebuilding the admin panel. After saving the modified file run either `yarn build` or `npm run build` in the terminal to implement the changes.
:::

## Available options

The `/config/server.js` file can include the following parameters:

<!-- TODO: add admin jwt config option -->
<!-- TODO: sort options alphabetically in the table below  -->

| Parameter                           | Description                                                                                                                                                                                                                                                                                                                                                                 | Type                                                                                              | Default             |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------- |
| `host`<br/><br/>❗️ _Mandatory_     | Host name                                                                                                                                                                                                                                                                                                                                                                   | string                                                                                            | `localhost`         |
| `port`<br/><br/>❗️ _Mandatory_     | Port on which the server should be running.                                                                                                                                                                                                                                                                                                                                 | integer                                                                                           | `1337`              |
| `app.keys`<br/><br/>❗️ _Mandatory_ | Declare session keys (based on <ExternalLink to="https://github.com/koajs/session/blob/master/Readme.md" text="Koa session"/>), which is used by the `session` middleware for the Users & Permissions plugin and the Documentation plugin.                                                                                                                                                           | array of strings                                                                                  | `undefined`         |
| `socket`                            | Listens on a socket. Host and port are cosmetic when this option is provided and likewise use `url` to generate proper urls when using this option. This option is useful for running a server without exposing a port and using proxy servers on the same machine (e.g <ExternalLink to="https://github.com/heroku/heroku-buildpack-nginx#requirements-proxy-mode" text="Heroku nginx buildpack"/>) | string \| integer                                                                                 | `/tmp/nginx.socket` |
| `emitErrors`                        | (**Removed in Strapi 5**)<br/>Formerly enabled errors to be emitted to `koa` so you could attach custom logic or use error reporting services. The option is no longer read and has no effect, so you can safely delete it from `/config/server`. See [Error handling](/cms/error-handling) for the supported approach. | boolean                                                                                           |                     |
| `url`                               | Public url of the server. Required for many different features (ex: reset password, third login providers etc.), and the address absolute URLs are built from when Strapi runs behind a proxy such as Apache or Nginx, example: `https://mywebsite.com/api`. Trusting the headers that proxy adds is a separate setting, `proxy.koa`. The url can be relative, if so, it is used with `http://${host}:${port}` as the base url. An absolute url is however recommended.                                | string                                                                                            | `''`                |
| `proxy`                             | Proxy configuration                                                                                                                                                                                                                                                                                                                                                         | object                                                                                            |                     |
| `proxy.global`                      | Defines the proxy agent for all external requests. To be used if the Strapi project is behind a forward proxy.                                                                                                                                                                                                                                                              | string                                                                                            |                     |
| `proxy.fetch`                       | The proxy for all requests made within `strapi.fetch` (used for licenses check, telemetry and webhooks)                                                                                                                                                                                                                                                                     | string \| <ExternalLink to="https://github.com/nodejs/undici/blob/main/types/proxy-agent.d.ts" text="ProxyAgent.Options"/> |                     |
| `proxy.http`                        | The proxy for all (non-fetch) http requests                                                                                                                                                                                                                                                                                                                                 | string                                                                                            |                     |
| `proxy.https`                       | The proxy for all (non-fetch) https requests                                                                                                                                                                                                                                                                                                                                | string                                                                                            |                     |
| `proxy.koa`                         | Set the koa variable `app.proxy`. When `true`, proxy header fields will be trusted.                                                                                                                                                                                                                                                                                         | boolean                                                                                           | `false`             |
| `proxy.ipHeader`                    | <VersionBadge version="5.52.0+" noTooltip /> Proxy IP header name to trust when identifying the client's real IP address. Set when behind a reverse proxy (e.g., Nginx, Apache, load balancer). For security, always pair with `proxy.maxIpsCount` to prevent header spoofing. Example: `'X-Forwarded-For'`, `'CF-Connecting-IP'`.                                                                                        | string                                                                                            | `'X-Forwarded-For'` |
| `proxy.maxIpsCount`                 | <VersionBadge version="5.52.0+" noTooltip /> Maximum number of IP addresses to read from the proxy IP header. Must be set when using a reverse proxy to prevent IP spoofing attacks. Set to `1` for a single proxy, `2` for proxy chains, etc. Setting to `0` (Koa default) means unlimited, which is insecure behind a proxy.                                                                                             | integer                                                                                           | `0`                 |
| `cron`                              | Cron configuration (powered by <ExternalLink to="https://github.com/Hexagon/croner" text="`croner`"/>)                                                                                                                                                                                                                                                                                         | object                                                                                            |                     |
| `cron.enabled`                      | Enable or disable [CRON jobs](/cms/configurations/cron.md) to schedule jobs at specific dates.                                                                                                                                                                                                                                                                         | boolean                                                                                           | `false`             |
| `cron.tasks`                        | Declare [CRON jobs](/cms/configurations/cron.md) to be run at specific dates.                                                                                                                                                                                                                                                                                          | object                                                                                            |                     |
| `dirs`                              | Path configuration of different directories Strapi uses.                                                                                                                                                                                                                                                                                                                    | object                                                                                            |                     |
| `dirs.public`                       | Customize the path of the public folder.                                                                                                                                                                                                                                                                                                                                    | string                                                                                            | `./public`          |
| `http`                              | Configuration of the http server used by Strapi                                                                                                                                                                                                                                                                                                                             | object                                                                                            |                     |
| `http.serverOptions`                | Options passed to http `createServer`                                                                                                                                                                                                                                                                                                                                       | <ExternalLink to="https://nodejs.org/api/http.html#httpcreateserveroptions-requestlistener" text="http.serverOptions"/>    | {}                  |
| `transfer.remote.enabled`           | Toggle the ability to use the [transfer feature](/cms/features/data-management/transfer)                                                                                                                                                                                                                                                                | boolean                                                                                           | `true`              |
| `transfer.remote.assetIdleTimeoutMs` | Timeout in milliseconds without incoming data before an asset stream is considered stalled when using `strapi transfer --from` to pull from a remote instance. Increase this value when transferring large files or when working on slow connections. | integer | `300000` (5 minutes)                                             |
| `logger.startup.enabled`            | Toggle the startup message in the terminal                                                                                                                                                                                                                                                                                                                              | boolean                                                                                           | `true`              |
| `logger.updates.enabled`            | Toggle the notification message about updating strapi in the terminal                                                                                                                                                                                                                                                                                                       | boolean                                                                                           | `true`              |
| `openapi`                            | [OpenAPI](/cms/api/openapi) endpoint configuration. Both endpoints use `access: 'disabled'` by default and are not registered.                                                                                                                                                                                                                                                                                 | object                                                                                            |                     |
| `openapi['content-api'].access`      | Access mode: `disabled` (not registered) or `public` (no authentication).                                                                                                                                                                                                                                                                                                                                    | string                                                                                            | `disabled`          |
| `openapi['content-api'].route.path`  | Subpath for the Content API endpoint, resolved under the [REST API prefix](/cms/configurations/api).                                                                                                                                                                                                                                                                        | string                                                                                            | `/openapi.json`     |
| `openapi['content-api'].cache.enabled` | Enable file-based caching of the generated specification.                                                                                                                                                                                                                                                                                                                  | boolean                                                                                           | `true`              |
| `openapi['content-api'].cache.maxAgeMs` | Cache validity in milliseconds.                                                                                                                                                                                                                                                                                                                                           | integer                                                                                           | `60000`             |
| `openapi['content-api'].cache.filePath` | File path for the cached specification. Relative paths resolve from the application root.                                                                                                                                                                                                                                                                                  | string                                                                                            | `.strapi/openapi/content-api.json` |
| `openapi.admin.access`             | Access mode: `disabled` (not registered) or `authenticated` (requires admin session).                                                                                                                                                                                                                                                                                                                                      | string                                                                                            | `disabled`             |
| `openapi.admin.route.path`          | Subpath for the Admin endpoint, resolved under the [admin path](/cms/configurations/admin-panel).                                                                                                                                                                                                                                                                           | string                                                                                            | `/openapi.json`     |
| `openapi.admin.cache.enabled`       | Enable file-based caching of the generated specification.                                                                                                                                                                                                                                                                                                                   | boolean                                                                                           | `true`              |
| `openapi.admin.cache.maxAgeMs`      | Cache validity in milliseconds.                                                                                                                                                                                                                                                                                                                                             | integer                                                                                           | `60000`             |
| `openapi.admin.cache.filePath`      | File path for the cached specification. Relative paths resolve from the application root.                                                                                                                                                                                                                                                                                   | string                                                                                            | `.strapi/openapi/admin.json` |
| `webhooks.defaultHeaders`           | Default headers sent with every webhook request. Headers set on an individual webhook take precedence. See [Webhooks](/cms/backend-customization/webhooks). | object                                                                                            | `{}`                |
| `webhooks.deduplicateReleaseWebhooks` | Skip individual `entry.publish` and `entry.unpublish` webhook requests during a release publish when the webhook is also subscribed to `releases.publish`, reducing duplicate notifications for webhooks that handle both events. | boolean                                                                                           | `false`             |
| `webhooks.destinationChecks`        | <VersionBadge version="5.62.0+" noTooltip /><br/>Which addresses webhooks can be sent to. Local and private addresses are blocked by default in production. See [Webhook destinations](/cms/backend-customization/webhooks#webhook-destinations). | object | `{}` |
| `webhooks.destinationChecks.blockLoopback` | Reject webhook URLs that resolve to a loopback or unspecified address, or to one of the server's own addresses. | boolean | `true` if `NODE_ENV` is `production`, `false` otherwise |
| `webhooks.destinationChecks.blockPrivateNetworks` | Reject webhook URLs that resolve to a private or other non-public network address. | boolean | `true` if `NODE_ENV` is `production`, `false` otherwise |
| `webhooks.destinationChecks.blockLinkLocal` | Reject webhook URLs that resolve to a link-local address or to one of the cloud metadata addresses listed in [Webhook destinations](/cms/backend-customization/webhooks#blocked-addresses). | boolean | `true` if `NODE_ENV` is `production`, `false` otherwise |
| `webhooks.destinationChecks.checkOnSend` | Also apply the enabled `block*` options when a webhook is sent, to the address Strapi connects to and to every redirect target. | boolean | `false` |
| `webhooks.destinationChecks.redirects` | How redirects are handled when a webhook is sent: `'follow'` or `'none'` (don't follow). | string | `'follow'` |
| `webhooks.populateRelations`        | (**Removed in Strapi 5**)<br/>The option is no longer read and has no effect. If the key is still present in your `/config/server` file, you can safely delete it. See [The `webhooks.populateRelations` server configuration is removed](/cms/migration/v4-to-v5/breaking-changes/remove-webhook-populate-relations). | boolean                                                                                           |                     |

:::note
There is no Strapi-specific keep alive configuration option, because Strapi uses Node's default one for incoming HTTP requests, keeping connections alive by default. 

For outgoing HTTP calls, you can pass a keep-alive agent to your HTTP client.
Example with [`agentkeepalive`](https://github.com/node-modules/agentkeepalive) and Axios:

```js
const { HttpsAgent } = require('agentkeepalive');
const axios = require('axios');

const agent = new HttpsAgent();
axios.get('https://example.com', { httpsAgent: agent });
```
:::

:::tip
Strapi exposes a dedicated health check route for uptime probes. Any request to `/_health` returns an empty response with a `204` status and a `strapi: You are so French!` response header, which is suitable for load balancers or monitoring tools that only need a simple liveness indicator.
:::

## Configurations

The `/config/server.js` minimal configuration requires the `host` and `port` parameters for development. Additional parameters can be included for a full configuration.

:::note
[Environmental configurations](/cms/configurations/environment.md) (i.e. using the `env()` helper) do not need to contain all the values so long as they exist in the default `./config/server.js`.
:::

The default configuration created with any new project should at least include the following:
<Tabs>
<TabItem value="minimal configuration" label="Minimal configuration">

<Tabs groupId="js-ts">
<TabItem value="javascript" label="JavaScript">

```js title="./config/server.js"
module.exports = ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="./config/server.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
});
```

</TabItem>
</Tabs>

</TabItem>

 <TabItem value="Full configuration" label="Full configuration">

The following is an example of a full configuration file. Not all of these keys are required (see [available options](#available-options)).

<Tabs groupId="js-ts">
<TabItem value="javascript" label="JavaScript">

```js title="./config/server.js"
module.exports = ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
  socket: '/tmp/nginx.socket', // only use if absolutely required
  url: env('PUBLIC_URL', 'https://api.example.com'),
  proxy: {
    koa: env.bool('IS_PROXIED', true),
    ipHeader: env('PROXY_IP_HEADER', 'X-Forwarded-For'),
    maxIpsCount: env.int('MAX_IPS_COUNT', 1),
  },
  cron: {
    enabled: env.bool('CRON_ENABLED', false),
  },
  transfer: {
    remote: {
      enabled: false,
    },
  },
  logger: {
    updates: {
      enabled: false,
    },
    startup: {
      enabled: false,
    },
  },
  // highlight-start
  openapi: {
    'content-api': {
      access: 'public',
    },
  },
  // highlight-end
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="./config/server.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
  socket: '/tmp/nginx.socket', // only use if absolutely required
  url: env('PUBLIC_URL', 'https://api.example.com'),
  proxy: {
    koa: env.bool('IS_PROXIED', true),
    ipHeader: env('PROXY_IP_HEADER', 'X-Forwarded-For'),
    maxIpsCount: env.int('MAX_IPS_COUNT', 1),
  },
  cron: {
    enabled: env.bool('CRON_ENABLED', false),
  },
  transfer: {
    remote: {
      enabled: false,
    },
  },
  logger: {
    updates: {
      enabled: false,
    },
    startup: {
      enabled: false,
    },
  },
  // highlight-start
  openapi: {
    'content-api': {
      access: 'public',
    },
  },
  // highlight-end
});
```

</TabItem>
</Tabs>

</TabItem>
</Tabs>
