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

`app.unstable_addRequestHeaders()` registers a provider whose headers are added to the requests the admin panel sends to the Strapi server. The headers go through the fetch client, merge between the defaults and the per-call headers, and must be allowed in the CORS configuration when the admin panel is served from another origin. When the context changes, the function returned by `unstable_useClearAdminCache()` clears the admin panel's cached data without a page reload, and `unstable_hasUnsavedChanges()` tells whether a form has unsaved edits.

</Tldr>

<Prerequisite />

A plugin can add headers to the requests that the admin panel sends to the Strapi server, for example to tell the server which context the current browser tab works in. To do so, the plugin registers a provider: a function that returns the headers to add. When the context changes, the plugin can also [clear the admin panel's cached data](#clear-cached-data-when-the-context-changes).

:::caution
The APIs on this page are unstable: they can change in a minor release.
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

## Affected requests <UnstableBadge /> {#affected-requests}

The headers are added to:

* Every request made through the fetch client: `get()`, `post()`, `put()`, and `del()` of `getFetchClient()` and `useFetchClient()` (see [Fetch client](/cms/plugins-development/admin-fetch-client)). The Redux Toolkit Query (RTK Query) `adminApi` uses the fetch client in its base query, so its endpoints get the headers too.
* Media Library uploads. They don't use the fetch client, so they call `unstable_getRequestHeaders()` directly.

The headers are not added to:

* Login, logout, and other pre-login requests, for example `/admin/login` or `/admin/register`. These requests carry no context, so a failing provider can't block a login or a logout.
* Requests sent with a plain `fetch()` or `XMLHttpRequest`, including the plugin's own requests. To add the headers to such a request, call `unstable_getRequestHeaders()` and pass the returned `Headers` object to the request.

## Header merging <UnstableBadge /> {#header-merging}

The fetch client starts from the default headers: `Authorization`, plus `Accept` and `Content-Type`, except for a `get()` with a `responseType` other than `json`. It then adds the provider headers, in the order the providers were registered, and finally the `headers` option of the call. A later source replaces an earlier one with the same name, and header names are case-insensitive.

A provider can't replace `Authorization`, `Content-Type`, or `Accept`. A value of `undefined` or `null` skips only that provider's entry for the header. The request then keeps the value from an earlier provider, or has no value for that header if none exists.

The provider is read once per call, before any retry. A retry after a 401 response therefore sends the same values as the first attempt, so a request can't switch context while the token refreshes.

## Error handling <UnstableBadge /> {#error-handling}

The request fails with a `RequestHeadersError` and is not sent when a provider:

* throws an error,
* returns something other than a plain object, for example a promise from an `async` function,
* or returns an invalid header name or value, for example a value that is not a string, is not Latin-1, or contains a line break.

The request is not sent because, without the header, the server could run it in the wrong context.

A forbidden header name, such as `Cookie` or `Origin`, does not cause an error: the browser drops the header silently.

`isFetchError()` returns `false` for a `RequestHeadersError`. With RTK Query endpoints, the error is serialized, so check its `name` property (`'RequestHeadersError'`) instead of using `instanceof`.

## Clear cached data when the context changes <UnstableBadge /> {#clear-cached-data-when-the-context-changes}

A plugin can change the context that its provider returns. For example, the current browser tab switches to another section of the plugin's data, from a [main navigation menu](/cms/plugins-development/main-nav-extensions#adding-a-menu). When the context changes, the data the admin panel already cached for the previous context must clear, without a page reload.

Call the function that `unstable_useClearAdminCache()` returns, right after the provider starts returning the new context. The reset discards unsaved edits in some pages, so check for unsaved edits first (see [Warn about unsaved changes](#warn-about-unsaved-changes)).

In the following example, the provider's `getCurrentContext()` reads the context from `sessionStorage.getItem('my-plugin:context')`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```jsx title="my-plugin/admin/src/components/ContextSwitcher.jsx"
import { unstable_useClearAdminCache } from '@strapi/strapi/admin';

const ContextSwitcher = () => {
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

```tsx title="my-plugin/admin/src/components/ContextSwitcher.tsx"
import { unstable_useClearAdminCache } from '@strapi/strapi/admin';

const ContextSwitcher = () => {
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
Import `unstable_useClearAdminCache()` and `unstable_hasUnsavedChanges()` from `@strapi/strapi/admin`, as above. A plugin built with the [Plugin SDK](/cms/plugins-development/plugin-sdk) bundles any package that the plugin does not declare as a dependency. Importing these functions from `@strapi/admin/strapi-admin` puts a second copy of the admin panel code in the plugin, and the functions then act on that copy instead of the admin panel.
:::

### What the reset clears

The function returned by `unstable_useClearAdminCache()`:

* Resets the RTK Query `adminApi` cache, so every query starts again. An answer to a request sent before the call is dropped.
* Keeps the last value of the admin panel initialization data, the project information, the current user, and the user's permissions while these queries refetch. The admin panel does not show its loading screen, and the page stays mounted.
* Resets the react-query cache, used by parts of the Media Library, including the [previous Media Library](/cms/features/media-library#use-legacy-media-library), and by the Users & Permissions and Email features. The react-query queries on screen refetch, and the queries off screen lose their cached data.

A page with its own queries still shows its own loading state and remounts, so the page loses unsaved edits (see [Warn about unsaved changes](#warn-about-unsaved-changes)).

### Limits

The `unstable_useClearAdminCache()` currently comes with the following limits:

* The user stays the same. Until the new permissions come back, the admin panel checks the previous ones, but the server still checks every request independently. When the user changes, for example after a logout, the admin panel resets all cached data itself and shows its loading screen.
* If a kept query fails to refetch, for example with a 403 response in the new context, the query keeps its previous value and returns the error. The plugin must handle that error.
* The reset also drops the state of mutations in progress, so a save button can become active again before its request ends. Call the function only when no save is pending.
* The Content Manager List view keeps its filters, sort, and page size in `localStorage`, and the function does not clear them. A relation filter chosen in the previous context can point to entries that do not exist in the new context.
* Data a plugin keeps outside the `adminApi` and react-query caches, in its own state or store, is the plugin's responsibility to clear.
* Calling the function again before a previous call has restored its values is safe: the values kept by the first call are restored, and each query refetches once.
* A new browser tab opened from a link without an opener starts with an empty `sessionStorage`. A plugin that stores its context in `sessionStorage` needs a fallback, for example the last context chosen in any tab.

### Warn about unsaved changes

Pages that reload their data on mount, such as the Content Manager Edit view or the Settings edit pages, remount after `unstable_useClearAdminCache()` resets the caches. The URL does not change, so no navigation prompt runs, and unsaved edits in these pages are lost.

To warn the user before the new context takes effect, call `unstable_hasUnsavedChanges()`. The function returns `true` while a form that registers with the `Blocker` component of the admin panel has unsaved edits. Only the Content Manager Edit view and Preview, and the asset details panel opened from the Media Library page, register with the `Blocker`. The Settings edit pages don't, so their edits are lost without a warning, also when the user navigates away from them.

In the following example, the confirmation dialog calls `switchContext()` directly, because `unstable_hasUnsavedChanges()` keeps returning `true` until the edits are saved:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```jsx title="my-plugin/admin/src/components/ContextSwitcher.jsx"
import {
  unstable_hasUnsavedChanges,
  unstable_useClearAdminCache,
} from '@strapi/strapi/admin';

const ContextSwitcher = () => {
  const clearAdminCache = unstable_useClearAdminCache();

  const switchContext = (context) => {
    sessionStorage.setItem('my-plugin:context', context);
    clearAdminCache();
  };

  const onContextChange = (context) => {
    if (unstable_hasUnsavedChanges()) {
      // Show a confirmation dialog whose confirm button calls switchContext(context)
      return;
    }

    switchContext(context);
  };

  // ...
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/components/ContextSwitcher.tsx"
import {
  unstable_hasUnsavedChanges,
  unstable_useClearAdminCache,
} from '@strapi/strapi/admin';

const ContextSwitcher = () => {
  const clearAdminCache = unstable_useClearAdminCache();

  const switchContext = (context: string) => {
    sessionStorage.setItem('my-plugin:context', context);
    clearAdminCache();
  };

  const onContextChange = (context: string) => {
    if (unstable_hasUnsavedChanges()) {
      // Show a confirmation dialog whose confirm button calls switchContext(context)
      return;
    }

    switchContext(context);
  };

  // ...
};
```

</TabItem>
</Tabs>

A plugin form registers its own edits with the `Blocker` of the admin panel's `Form` component.
