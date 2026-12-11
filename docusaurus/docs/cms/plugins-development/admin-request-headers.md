---
title: Admin request headers
description: Add headers to the requests that the admin panel sends to the Strapi server, using the unstable_addRequestHeaders() API.
sidebar_label: Request headers
pagination_prev: cms/plugins-development/admin-fetch-client
pagination_next: cms/plugins-development/server-api
displayed_sidebar: cmsSidebar
tags:
- admin panel
- admin panel customization
- admin panel API
- plugins development
- fetch client
- HTTP requests
---

import Prerequisite from '/docs/snippets/plugins-development-create-plugin-prerequisite-admin-panel.md'

# Admin Panel API: Request headers

<Tldr>

`app.unstable_addRequestHeaders()` registers a provider whose headers are added to the requests the admin panel sends to the Strapi server. The headers go through the fetch client, merge between the defaults and the per-call headers, and must be allowed in the CORS configuration when the admin panel is served from another origin.

</Tldr>

<Prerequisite />

A plugin can add headers to the requests that the admin panel sends to the Strapi server, for example to tell the server which context the current browser tab works in. To do so, the plugin registers a provider: a function that returns the headers to add.

:::caution
This API is unstable: it can change in a minor release.
:::

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
export default {
  register(app) {
    // getCurrentContext() stands for the plugin's own logic
    const removeHeaders = app.unstable_addRequestHeaders(() => ({
      'x-my-plugin-context': getCurrentContext(),
    }));

    // Call removeHeaders() when the plugin no longer needs to add the headers
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';

export default {
  register(app: StrapiApp) {
    // getCurrentContext() stands for the plugin's own logic
    const removeHeaders = app.unstable_addRequestHeaders(() => ({
      'x-my-plugin-context': getCurrentContext(),
    }));

    // Call removeHeaders() when the plugin no longer needs to add the headers
  },
};
```

</TabItem>
</Tabs>

`unstable_addRequestHeaders()` returns a function that removes the provider.

`unstable_addRequestHeaders()`, `unstable_getRequestHeaders()`, and `RequestHeadersError` can also be imported from `@strapi/strapi/admin`. `unstable_getRequestHeaders()` returns the provider headers as a `Headers` object, for requests that don't go through the fetch client (see [Affected requests](#affected-requests)).

## CORS configuration

When the admin panel is served from a different origin than the server (see [Deploy on different servers](/cms/configurations/admin-panel#deploy-on-different-servers)), the browser blocks the requests unless the header names are listed in the `headers` option of the [`strapi::cors` middleware](/cms/configurations/middlewares#cors):

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="config/middlewares.js"
module.exports = [
  // ...
  {
    name: 'strapi::cors',
    config: {
      headers: ['Content-Type', 'Authorization', 'Origin', 'Accept', 'X-Strapi-Reauth', 'x-my-plugin-context'],
    },
  },
  // ...
];
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="config/middlewares.ts"
export default [
  // ...
  {
    name: 'strapi::cors',
    config: {
      headers: ['Content-Type', 'Authorization', 'Origin', 'Accept', 'X-Strapi-Reauth', 'x-my-plugin-context'],
    },
  },
  // ...
];
```

</TabItem>
</Tabs>

This option replaces the default list instead of adding to it. Keep the default headers (`Content-Type`, `Authorization`, `Origin`, `Accept`, `X-Strapi-Reauth`) in the list.

## Affected requests

The headers are added to:

* Every request made through the fetch client: `get()`, `post()`, `put()`, and `del()` of `getFetchClient()` and `useFetchClient()` (see [Fetch client](/cms/plugins-development/admin-fetch-client)). The Redux Toolkit Query (RTK Query) `adminApi` uses the fetch client in its base query, so its endpoints get the headers too.
* Media Library uploads. They don't use the fetch client, so they call `unstable_getRequestHeaders()` directly.

The headers are not added to:

* Login, logout, and other pre-login requests, for example `/admin/login` or `/admin/register`. These requests carry no context, so a failing provider can't block a login or a logout.
* Requests sent with a plain `fetch()` or `XMLHttpRequest`, including the plugin's own requests. To add the headers to such a request, call `unstable_getRequestHeaders()` and pass the returned `Headers` object to the request.

## Header merging

The fetch client starts from the default headers: `Authorization`, plus `Accept` and `Content-Type`, except for a `get()` with a `responseType` other than `json`. It then adds the provider headers, in the order the providers were registered, and finally the `headers` option of the call. A later source replaces an earlier one with the same name, and header names are case-insensitive.

A provider can't replace `Authorization`, `Content-Type`, or `Accept`. A value of `undefined` or `null` skips only that provider's entry for the header. The request then keeps the value from an earlier provider, or has no value for that header if none exists.

The provider is read once per call, before any retry. A retry after a 401 response therefore sends the same values as the first attempt, so a request can't switch context while the token refreshes.

## Error handling

The request fails with a `RequestHeadersError` and is not sent when a provider:

* throws an error,
* returns something other than a plain object, for example a promise from an `async` function,
* or returns an invalid header name or value, for example a value that is not a string, is not Latin-1, or contains a line break.

The request is not sent because, without the header, the server could run it in the wrong context.

A forbidden header name, such as `Cookie` or `Origin`, does not cause an error: the browser drops the header silently.

`isFetchError()` returns `false` for a `RequestHeadersError`. With RTK Query endpoints, the error is serialized, so check its `name` property (`'RequestHeadersError'`) instead of using `instanceof`.
