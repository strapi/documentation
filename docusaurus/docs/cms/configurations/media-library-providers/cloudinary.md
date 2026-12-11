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

The `@strapi/provider-upload-cloudinary` package lets you store Media Library assets on <ExternalLink to="https://cloudinary.com/" text="Cloudinary" />. This page covers installation and configuration using your Cloudinary cloud name, API key, and API secret, and describes how the provider replaces an asset.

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
* `actionOptions` to define options that are passed directly to the parameters to each method respectively. The official Cloudinary documentation lists available options for <ExternalLink to="https://cloudinary.com/documentation/image_upload_api_reference#upload_optional_parameters" text="upload/uploadStream"/> and <ExternalLink to="https://cloudinary.com/documentation/image_upload_api_reference#destroy_optional_parameters" text="delete"/>. `replace` and `replaceStream` get their own `actionOptions.replace` and `actionOptions.replaceStream` entries (see [Replacing an asset](#replacing-an-asset)). A missing or `null` entry is treated as no options.

<Tabs groupId="js-ts">

<TabItem value="js" label="JavaScript">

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

<TabItem value="ts" label="TypeScript">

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

Replacing a file, for example from the Media Library, either overwrites the Cloudinary asset in place, or uploads a new asset and destroys the old one. Media Library replacements use the options from `actionOptions.replaceStream`. The Cloudinary provider implements both `replace` and `replaceStream`, so `actionOptions.replace` only applies when custom code calls the provider's `replace` method directly.

When the asset's stored `public_id` is the file hash, at the root or in a folder, the provider overwrites the asset in place:

* The asset keeps its `public_id` and folder, so a folder asset stays in its folder.
* The asset keeps its stored delivery `type`. An asset with no stored delivery `type` uses the `type` from the replace options, or `upload` otherwise.
* The asset keeps its stored `resource_type` when the new file is of the same kind: an image replacing an image, a video or audio file replacing a video, or a raw file such as a PDF replacing a raw file.
* The provider sets `overwrite: true` and `invalidate: true` after applying the replace options, so the CDN cache is always invalidated.

If the replace options set `public_id`, `folder` or `type` to a value that conflicts with the in-place overwrite, or set `overwrite` or `invalidate` to `false`, the provider ignores that option. The provider then emits a Node.js warning, once per key.

When the new file is of a different kind than the stored asset, for example a video replacing an image, the provider creates a separate asset under the same `public_id`, then destroys the old asset.

When the asset cannot be overwritten in place, the provider uploads the new file with the replace options, then destroys the old asset.

<MediaLibProviderNotes />
