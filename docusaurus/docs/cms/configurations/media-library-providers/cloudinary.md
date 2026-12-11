---
title: Cloudinary provider
description: Learn how to configure the Cloudinary provider for the Media Library 
displayed_sidebar: cmsSidebar
tags:
- media library
- configurations
- providers
---

import MediaLibProviderNotes from '/docs/snippets/media-library-providers-notes.md' 

# Cloudinary provider

<Tldr>

The `@strapi/provider-upload-cloudinary` package lets you store Media Library assets on <ExternalLink to="https://cloudinary.com/" text="Cloudinary" />. This page covers installation and configuration using your Cloudinary cloud name, API key, and API secret.

</Tldr>

The [Media Library](/cms/features/media-library) feature is powered by a back-end server package called Upload which leverages the use of providers.

Strapi maintains 3 providers for the Media Library. The present page is about the <ExternalLink to="https://cloudinary.com/" text="Cloudinary" /> provider installation and configuration. For other providers, please refer to the list in the [Media Library page](/cms/features/media-library#providers).

## Installation

To install the official Strapi-maintained Cloudinary provider, run the following command in a terminal:

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="Yarn">

```bash
yarn add @strapi/provider-upload-cloudinary
```

</TabItem>

<TabItem value="npm" label="NPM">

```bash
npm install @strapi/provider-upload-cloudinary --save
```

</TabItem>

</Tabs>

## Configuration

Providers configuration is defined in [the `/config/plugins` file](/cms/configurations/plugins). If this file does not exist, create it first. The provider configuration accepts the following entries:

* `provider` to define the provider name (i.e., `cloudinary`)
* `providerOptions` to define options that are passed down during the construction of the provider (see <ExternalLink to="https://cloudinary.com/documentation/cloudinary_sdks#configuration_parameters" text="Cloudinary documentation"/> for the full list of options)
* `actionOptions` to define options that are passed directly to the parameters to each method respectively. The official Cloudinary documentation lists available options for <ExternalLink to="https://cloudinary.com/documentation/image_upload_api_reference#upload_optional_parameters" text="upload/uploadStream"/> and <ExternalLink to="https://cloudinary.com/documentation/image_upload_api_reference#destroy_optional_parameters" text="delete"/>. `replace` and `replaceStream` get their own `actionOptions.replace` and `actionOptions.replaceStream` entries (see [Replacing an asset](#replacing-an-asset)).

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  // ...
  upload: {
    config: {
      provider: 'cloudinary',
      providerOptions: {
        cloud_name: env('CLOUDINARY_NAME'),
        api_key: env('CLOUDINARY_KEY'),
        api_secret: env('CLOUDINARY_SECRET'),
      },
      actionOptions: {
        upload: {},
        uploadStream: {},
        replace: {},
        replaceStream: {},
        delete: {},
      },
    },
  },
  // ...
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  // ...
  upload: {
    config: {
      provider: 'cloudinary',
      providerOptions: {
        cloud_name: env('CLOUDINARY_NAME'),
        api_key: env('CLOUDINARY_KEY'),
        api_secret: env('CLOUDINARY_SECRET'),
      },
      actionOptions: {
        upload: {},
        uploadStream: {},
        replace: {},
        replaceStream: {},
        delete: {},
      },
    },
  },
  // ...
});
```

</TabItem>

</Tabs>

## Replacing an asset {#replacing-an-asset}

When an asset's stored `public_id` is its hash, at the root or in a folder, replacing it (for example from the Media Library, or with `actionOptions.replace`/`actionOptions.replaceStream`) overwrites the asset in place instead of deleting it and uploading a new one:

* The asset keeps its `public_id` and folder, so a folder asset stays in its folder.
* The stored delivery `type` is kept. An asset stored before Strapi recorded the delivery `type` uses the `type` from the replace options, or `upload` otherwise.
* The stored `resource_type` is kept when the new file is of the same kind (an image replacing an image, a video or audio file replacing a video). Replacing a file with one of a different kind, such as a video replacing an image, creates a separate asset under the same `public_id`, and the old asset is destroyed.
* `overwrite: true` and `invalidate: true` are set after the replace options, so the CDN cache is always invalidated.

The provider applies the replace options passed in `actionOptions.replace` or `actionOptions.replaceStream` before these in-place settings. If the options set `public_id`, `folder`, `type`, `overwrite: false`, or `invalidate: false` to a conflicting value, the provider ignores that option and logs a warning once per key.

When the asset cannot be overwritten in place, Cloudinary uploads the new file with the replace options, then destroys the old asset.

<MediaLibProviderNotes />
