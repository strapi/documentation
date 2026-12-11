---
title: Admin request headers
description: Add headers to the requests that the admin panel sends to the Strapi server, using the unstable_addRequestHeaders() API, and clear the admin panel's cached data when the context changes.
sidebar_label: Request headers
pagination_prev: cms/plugins-development/admin-fetch-client
pagination_next: cms/plugins-development/media-library-extensions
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
      headers: ['Content-Type', 'Authorization', 'Origin', 'Accept', 'x-my-plugin-context'],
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
      headers: ['Content-Type', 'Authorization', 'Origin', 'Accept', 'x-my-plugin-context'],
    },
  },
  // ...
];
```

</TabItem>
</Tabs>

This option replaces the default list instead of adding to it. Keep the default headers (`Content-Type`, `Authorization`, `Origin`, `Accept`) in the list.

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

## When the context changes

A plugin can change the context that its provider returns, for example when the current browser tab switches to another section of the plugin's data. When that happens, the data the admin panel already cached for the previous context must clear, without a page reload.

Call the function that `unstable_useClearAdminCache()` returns, right after the provider starts returning the new context:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```jsx
import { unstable_useClearAdminCache } from '@strapi/admin/strapi-admin';

const MyComponent = () => {
  const clearAdminCache = unstable_useClearAdminCache();

  const onContextChange = (context) => {
    // Store the new context so the provider picks it up on its next call
    sessionStorage.setItem('my-plugin:context', context);
    clearAdminCache();
  };

  // ...
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx
import { unstable_useClearAdminCache } from '@strapi/admin/strapi-admin';

const MyComponent = () => {
  const clearAdminCache = unstable_useClearAdminCache();

  const onContextChange = (context: string) => {
    // Store the new context so the provider picks it up on its next call
    sessionStorage.setItem('my-plugin:context', context);
    clearAdminCache();
  };

  // ...
};
```

</TabItem>
</Tabs>

:::caution
This API is unstable: it can change in a minor release.
:::

The function returned by `unstable_useClearAdminCache()`:

* Resets the Redux Toolkit Query (RTK Query) `adminApi` cache, so every query starts again. An answer to a request sent before the call is dropped.
* Keeps the last value of `init`, `information`, the current user, and their permissions while these queries refetch, so the admin panel does not show its loading screen and the page stays mounted. A page with its own queries still shows its own loading state and remounts, so it loses unsaved edits: see [Before the switch](#before-the-switch).
* Resets the react-query cache, used by the legacy Media Library, the Users & Permissions plugin, and the Email plugin. Their queries on screen refetch, and the others lose their data.

Limits of `unstable_useClearAdminCache()`:

* The user stays the same. Until the new permissions come back, the admin panel checks the previous ones, but the server still checks every request independently. When the user changes, for example after a logout, use a full reset instead so the admin panel shows its loading screen.
* If a kept query fails to refetch, for example with a 403 response in the new context, it keeps its previous value and surfaces the error. The plugin handles that case.
* The reset also drops the state of mutations in progress, so a save button can become active again before its request ends. Call the function only when no save is pending.
* Data a plugin keeps outside the `adminApi` and react-query caches, in its own state or store, is the plugin's responsibility to clear.
* Calling the function again before a previous call has restored its values is safe: the values kept by the first call are restored, and each query refetches once.

### Before the switch

Pages that reload their own data when they mount, such as the Content Manager edit view or the Settings edit pages, remount after `unstable_useClearAdminCache()` resets the caches. The URL does not change, so no navigation prompt runs, and unsaved edits in these pages are lost.

To warn the user before the new context takes effect, call `unstable_hasUnsavedChanges()`, also imported from `@strapi/admin/strapi-admin`. It returns `true` while a form that registers with the admin panel's `Blocker` has unsaved edits:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```jsx
import {
  unstable_hasUnsavedChanges,
  unstable_useClearAdminCache,
} from '@strapi/admin/strapi-admin';

const MyComponent = () => {
  const clearAdminCache = unstable_useClearAdminCache();

  const onContextChange = (context) => {
    if (unstable_hasUnsavedChanges()) {
      // Show a confirmation dialog, then call this function again if the user confirms
      return;
    }

    sessionStorage.setItem('my-plugin:context', context);
    clearAdminCache();
  };

  // ...
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx
import {
  unstable_hasUnsavedChanges,
  unstable_useClearAdminCache,
} from '@strapi/admin/strapi-admin';

const MyComponent = () => {
  const clearAdminCache = unstable_useClearAdminCache();

  const onContextChange = (context: string) => {
    if (unstable_hasUnsavedChanges()) {
      // Show a confirmation dialog, then call this function again if the user confirms
      return;
    }

    sessionStorage.setItem('my-plugin:context', context);
    clearAdminCache();
  };

  // ...
};
```

</TabItem>
</Tabs>

Only the Content Manager edit view and preview, and the Media Library asset details, register with the `Blocker`. The Settings edit pages don't, so their edits are lost without a warning when the user navigates away from them. A plugin form registers its own edits with the `Blocker` of the admin panel's `Form` component.

## Error handling

The request fails with a `RequestHeadersError` and is not sent when a provider:

* throws an error,
* returns something other than a plain object, for example a promise from an `async` function,
* or returns an invalid header name or value, for example a value that is not a string, is not Latin-1, or contains a line break.

The request is not sent because, without the header, the server could run it in the wrong context.

A forbidden header name, such as `Cookie` or `Origin`, does not cause an error: the browser drops the header silently.

`isFetchError()` returns `false` for a `RequestHeadersError`. With RTK Query endpoints, the error is serialized, so check its `name` property (`'RequestHeadersError'`) instead of using `instanceof`.
