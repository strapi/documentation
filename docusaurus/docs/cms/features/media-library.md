---
title: Media Library
displayed_sidebar: cmsSidebar
sidebar_position: 1
description: Learn to use the Media Library which allows you to display and manage all assets uploaded in the application.
toc_max_heading_level: 5
tags:
- admin panel
- features
- media library
---

import ScreenshotNumberReference from '/src/components/ScreenshotNumberReference.jsx';
import MediaLibraryProvidersList from '/docs/snippets/media-library-providers-list.md';
import StrapiAiCredits from '/docs/snippets/strapi-ai-credits.md'

# Media Library

<Tldr>
Media Library centralizes all uploaded assets with search, filters, and folder organization. This documentation includes provider options, upload workflows, and explanations on inserting media into content.
</Tldr>

The <Icon name="images" /> Media Library is the Strapi feature that displays all assets uploaded in the Strapi application and allows users to manage them.

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">Free feature</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">Minimum "Access the Media Library" permission in Roles > Plugins - Upload</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Available and activated by default</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

<!-- <Guideflow lightId="ok8v0jeaxp" darkId="ok8v0jeaxp"/> -->

<InteractiveDemo id="media-library" />

## Configuration

Some configuration options for the Media Library are available in the admin panel, and some are handled via your Strapi project's code.

### Admin panel configuration

In the admin panel, some Media Library settings are available via the Global Settings to manage the format, file size, and orientation of uploaded assets. <!-- It is also possible, directly via the Media Library to configure the view. -->

#### Configuring settings

**Path to configure the feature:** <Icon name="gear-six" /> Settings > Global Settings > Media Library.

1. Define your chosen new Media Library settings:

    | Setting name   | Instructions   | Default value |
    | -------------------------- | ----------------------- |---------------|
    | Generate AI captions and alt texts automatically on upload! | Enabling this option will turn on [AI&#8209;powered metadata generation](#ai-powered-metadata-generation) <GrowthBadge /> <AddonBadge name="ai" /> | Enabled |
    Responsive friendly upload | Enabling this option will generate multiple formats (small, medium and large) of the uploaded asset.<br/>Default sizes for each format can be [configured through the code](#responsive-images). | True          |
    | Size optimization          | Enabling this option will reduce the image size and slightly reduce its quality.                     | True          |
    | Auto orientation           | Enabling this option will automatically rotate the image according to EXIF orientation tag.          | False         |

2. Click on the **Save** button.

:::tip
When images in your library lack a caption or an alternative text, the AI metadata setting reports how many, and offers a **Generate metadata** button to generate the missing metadata in the background. Please review the results, AI can make mistakes.
:::

<ThemedImage
  alt="Media Library settings"
  sources={{
    light: '/img/assets/settings/settings_media-library-2.png',
    dark: '/img/assets/settings/settings_media-library-2_DARK.png',
  }}
/>

<!-- #### Configuring the view

**Path to configure the feature:** <Icon name="images" /> Media Library

:::caution
The <Icon name="gear-six" /> button and the view configuration page described below are not available in the <Icon name="images" /> Media Library, which replaces both settings:

- assets load as you scroll instead of being paginated, so there is no page size to define,
- the sort order is chosen from the toolbar and stored in the page URL (see [sorting assets](#sorting-assets)).

A bookmarked link to `/admin/plugins/upload/configuration` displays a blank page rather than an error.

Both settings still apply to the media field of the <Icon name="feather" /> Content Manager. To change them, set the `useLegacyMediaLibrary` property to `true` temporarily.
:::

1. Click on the <Icon name="gear-six" /> button just above the list of folders and assets, on the right side of the interface.
2. Configure the Media Library view, following the instructions below:
    | Setting name              | Instructions                                                              |
    | ------------------------- | ------------------------------------------------------------------------- |
    | Entries per page          | Use the dropdown to define the number of assets displayed by default per page. |
    | Default sort order        | Use the dropdown to define the default order in which assets are displayed. This can be overridden when sorting assets in the Media Library. |

:::note
Both settings are used as the defaults in the Content Manager's media upload modal. These settings are global across the entire Strapi project for all users.
:::

<ThemedImage
  alt="Media Library view settings, with the entries per page and the default sort order"
  sources={{
    light: '/img/assets/media-library/media-library_configure-the-view.png',
    dark: '/img/assets/media-library/media-library_configure-the-view_DARK.png',
  }}
/> -->

### Code-based configuration

The Media Library is powered in the backend server by the Upload package, which can be configured and extended through providers.

#### Restoring the previous Media Library {#use-legacy-media-library}

<VersionBadge version="5.54.0+" noTooltip />

The Media Library described on this page is the default UI since Strapi v5.54.0. To restore the previous interface, set the `useLegacyMediaLibrary` property to `true` in the [`config/features` file](/cms/configurations/features):

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/features.js"
module.exports = ({ env }) => ({
  useLegacyMediaLibrary: env.bool('USE_LEGACY_MEDIA_LIBRARY', false),
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/features.ts"
export default ({ env }) => ({
  useLegacyMediaLibrary: env.bool('USE_LEGACY_MEDIA_LIBRARY', false),
});
```

</TabItem>
</Tabs>

:::tip
From server code, read this configuration setting with `strapi.features.isEnabled('useLegacyMediaLibrary')`.
:::

#### Providers

The Media Library supports providers to add upload support from various third parties.

<MediaLibraryProvidersList />

If you need to install other providers or create your own, please refer to the following guide:

<CustomDocCardsWrapper>
<CustomDocCard icon="plug" title="Media Library Providers" link="/cms/configurations/media-library-providers" description="Learn how you can add additional providers or create your own." />
</CustomDocCardsWrapper>

:::info
Code-based configuration instructions on the present page detail options for the default upload provider. If using another provider, please refer to the available configuration parameters in that provider's documentation.
:::

#### Private storage providers

<!-- source: packages/core/upload/server/src/services/extensions/utils.ts, packages/core/upload/server/src/services/extensions/index.ts, packages/core/upload/server/src/migrations/unsign-richtext-and-blocks-urls.ts -->
When the configured provider is private (for example, an S3 bucket with `ACL: 'private'`), every file URL Strapi returns is a signed URL that expires after `signedUrlExpires`. Media fields are re-signed on every read, but richtext and blocks fields embed the URL directly in their value.

Strapi stores the unsigned URL for richtext and blocks fields in the database, and signs it again each time the entry is read, in the admin panel and through the REST and Document Service APIs. This also applies to richtext and blocks attributes nested in components and dynamic zones. Rows written before this behavior was introduced, which still hold a signed URL, are rewritten automatically the next time the application starts.

:::caution
A file uploaded with a per-file `path` provider option cannot be re-signed from a richtext or blocks field: the URL is recognized as belonging to the provider, but its storage key cannot be rebuilt from the URL alone, and the signed link returns a `403` error. Media fields have the same limitation.
:::

#### Available options

When using the default upload provider, the following specific configuration options can be declared in an `upload.config` object within [the `config/plugins` file](/cms/configurations/plugins). All parameters are optional:

| Parameter                                   | Description                                                                                                         | Type    | Default |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------- | ------- |
| `providerOptions.localServer`        | Options that will be passed to <ExternalLink to="https://github.com/koajs/static" text="koa-static"/> upon which the Upload server is build (see [local server configuration](#local-server)) | Object  | -       |
| `sizeLimit`                                  | Maximum file size in bytes (see [max file size](#max-file-size)) | Integer | `1000000000`<br/><br/>(1 GB in bytes) |
| `breakpoints`             | Allows you to override the breakpoints sizes at which responsive images are generated when the "Responsive friendly upload" option is set to `true` (see [responsive images](#responsive-images)) | Object | `{ large: 1000, medium: 750, small: 500 }` |
| `sharp`             | Configures <ExternalLink to="https://sharp.pixelplumbing.com/" text="sharp"/> image processing options (see [sharp configuration](#sharp-configuration)) | Object | `{ cache: false, concurrency: 1 }` |
| `security`             | Configures validation rules for uploaded files to enhance media security (see [security](#security)) | Object | - |
| `concurrentUploadRequests` | Number of files the admin panel uploads to the server in parallel (see [concurrent file uploads](#concurrent-file-uploads)). Must be an integer >= 1. | Integer | `1` |
| `concurrentUploadSize` | Number of files the server processes in parallel within a single upload request (see [concurrent file uploads](#concurrent-file-uploads)). Must be an integer >= 1. | Integer | `1` |

:::note Notes

* The Upload request timeout is defined in the server options, not in the Upload plugin options, as it's not specific to the Upload plugin, but is applied to the whole Strapi server instance (see [upload request timeout](#upload-request-timeout)).
* If you wish to override the image function to generate custom file names, please refer to the [Plugins extension](/cms/plugins-development/plugins-extension#within-the-extensions-folder) documentation.
:::

#### Example custom configuration

The following is an example of a custom configuration for the Upload plugin when using the default upload provider:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env })=>({
  upload: {
    config: {
      providerOptions: {
        localServer: {
          maxage: 300000
        },
      },
      sizeLimit: 250 * 1024 * 1024, // 256mb in bytes
      breakpoints: {
        xlarge: 1920,
        large: 1000,
        medium: 750,
        small: 500,
        xsmall: 64
      },
      sharp: {
        cache: true,
        concurrency: 4,
      },
      security: {
        allowedTypes: ['image/*', 'application/*'],
        deniedTypes: ['application/x-sh', 'application/x-dosexec']
      },
      concurrentUploadSize: 5,
    },
  },
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default () => ({
  upload: {
    config: {
      providerOptions: {
        localServer: {
          maxage: 300000
        },
      },
      sizeLimit: 250 * 1024 * 1024, // 256mb in bytes
      breakpoints: {
        xlarge: 1920,
        large: 1000,
        medium: 750,
        small: 500,
        xsmall: 64
      },
      sharp: {
        cache: true,
        concurrency: 4,
      },
      security: {
        allowedTypes: ['image/*', 'application/*'],
        deniedTypes: ['application/x-sh', 'application/x-dosexec']
      },
      concurrentUploadSize: 5,
    },
  },
})
```

</TabItem>

</Tabs>

#### Local server

By default Strapi accepts `localServer` configurations for locally uploaded files. These will be passed as the options for <ExternalLink to="https://github.com/koajs/static" text="koa-static"/>.

You can provide them by creating or editing [the `/config/plugins` file](/cms/configurations/plugins). The following example sets the `max-age` header:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env })=>({
  upload: {
    config: {
      providerOptions: {
        localServer: {
          maxage: 300000
        },
      },
    },
  },
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  upload: {
    config: {
      providerOptions: {
        localServer: {
          maxage: 300000
        },
      },
    },
  },
});
```
</TabItem>

</Tabs>

#### Max file size

:::note Strapi Cloud
On Strapi Cloud, upload size limits are enforced at the infrastructure level. They cannot be raised via the `strapi::body` middleware config. See [Upload size limits for Strapi Cloud](/cloud/advanced/upload-size-limits) for per-plan values and the memory-based recommendation for image uploads.
:::

By default, the Strapi middleware in charge of parsing requests rejects uploads larger than about 210 MB (200 MiB, `209715200` bytes). This limit applies to the total size of the files sent in a single request. The `sizeLimit` option of the Upload plugin sets a separate limit, which defaults to 1 GB. To accept larger files, set both limits to the same value, as in the examples below.

:::caution
You may also need to adjust any upstream proxies, load balancers, or firewalls to allow for larger file sizes. For instance, <ExternalLink to="http://nginx.org/en/docs/http/ngx_http_core_module.html#client_max_body_size" text="Nginx"/> has a configuration setting called `client_max_body_size` that must be adjusted, since its default is only 1mb.
:::

The middleware used by the Upload package is [the `body` middleware](/cms/configurations/middlewares#body). You can pass configuration to the middleware directly by setting it in the `/config/middlewares` file:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/middlewares.js"
module.exports = [
  // ...
  {
    name: "strapi::body",
    config: {
      formLimit: "256mb", // modify form body
      jsonLimit: "256mb", // modify JSON body
      textLimit: "256mb", // modify text body
      formidable: {
        maxFileSize: 250 * 1024 * 1024, // multipart data, modify here limit of uploaded file size
      },
    },
  },
  // ...
];
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/middlewares.ts"
export default [
  // ...
  {
    name: "strapi::body",
    config: {
      formLimit: "256mb", // modify form body
      jsonLimit: "256mb", // modify JSON body
      textLimit: "256mb", // modify text body
      formidable: {
        maxFileSize: 250 * 1024 * 1024, // multipart data, modify here limit of uploaded file size
      },
    },
  },
  // ...
];
```

</TabItem>

</Tabs>

In addition to the middleware configuration, you can pass the `sizeLimit`, which is an integer in bytes, in the [/config/plugins file](/cms/configurations/plugins):

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = {
  // ...
  upload: {
    config: {
      sizeLimit: 250 * 1024 * 1024 // 256mb in bytes
    }
  }
};
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default {
  // ...
  upload: {
    config: {
      sizeLimit: 250 * 1024 * 1024 // 256mb in bytes
    }
  }
};
```

</TabItem>

</Tabs>

Files larger than `formidable.maxFileSize` are rejected before the Upload plugin checks `sizeLimit`. A `sizeLimit` value higher than `formidable.maxFileSize` is therefore never reached. Since Strapi <VersionBadge version="5.64.0+" noTooltip />, the server logs a warning at startup in this case, unless both settings use their default values. The warning names both values and the minimum `formidable.maxFileSize` to set.

##### Size limit errors

<VersionBadge version="5.64.0" tooltip="The error codes and admin panel messages described below are available since Strapi 5.64.0." />

A file that exceeds one of the 2 size limits is rejected with a `413` error. The `error.details.code` property of the response tells which limit rejected it:

| Error code | Limit exceeded | Setting to increase |
|-----------|----------------|---------------------|
| `FileTooBig` | Request size limit of the `strapi::body` middleware, checked while parsing the request | `formidable.maxFileSize` in `/config/middlewares` |
| `SizeLimitExceeded` | File size limit of the Upload plugin, checked after parsing | `sizeLimit` in `/config/plugins` |

The `error.details.limit` property gives the value of the exceeded limit, in bytes. The `strapi::body` middleware checks the size first, so a file that exceeds both limits only returns `FileTooBig`.

In the Media Library, the error message shows the limit value and the setting to increase. A `413` error can also come from outside Strapi, for instance from a reverse proxy. In that case, the message says that an external limit is the likely cause. The [previous Media Library](#use-legacy-media-library) shows a generic message instead.

#### Security

The Upload plugin validates files based on their actual MIME type rather than the declared file extension.
Only files matching the defined security rules are uploaded.

The `security` configuration provides 2 options: `allowedTypes` or `deniedTypes`, which let you control which file types can or cannot be uploaded.

Apps scaffolded with `create-strapi-app` include a pre-configured `security` block in the generated `config/plugins.*` file. See the *Security defaults generated by `create-strapi-app`* details block below for the full lists.

<details>
<summary>Security defaults generated by <code>create-strapi-app</code>:</summary>

New projects declare the 2 lists as separate variables and pass them to the `upload` plugin, alongside the other generated plugin configuration:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
const allowedMediaTypes = [
  'image/*',
  'video/*',
  'audio/*',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.*',
  'text/plain',
  'text/csv',
];

const deniedTypes = [
  'image/svg+xml',
  'application/vnd.microsoft.portable-executable',
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-executable',
  'application/x-dosexec',
  'application/x-sh',
  'text/x-shellscript',
  'application/x-mach-binary',
];

module.exports = ({ env }) => ({
  // ...
  upload: {
    config: {
      security: {
        allowedTypes: allowedMediaTypes,
        deniedTypes,
      },
    },
  },
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
import type { Core } from '@strapi/strapi';

const allowedMediaTypes = [
  'image/*',
  'video/*',
  'audio/*',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.*',
  'text/plain',
  'text/csv',
];

const deniedTypes = [
  'image/svg+xml',
  'application/vnd.microsoft.portable-executable',
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-executable',
  'application/x-dosexec',
  'application/x-sh',
  'text/x-shellscript',
  'application/x-mach-binary',
];

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  // ...
  upload: {
    config: {
      security: {
        allowedTypes: allowedMediaTypes,
        deniedTypes,
      },
    },
  },
});

export default config;
```

</TabItem>

</Tabs>

</details>


##### SVG uploads

Since Strapi <VersionBadge version="5.52.2+" noTooltip />, `image/svg+xml` is part of the `deniedTypes` generated by `create-strapi-app`, so SVG uploads are refused even though they match the `image/*` wildcard in `allowedTypes`. An explicit `deniedTypes` entry always takes precedence over a wildcard in `allowedTypes`.

SVG files can embed browser-active content such as scripts and event handlers, which is why they are denied by default. This affects newly generated projects only. Existing projects keep their current configuration unless you add the same entry yourself.

To accept SVG uploads, remove `image/svg+xml` from `deniedTypes` in your `config/plugins.*` file (see [security](#security)). Serve the resulting files from a domain that does not share cookies or local storage with your application, or with a `Content-Disposition: attachment` header, so an uploaded SVG cannot run scripts in the context of your site.

:::note
You can use `allowedTypes` and `deniedTypes` separately or together to fine-tune which files are accepted. Files must match an allowed type and must not match any denied type. If you use a wildcard like `*` in `allowedTypes`, you can narrow down the validation by specifying exceptions in `deniedTypes`.
:::

##### File type detection for ambiguous MIME types

When browsers report generic MIME types for files (such as `application/octet-stream`), Strapi's Media Library performs file-type detection by examining the file's actual content bytes. This ensures accurate file classification and filtering, particularly for formats like `.mov` files on Windows systems, which are often reported with generic MIME types by the browser.

The file type detection is used for:

- Classifying media in the Media Library preview and grid
- Validating media field constraints (e.g., `allowedTypes: ['video/*']`) in the Content Manager

:::note
The server remains the security boundary. While the admin panel performs client-side file type detection for better UX, the backend validates the file's MIME type before storage. This means that even if the browser initially misidentifies a file type, the correct MIME type is detected and stored on the server.
:::

You can provide them by creating or editing [the `/config/plugins` file](/cms/configurations/plugins). The following is an example of how to combine `allowedTypes` and `deniedTypes`:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = {
  // ...
  upload: {
    config: {
      security: {
        allowedTypes: ['image/*', 'application/*'],
        deniedTypes: ['application/x-sh', 'application/x-dosexec']
      },
    }
  }
};
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default {
  // ...
  upload: {
    config: {
      security: {
        allowedTypes: ['image/*', 'application/*'],
        deniedTypes: ['application/x-sh', 'application/x-dosexec']
      },
    }
  }
};
```

</TabItem>

</Tabs>



#### Upload request timeout

By default, the value of `strapi.server.httpServer.requestTimeout` is set to 330 seconds. This includes uploads.

To make it possible for users with slow internet connection to upload large files, it might be required to increase this timeout limit. The recommended way to do it is by setting the `http.serverOptions.requestTimeout` parameter in [the `config/servers` file](/cms/configurations/server).

An alternate method is to set the `requestTimeout` value in [the `bootstrap` function](/cms/configurations/functions#bootstrap) that runs before Strapi gets started. This is useful in cases where it needs to change programmatically, for example to temporarily disable and re-enable it:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/index.js"
module.exports = {

  //...

  bootstrap({ strapi }) {
    // Set the requestTimeout to 1,800,000 milliseconds (30 minutes):
    strapi.server.httpServer.requestTimeout = 30 * 60 * 1000;
  },
};
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/index.ts"
export default {

  //...

  bootstrap({ strapi }) {
    // Set the requestTimeout to 1,800,000 milliseconds (30 minutes):
    strapi.server.httpServer.requestTimeout = 30 * 60 * 1000;
  },
};
```

</TabItem>

</Tabs>

#### Concurrent file uploads {#concurrent-file-uploads}

Bulk uploads are controlled by 2 options that set how many files Strapi handles at the same time:

| Parameter | Description | Type | Default |
| --------- | ----------- | ---- | ------- |
| `concurrentUploadRequests` | Number of files the admin panel uploads to the server in parallel. | Integer | `1` |
| `concurrentUploadSize` | Number of files the server processes in parallel within a single upload request. | Integer | `1` |

Both default to `1`, so files are uploaded and processed one at a time. Raising `concurrentUploadRequests` makes the admin panel send more upload requests at the same time, and raising `concurrentUploadSize` makes the server process more files at once within a single request. Both speed up bulk uploads at the cost of higher load on the server.

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = () => ({
  upload: {
    config: {
      // highlight-start
      concurrentUploadRequests: 4,
      concurrentUploadSize: 2,
      // highlight-end
    },
  },
});
```

</TabItem>
<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default () => ({
  upload: {
    config: {
      // highlight-start
      concurrentUploadRequests: 4,
      concurrentUploadSize: 2,
      // highlight-end
    },
  },
});
```

</TabItem>
</Tabs>

:::warning
Both values must be integers greater than or equal to 1. Any other value, `0` included, prevents Strapi from starting.
:::

:::note
`concurrentUploadRequests` is only read by the Media Library. `concurrentUploadSize` applies to every upload, because the server enforces it.
:::

#### Responsive Images

When the [`Responsive friendly upload` admin panel setting](#admin-panel-configuration) is enabled, the plugin will generate the following responsive image sizes:

| Name    | Largest dimension |
| :------ | :--------- |
| large   | 1000px     |
| medium  | 750px      |
| small   | 500px      |

These sizes can be overridden in `/config/plugins`:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  upload: {
    config: {
      breakpoints: {
        xlarge: 1920,
        large: 1000,
        medium: 750,
        small: 500,
        xsmall: 64
      },
    },
  },
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  upload: {
    config: {
      breakpoints: {
        xlarge: 1920,
        large: 1000,
        medium: 750,
        small: 500,
        xsmall: 64
      },
    },
  },
});
```

</TabItem>

</Tabs>

:::caution
Breakpoint changes will only apply to new images, existing images will not be resized or have new sizes generated.
:::

#### Sharp configuration

The `sharp` option configures the <ExternalLink to="https://sharp.pixelplumbing.com/" text="sharp"/> image processing library used for generating responsive image formats. Adjusting these settings can help reduce memory usage during image processing, which is particularly useful for memory-constrained environments.

| Parameter | Description | Type | Default |
| --------- | ----------- | ---- | ------- |
| `cache` | Enables or disables <ExternalLink to="https://sharp.pixelplumbing.com/api-utility#cache" text="libvips' operation cache"/>. Disabling the cache reduces memory usage. | Boolean | `false` |
| `concurrency` | Sets the number of threads <ExternalLink to="https://sharp.pixelplumbing.com/api-utility#concurrency" text="libvips uses for image processing"/>. Lower values reduce peak memory usage but may slow down processing. | Integer | `1` |
| `limitInputPixels` | Largest image sharp accepts, measured in pixels as width × height × frames for animated images, not a size in bytes. `false` or `0` removes the limit. When reading from the environment, use `env.int()`. | Boolean &#124; Integer | sharp's default, `268402689` (~268 megapixels) |

:::caution
When `limitInputPixels` is set to `false`, sharp's protection against decompression bombs is disabled: small crafted files can decode into gigabytes of pixels. Anyone with upload permission can trigger this. Prefer raising the limit to a specific number over disabling it entirely.
:::

The default values (`cache: false`, `concurrency: 1`) are optimized for low memory usage. For environments with more available memory, you can enable caching and increase concurrency to improve image processing performance:

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  upload: {
    config: {
      sharp: {
        cache: true,
        concurrency: 4,
      },
    },
  },
});
```

</TabItem>

<TabItem value="typescript" label="TypeScript">

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  upload: {
    config: {
      sharp: {
        cache: true,
        concurrency: 4,
      },
    },
  },
});
```

</TabItem>

</Tabs>

## Usage {#usage}

**Path to use the feature:** <Icon name="images" /> Media Library

The Media Library displays all assets uploaded in the application, either via the <Icon name="images" /> Media Library itself or via the <Icon name="feather" /> Content Manager when managing a media field.

Assets uploaded to the Media Library can be inserted into content-types using the [Content Manager](/cms/features/content-manager#media-fields).

:::note
The Media Library hides what your role cannot do instead of displaying a disabled control. With the _Access the Media Library_ permission alone, the library is read-only: there is no **New** button, no selection checkbox and no bulk action, and the fields of the asset details panel cannot be edited. See [Users & Permissions](/cms/features/users-permissions) to grant the _Create_, _Update_, _Download_ and _Copy link_ permissions of the Upload plugin.
:::

### Interface overview

<ThemedImage
  alt="Media Library interface, with its 5 areas numbered"
  sources={{
    light: '/img/assets/media-library/media-library_ui-overview.png',
    dark: '/img/assets/media-library/media-library_ui-overview_DARK.png',
  }}
/>

The Media Library is organized in the following areas:

- The folder tree <ScreenshotNumberReference number="1" /> on the left lists _Home_ and the full folder hierarchy (see [navigating folders](#navigating-folders)).
- The page title <ScreenshotNumberReference number="2" /> names the location you are currently browsing, either _Home_ or a folder name, followed by the number of files it holds directly, displayed as, for instance, 11 items. Subfolders and their content are not counted, and the number does not change when filters are active.
- The **New** button <ScreenshotNumberReference number="3" /> creates a folder or uploads assets (see [adding assets](#adding-assets) and [adding folders](#adding-folders)).
- The toolbar <ScreenshotNumberReference number="4" /> spans the row above the list. Use it to filter, search and sort the list (see [finding assets](#finding-assets)), and to switch between the grid view and the table view (see [switching views](#switching-views)).
- The list <ScreenshotNumberReference number="5" /> displays the folders and assets of the current location. More assets load as you scroll.

Each folder and asset in the list has a checkbox to select it (see [selecting items](#selecting-items)) and a <Icon name="dots-three" classes="ph-bold" /> button (see [using the item actions menu](#item-actions)). The Media Library calls a folder or an asset an _item_, and several controls use that word.

:::tip
A plugin can lock some assets and folders: they show a lock icon, their checkbox is disabled, and hovering the lock shows why. See [Media Library extensions](/cms/plugins-development/media-library-extensions#marking-files-and-folders-as-read-only).
:::

<details>
<summary>What changed from the previous Media Library:</summary>

Strapi v5.54.0 introduces a revamped Media Library. The following table highlights the main changes in the UI:

| In the previous UI | In the new Media Library <VersionBadge version="5.54.0+"/> |
| --- | --- |
| Add new assets and Add new folder buttons | A single New button that does both (see [adding assets](#adding-assets)) |
| Breadcrumbs above the list | A folder tree on the left (see [navigating folders](#navigating-folders)) |
| Folder cards displaying how many items they hold | Folder names only. To know how many assets a folder holds directly, open it and read the page title |
| Pagination, with an _Entries per page_ setting | No pagination: more assets load as you scroll |
| A <Icon name="gear-six" /> button to configure the view | No view configuration |
| A <Icon name="magnifying-glass" classes="ph-bold" /> button opening a search field | A search field always displayed in the toolbar (see [searching assets](#searching-assets)) |
| A _Details_ window that covers the library | A details panel that leaves the list usable (see [managing individual assets](#managing-assets)) |
| A crop mode and a focal point mode, opened separately | A single _Crop & Focus area_ editor (see [cropping images and setting a focus area](#cropping-images)) |

</details>

:::note
The Media Library stores what you are looking at in the page URL: the current folder, the search term, the filters, the sort order, where folders are displayed, and the open asset. Copying the URL and sharing it with another user of the same Strapi project gives them the same list. The grid or table choice is not part of the URL, and a filter set to a relative date is resolved again when the URL is opened.
:::

#### Switching views

The list displays either as a grid of cards or as a table. Click <Icon name="squares-four" classes="ph-bold" /> **Grid view** or <Icon name="list" classes="ph-bold" /> **Table view** in the toolbar to switch. Your choice is remembered in your browser for the next visit.

The table view displays a _Name_, _Creation date_, _Last modified_ and _Size_ column for each item, along with a **Select all** checkbox in the header row. Assets missing a caption or an alternative text are flagged with a warning icon.

<ThemedImage
  alt="Media Library displaying folders and assets as a table"
  sources={{
    light: '/img/assets/media-library/media-library_table-view.png',
    dark: '/img/assets/media-library/media-library_table-view_DARK.png',
  }}
/>

:::note
Column headers in the table view are labels, not sort controls. Use the toolbar's _Sort_ menu to change the order (see [sorting assets](#sorting-assets)).
:::

#### Navigating folders {#navigating-folders}

The folder tree on the left side of the interface lists the whole folder hierarchy. On screens at or above the medium breakpoint, there is no breadcrumb: the tree and the page title tell you where you are.

<ThemedImage
  alt="Media Library displaying the content of a folder, with the folder tree expanded"
  sources={{
    light: '/img/assets/media-library/media-library_folder-navigation.png',
    dark: '/img/assets/media-library/media-library_folder-navigation_DARK.png',
  }}
/>

- Click a folder name, in the tree or in the list, to display its content.
- Click the <Icon name="caret-right" classes="ph-bold" /> button next to a folder name to expand or collapse its subfolders.
- Click <Icon name="house" /> **Home** to go back to the root of the library.

Strapi does not enforce a maximum folder depth. The folder tree expands automatically to reveal the folder you are browsing.

On screens below the medium breakpoint, the folder tree is hidden. While you are browsing a folder, the page title is replaced by a breadcrumb:

- At the first level, the breadcrumb shows <Icon name="house" /> **Home** followed by the folder name.
- Deeper in the hierarchy, a **Show more folders** button appears between **Home** and the folder name. It lists every folder in between, shallowest first, and clicking one navigates there.
- The item count moves to a line below the breadcrumb, so the folder name gets the full width. A long folder name is truncated.

Click <Icon name="house" /> **Home** in the breadcrumb to go back to the root of the library. The breadcrumb is not displayed at the root, while searching, or on screens at or above the medium breakpoint.

#### Using the item actions menu {#item-actions}

The <Icon name="dots-three" classes="ph-bold" /> button of an asset or a folder opens a menu that acts on that item only, whatever else is selected in the list.

<ThemedImage
  alt="Actions menu of an asset, opened from the grid view"
  sources={{
    light: '/img/assets/media-library/media-library_item-actions.png',
    dark: '/img/assets/media-library/media-library_item-actions_DARK.png',
  }}
/>

On an asset, the menu offers:

- <Icon name="arrows-counter-clockwise" classes="ph-bold" /> **Replace media**
- <Icon name="link" classes="ph-bold" /> **Copy link to media**
- <Icon name="download-simple" /> **Download media**
- <Icon name="arrow-right" classes="ph-bold" /> **Move to folder**
- <Icon name="trash" /> **Delete**

On a folder, the menu offers:

- <Icon name="link" classes="ph-bold" /> **Copy link to folder**
- <Icon name="pencil-simple" /> **Rename folder**
- <Icon name="arrow-right" classes="ph-bold" /> **Move to folder**
- <Icon name="trash" /> **Delete folder**

#### Using the right-click menu {#right-click-menu}

Right-clicking the empty parts of the Media Library opens a menu with the same creation actions as the **New** button. They act on the folder you are currently browsing:

- <Icon name="folder" /> **New folder**
- <Icon name="files" /> **File upload**
- <Icon name="link" classes="ph-bold" /> **File upload from URL**

The menu opens anywhere in the scrolling column: the list, the empty space below the last row, the page header band beside the title, and the padding around them. It behaves the same in the grid view and in the table view, and is dismissed with `Escape` or a click elsewhere.

Anything you can interact with keeps your browser's own menu instead, so copying and pasting still works in the search field. This covers the **New** button, search, filters, sorting, the view toggle and the filter badges, as well as asset cards, folder cards, table rows and the column header row of the table view.

:::note
The menu requires the _Create_ permission of the Upload plugin. Without it, right-clicking the library falls through to your browser's menu with nothing offered. See [Users & Permissions](/cms/features/users-permissions).
:::

### Adding assets

Assets are always uploaded to the location you are currently browsing. Navigate to the target folder before uploading, or move the assets afterwards (see [moving assets and folders](#moving-assets)).

In an empty folder, and in a new project, the list is replaced by a _No assets yet_ message with an **Add assets** button that opens the same file browser as **New** > **File upload**.

:::note Supported files
The Media Library itself does not restrict file types. Which files are accepted is decided by the `security.allowedTypes` and `security.deniedTypes` options (see [security](#security)) and by the maximum file size (see [max file size](#max-file-size)). SVG files are denied by default in projects generated with Strapi <VersionBadge version="5.52.2+" noTooltip /> and later (see [SVG uploads](#svg-uploads)).
:::

:::info File previews
Zip, xls, csv, and json files are not previewed. Images, video, and audio files are previewed.
:::

There are 3 ways to add assets: by uploading from your computer, by dragging and dropping into the Media Library UI, or from a URL.

#### Uploading files from your computer with the New button

<ThemedImage
  alt="New button menu, offering to create a folder or upload files"
  sources={{
    light: '/img/assets/media-library/media-library_new-menu.png',
    dark: '/img/assets/media-library/media-library_new-menu_DARK.png',
  }}
/>

1. Click the **New** button in the upper right corner of the Media Library.
2. Click <Icon name="files" /> **File upload**.
3. Select one or several files in your system's file browser and confirm.

The upload starts immediately and its progress is reported in the upload dialog (see [following upload progress](#upload-progress)).

#### Uploading files from your computer by drag and drop

1. Drag one or several files from your computer onto the Media Library.
2. Check the destination folder named in the _Drop here to upload to_ overlay.
3. Release the files.

<ThemedImage
  alt="Media Library highlighted while files are dragged over it, naming the destination folder"
  sources={{
    light: '/img/assets/media-library/media-library_drag-drop-upload.png',
    dark: '/img/assets/media-library/media-library_drag-drop-upload_DARK.png',
  }}
/>

:::caution
Files dropped from your computer always land in the folder you are currently browsing, whatever they are dropped on. Dropping a file on a folder card does not upload it into that folder: navigate into the folder first. Dragging an item that is already in the library onto a folder does move it (see [moving assets and folders](#moving-assets)).
:::

#### Uploading files from a URL

1. Click the **New** button in the upper right corner of the Media Library.
2. Click <Icon name="link" classes="ph-bold" /> **File upload from URL**.
3. In the _URL(s)_ field of the _Import from URL_ dialog, type or paste up to 20 URLs, one per line.
4. Click **Upload**.

Strapi downloads each file server-side and adds it to the current folder. The upload dialog reports byte-level progress as the server fetches each file: the progress bar advances in real time during the fetch phase, then hands off to the upload step and completes. <VersionBadge version="5.53.1+" noTooltip />

:::note
When the remote server does not include a `Content-Length` response header, the total size is unknown. The progress bar stays indeterminate for that file until the fetch completes, then completes normally.
:::

:::caution
URLs must use the `http` or `https` protocol, and must resolve to a publicly reachable address. URLs that resolve to a private or internal address, such as `localhost` or an address on your own network, are rejected to prevent server-side request forgery.
:::

#### Following upload progress {#upload-progress}

Uploads are reported in a dialog that lists every file of the batch with its own status, such as Queued, Uploading... or Uploaded. The dialog is available throughout the admin panel, not only in the Media Library, so you can navigate to another part of Strapi while a batch uploads.

<ThemedImage
  alt="Upload dialog listing the files of a batch with their status"
  sources={{
    light: '/img/assets/media-library/media-library_upload-progress.png',
    dark: '/img/assets/media-library/media-library_upload-progress_DARK.png',
  }}
/>

The dialog can be minimized to a summary line and maximized again. It offers a **Cancel all** button that stops the batch while keeping the files already uploaded, a **Retry** button that restarts the files you cancelled, and a **Close** button once the batch is finished. Dropping more files while a batch is running adds them to that batch.

:::caution
**Retry** is only displayed after a cancellation, and it only restarts cancelled files. A file that failed on its own cannot be retried from the dialog: read the reason on its row, fix the cause, and upload it again.
:::

By default, files are uploaded one at a time. Increase [`concurrentUploadRequests`](#concurrent-file-uploads) to upload several files in parallel.

#### Automatically generating metadata with Strapi AI {#ai-powered-metadata-generation}
<GrowthBadge /> <AddonBadge name="ai" />

[When enabled](/cms/configurations/admin-panel#strapi-ai), [Strapi AI](/cms/ai/for-content-managers#strapi-ai) automatically generates an alternative text and a caption for images uploaded to the Media Library, helping you improve content accessibility and SEO. On the <EnterpriseBadge /> plan, this feature requires [Strapi AI Enterprise](/cms/plugins/strapi-ai-enterprise), a paid add-on, and uses your own AI provider. The upload dialog reports the outcome for each file, such as _Uploaded • Metadata generated_ or _Upload complete • Metadata generation skipped_.

AI metadata generation only works with PNG, JPEG, WebP, HEIC and HEIF images. Every other file, including GIF, SVG and TIFF images, is reported as skipped. The feature is enabled by default, but can be disabled in the [Media Library settings](#configuring-settings) if needed.

Metadata can also be generated for images that already exist in the library, either from the [Media Library settings](#configuring-settings) for every image that lacks one, or with the **Create metadata** bulk action for a specific selection (see [generating metadata in bulk](#bulk-metadata)).

<ThemedImage
  alt="Media Library settings offering to generate metadata for existing images"
  sources={{
    light: '/img/assets/media-library/media-library_ai-metadata-retroactive.png',
    dark: '/img/assets/media-library/media-library_ai-metadata-retroactive_DARK.png',
  }}
/>

:::note AI credits
<StrapiAiCredits />
:::

### Finding assets

The toolbar offers a <Icon name="funnel-simple" classes="ph-bold" /> **Filter** button, a _Search_ field and a **Sort** button, in that order. Filters and sorting always apply to the location you are browsing. Search does too, except at the root of the library, where it covers the whole library.

#### Searching assets

Type in the toolbar's _Search_ field to find assets and folders by name.

At the root of the library, search covers the whole library. Inside a folder, search covers that folder and all its subfolders, and the page title keeps naming the folder you are browsing, followed by its item count. Search returns both folders and assets, and the number of results is displayed next to the search field, for instance 3 results.

While browsing a folder, once you type a search term, a **Search all media** switch is displayed next to the search field. Turn it on to widen the search to the whole library. The switch is off by default and is not displayed at the root of the library or before you start typing.

In the folder tree, the folder you are browsing stays highlighted while the search is limited to it. The highlight is removed when **Search all media** is turned on, since results may no longer come from that folder.

To leave the search, click the <Icon name="x" classes="ph-bold" /> **Clear** button inside the search field, press the `Esc` key while still in the search field, or navigate to a folder in the folder tree. Navigating to another folder also turns off **Search all media**, along with the search term.

When a search returns nothing, the list is replaced by a _No results found_ message with a <Icon name="x" classes="ph-bold" /> **Clear search** button.

:::note
The same folder-scoped search, **Search all media** switch, and result count are used in the Content Manager's media field asset picker (see [media fields](/cms/features/content-manager#media-fields)).
:::

#### Filtering assets

The following filter fields are available to narrow the list:

| Filter field | Values | Conditions |
| --- | --- | --- |
| _Usage status_ <FeatureFlagBadge feature="unstableMediaLibraryAssetUsage" /> | Used, Unused | is, is not |
| _Type_ | Folder, Picture, Audio, Video, Document | is, is not |
| _Creation date_ | A relative preset, from 1 day ago to 1 year ago, or a custom range | <ul><li>For presets: is exactly, within the last, not within the last</li><li>For custom date ranges: is, is not</li></ul> |
| _Last modified_ | A relative preset, from 1 day ago to 1 year ago | is exactly, within the last, not within the last |

To filter the list:

1. Click the <Icon name="funnel-simple" classes="ph-bold" /> **Filter** button in the toolbar.
2. Click a filter field.
3. Click one or several values. The _Type_ list stays open so that you can check several types, and the badge lists them all, for instance _Type is Picture, Video_.
4. (optional) Repeat for another field.

Filters combine, so only the items matching every filter are displayed. Each applied filter is added below the toolbar as a badge. Click the condition or the value segment of a badge to change it, and the <Icon name="x" classes="ph-bold" /> button to remove that filter.

:::note
Filters apply to the location you are browsing, not to the whole library. Use the [search](#searching-assets) to look across all folders.

A _Type_ badge also decides whether folders are displayed: folders are hidden unless Folder is one of its values, and assets are hidden when Folder is its only value.
:::

The _Usage status_ filter is only available when the `unstableMediaLibraryAssetUsage` [future flag](/cms/configurations/features) is enabled. The filter works as follows:

- _Used_ finds the assets held by a media field of at least one entry, including media fields inside components and dynamic zones. _Unused_ finds all the other assets.
- Drafts, published versions and all locales count, including entries you are not allowed to read.
- A _Usage status_ badge hides folders.
- Only one _Usage status_ badge can be applied: picking another value in the menu changes the existing badge.
- The filter is also available in the [asset picker](/cms/features/content-manager#asset-picker) of the Content Manager's media fields.

:::caution
Rich text fields are not checked yet, so an asset used only in a Rich text field counts as unused. Check such assets before deleting them. While a _Usage status_ badge is applied, the Media Library displays the same reminder next to the badge: _Assets placed inside formatted text aren’t detected yet._
:::

When the active filters match nothing, the list is replaced by a _No items matched current filters_ message with a <Icon name="x" classes="ph-bold" /> **Clear filters** button that removes all of them. There is no clear-all control in the toolbar: as long as the filters match something, remove the badges one by one.

#### Sorting assets

Click the **Sort** button in the toolbar to change the order of the list. The button label always names the active rule, for instance _Sort: Most recent updates_.

The _Sort_ section offers 6 mutually exclusive rules: Oldest uploads, Most recent updates (the default), A to Z, Z to A, File size ascending, and File size descending.

In the table view, an additional _Folders_ section decides whether folders are grouped On top, which is the default, or Mixed with files, in which case they follow the active sort rule. The grid view always groups folders on top, so it does not display that section.

:::note
Folders follow the active sort rule when it can apply to them: Oldest uploads orders them by their own creation date, and A to Z and Z to A by name. They stay in alphabetical order for the default Most recent updates rule, and for the 2 file size rules because folders have no size.
:::

### Managing individual assets {#managing-assets}

Click an asset in the list to open its details panel on the right side of the interface. The list stays visible and usable behind the panel.

<ThemedImage
  alt="Details panel of an asset, displaying its preview, its file information and its editable fields"
  sources={{
    light: '/img/assets/media-library/media-library_asset-drawer.png',
    dark: '/img/assets/media-library/media-library_asset-drawer_DARK.png',
  }}
/>

The panel is organized as follows:

- A preview of the asset. Images are displayed, videos and audio files can be played with the browser's own controls, and PDFs are rendered inline. Any other file type displays its icon and _No preview available_. Images also get a <Icon name="crop" classes="ph-bold" /> **Crop** button (see [cropping images and setting a focus area](#cropping-images)).
- A read-only _File info_ section listing the _Creation date_, _Last updated_, _Created by_, _Size_, _Dimensions_ (images only), _Extension_ and _Asset ID_ of the asset.
- The editable _File name_, _Location_, _Caption_ and _Alternative text_ fields. A caption and an alternative text can be set on any file type, not only images, and a warning is displayed next to each of the 2 fields when it is empty.
- A row of icon-only buttons at the bottom: <Icon name="trash" /> **Delete this file**, <Icon name="link" classes="ph-bold" /> **Copy link**, <Icon name="download-simple" /> **Download** and <Icon name="arrows-counter-clockwise" classes="ph-bold" /> **Replace this file**, next to the **Save changes** button.

#### Editing an asset name, caption and alternative text {#editing-assets}

To rename an asset, or to add or change its caption and alternative text:

1. Click the asset in the list.
2. Update the _File name_, _Caption_ or _Alternative text_ fields.
3. Click **Save changes**.

:::note
**Save changes** stays disabled until you change something, and an empty _File name_ prevents saving. If you close the panel with unsaved changes, Strapi asks you to confirm before discarding them.
:::

:::tip
The _Location_ field of the same panel moves a single asset to another folder. See [moving assets and folders](#moving-assets) for the other options.
:::

#### Cropping images and setting a focus area {#cropping-images}

One editor handles both cropping and the focus area. The focus area, also called focal point, keeps the most important part of an image visible when your front end crops or resizes it.

<ThemedImage
  alt="Crop and Focus area editor, with a crop rectangle and a circular focus handle on the image"
  sources={{
    light: '/img/assets/media-library/media-library_crop-focus.png',
    dark: '/img/assets/media-library/media-library_crop-focus_DARK.png',
  }}
/>

1. Click an image in the list to open its details panel.
2. Click the <Icon name="crop" classes="ph-bold" /> **Crop** button on the preview. The _Crop & Focus area_ editor opens.
3. (optional) Click the <Icon name="arrow-clockwise" classes="ph-bold" /> button, at the top right of the editor, to rotate the image 90° clockwise. Click it again to keep rotating. The crop and focus areas turn with the image, and the width and height fields swap on a quarter turn.
4. Define the crop area by dragging the handles in the corners of the rectangle, or by typing exact values in the width and height fields of the editor panel.
5. (optional) Click the <Icon name="link" classes="ph-bold" /> button to lock aspect ratio, so it resizes both dimensions together.
6. Define the focus area by dragging the circle inside the crop rectangle, or by typing exact values in the _X_ and _Y_ fields.
7. Save your changes:
    - Click **Apply** to crop the original asset. The asset keeps its ID, so content already using it is updated.
    - Click **Save as copy** to keep the original untouched and create a new asset in the same folder. The copy inherits the caption and the alternative text of the original.

To leave the editor without changing anything, click **Cancel**.

:::note
With the [Amazon S3 provider](/cms/configurations/media-library-providers/amazon-s3) or an S3-compatible service, the image loads in the _Crop & Focus area_ editor only with a bucket CORS rule. The rule must allow the admin panel URL. Without it, you cannot crop the image or set its focus area (see [bucket CORS configuration](/cms/configurations/media-library-providers/amazon-s3#bucket-cors-configuration)). The [local provider](/cms/configurations/media-library-providers/local-upload) does not need any CORS setup.
:::

:::info
* The focus area is stored on the asset and returned by the API as a `focalPoint` value, so your front end can use it when it crops or resizes the image.
* The numeric fields are hidden on small screens. Set the crop and focus areas by dragging the rectangle and the circle directly on the image instead.
* Clicking **Save as copy** sends the id of the original asset to the server, so an installed plugin can give the copy settings from the original, such as a storage location.
:::

#### Replacing an asset file

Replacing swaps the file behind an asset while keeping the asset itself, so every content entry already pointing at it keeps working.

1. Click the asset in the list to open its details panel.
2. Click the <Icon name="arrows-counter-clockwise" classes="ph-bold" /> **Replace this file** button.
3. Click **Continue** in the confirmation dialog.
4. Select the new file in your system's file browser and confirm. The file browser only offers files whose type matches the current asset.

:::warning
The previous file is permanently replaced and cannot be recovered. If [AI metadata generation](#ai-powered-metadata-generation) is enabled, Strapi also generates a new caption and alternative text for the replacement file, overwriting the existing ones. The confirmation dialog says so before you continue.
:::

#### Downloading assets and copying links

1. Click the asset in the list to open its details panel.
2. Click the <Icon name="download-simple" /> **Download** button to save the file to your computer, or the <Icon name="link" classes="ph-bold" /> **Copy link** button to copy its URL to the clipboard.

Both actions are also available from the asset's <Icon name="dots-three" classes="ph-bold" /> actions menu, as **Copy link to media** and **Download media**.

With the [Amazon S3 provider](/cms/configurations/media-library-providers/amazon-s3) or an S3-compatible service, downloading only works if the bucket has a CORS rule that allows the admin panel URL (see [bucket CORS configuration](/cms/configurations/media-library-providers/amazon-s3#bucket-cors-configuration)).

:::note
**Copy link to media** copies the asset's own URL, the one your front end uses to serve the file. **Copy link to folder**, in a folder's <Icon name="dots-three" classes="ph-bold" /> actions menu, copies a link to that folder in the admin panel, which only works for someone logged into Strapi.
:::

#### Deleting assets

1. Click the asset in the list to open its details panel.
2. Click the <Icon name="trash" /> **Delete this file** button.
3. Click **Confirm**.

:::warning
Deleted files cannot be recovered. If a file is currently in use, the linked content breaks and image containers are left empty.
:::

Assets can also be deleted in bulk, together with folders (see [deleting items in bulk](#bulk-delete)).

### Using bulk actions

Bulk actions apply to a selection of assets and folders. Select the items first, then pick an action in the bulk actions bar.

#### Selecting items {#selecting-items}

Click the checkbox of a folder or an asset to select it. Assets and folders can be selected together.

The following shortcuts speed up selection:

| Shortcut | Description |
| --- | --- |
| `Cmd`/`Ctrl` + click | Adds an item to the selection or removes it. |
| `Shift` + click | Selects every item between the last selected item and the clicked one. |
| `Space` | With a card or a row focused, adds it to the selection or removes it. |
| `Enter` | With a card or a row focused, opens the asset details panel, or enters the folder. |

Both modifier shortcuts work on the card or the row itself. Clicking the file name always opens the details panel, whatever modifier you hold.

In the table view, a **Select all** checkbox in the header row selects every item currently displayed, and empties the selection when everything is already selected.

Selecting an item displays the bulk actions bar at the bottom of the interface. The bar reports how many items are selected and offers the bulk actions. Click <Icon name="x" classes="ph-bold" /> **Clear selection** to empty the selection.

In the grid view as well as the table view, the bar also offers a **Select all** button that selects every folder and asset currently displayed. Only the items already loaded are selected: scroll further down the list, then click **Select all** again to add the newly loaded items. Unlike the checkbox of the table view header, the button does not empty the selection when everything is already selected.

<ThemedImage
  alt="Bulk actions bar at the bottom of the Media Library, with several items selected"
  sources={{
    light: '/img/assets/media-library/media-library_bulk-actions.png',
    dark: '/img/assets/media-library/media-library_bulk-actions_DARK.png',
  }}
/>

:::note
The selection survives switching between the grid and the table view, but it is emptied when you navigate to another folder or change the search, the filters or the sort order.

Opening an asset details panel hides the bar while the panel is open. The selection is kept and the bar comes back when you close the panel.
:::

#### Moving items in bulk {#bulk-move}

1. Select the assets and folders to move.
2. Click the <Icon name="arrow-right" classes="ph-bold" /> **Move** button in the bulk actions bar.
3. In the _Move elements to_ dialog, select the destination in the _Location_ list. The root of the library is listed there as _Media Library_, and folders carry their full path, for instance _Brand assets / Logos_. The folder the items already sit in, and any folder they cannot be moved into, are not listed.
4. Click **Move**.

Items can also be moved by drag and drop (see [moving assets and folders](#moving-assets)).

#### Deleting items in bulk {#bulk-delete}

1. Select the assets and folders to delete.
2. Click the <Icon name="trash" /> **Delete** button in the bulk actions bar.
3. Click **Confirm** in the dialog.

:::warning
Deleting a folder also deletes everything it contains, including its subfolders and their assets. None of it can be recovered.
:::

#### Generating metadata in bulk {#bulk-metadata}
<GrowthBadge /> <AddonBadge name="ai" />

When [Strapi AI](/cms/configurations/admin-panel#strapi-ai) is enabled, with Strapi AI Growth or [Strapi AI Enterprise](/cms/plugins/strapi-ai-enterprise), a <Icon name="sparkle" /> **Create metadata** button in the bulk actions bar generates a caption and an alternative text for the selected images.

1. Select the images to describe.
2. Click the <Icon name="sparkle" /> **Create metadata** button in the bulk actions bar.

Metadata can be generated for up to 40 assets at a time. Only PNG, JPEG, WebP, HEIC and HEIF images are supported: selected folders are ignored, and selected files of any other type are reported as skipped.

### Organizing assets with folders

Folders in the Media Library help you organize uploaded assets. From the Media Library, it is possible to create new folders, move assets and folders, rename a folder, and delete folders. To browse them, see [navigating folders](#navigating-folders).

Applications can browse folders through the [REST API](/cms/api/rest/upload#browse-folders) and the [GraphQL API](/cms/api/graphql#upload-folders). The REST API can also [upload files to a specific folder](/cms/api/rest/upload#upload-files-to-a-specific-folder).

:::note
In the admin panel, folders follow the permissions of assets (see [RBAC](/cms/features/rbac#plugins-and-settings)), and it is not yet possible to restrict a permission to a specific folder. Creating a folder requires the _Create_ permission on assets, and renaming, moving or deleting one requires the _Update_ permission. Reading folders through the Content API requires separate `find` and `findOne` actions (see [Browse folders](/cms/api/rest/upload#browse-folders)).
:::

:::caution
**Rename folder**, **Move to folder** and **Delete folder** are displayed to every user who can see the folder, including users without the _Update_ permission on assets. The action is then refused by the server.
:::

#### Adding folders

1. Navigate to the location where the folder must be created.
2. Click the **New** button in the upper right corner of the Media Library.
3. Click <Icon name="folder" /> **New folder**.
4. Type a name in the _Folder name_ field.
5. Click **Create folder**.

:::note
The dialog title names the parent folder, for instance _New folder in Home_. To create the folder somewhere else, cancel, navigate to the intended parent, and start again.
:::

#### Moving assets and folders {#moving-assets}

Assets and folders can be moved in 3 ways:

- By drag and drop, for a few items at a time. Drag an asset or a folder onto a folder in the list, or onto a folder of the folder tree, including <Icon name="house" /> **Home**. Hovering a folder of the tree for a moment expands it, so that you can drop items into a subfolder in one gesture. Dragging one item of a selection moves the whole selection.
- With the _Move elements to_ dialog, for many items at once (see [moving items in bulk](#bulk-move)). It is also available for a single item, as **Move to folder** in its <Icon name="dots-three" classes="ph-bold" /> actions menu.
- From the details panel of an asset, by changing its _Location_ field (see [managing individual assets](#managing-assets)).

:::note
A folder cannot be moved into itself or into one of its own subfolders. Invalid destinations are refused while you drag.
:::

:::tip
Drag and drop uses the pointer. To move items with the keyboard, use the **Move to folder** action of the <Icon name="dots-three" classes="ph-bold" /> actions menu instead.
:::

#### Renaming folders

1. Click the <Icon name="dots-three" classes="ph-bold" /> button of the folder.
2. Click <Icon name="pencil-simple" /> **Rename folder**.
3. Type the new name in the _Folder name_ field.
4. Click **Save**.

:::note
A folder name must be unique among the folders sharing the same parent.
:::

#### Deleting folders

1. Click the <Icon name="dots-three" classes="ph-bold" /> button of the folder.
2. Click <Icon name="trash" /> **Delete folder**.
3. Click **Confirm**.

:::warning
Deleting a folder also deletes everything it contains, including its subfolders and their assets. None of it can be recovered, and the confirmation dialog does not say so.
:::

Folders can also be deleted in bulk, together with assets (see [deleting items in bulk](#bulk-delete)).

### Usage with the MCP server

AI clients connected to the [Strapi MCP server](/cms/features/strapi-mcp-server) can browse and manage the Media Library through dedicated tools: 3 read-only tools that list assets, return a single asset and return the folder tree, and 7 write tools that update asset metadata, move and delete assets, and create, rename, move and delete folders (see [Media Library tools](/cms/features/strapi-mcp-server#media-library-tools)).

### Usage with the REST API

The Media Library feature has some endpoints that can accessed through Strapi's REST API:

<CustomDocCardsWrapper>
<CustomDocCard icon="cube" title="Upload with the REST API" description="Learn how to use the Strapi's REST API to upload files through your code." link="/cms/api/rest/upload"/>
</CustomDocCardsWrapper>

### Use public assets in your code {#public-assets}

Public assets are static files (e.g., images, video, CSS files, etc.) that you want to make accessible to the outside world.

Because an API may need to serve static assets, every new Strapi project includes by default a folder named `/public`. Any file located in this directory is accessible if the request's path doesn't match any other defined route and if it matches a public file name (e.g. an image named `company-logo.png` in `/public/` is accessible through `/company-logo.png` URL).

:::tip
`index.html` files are served if the request corresponds to a folder name (`/pictures` url will try to serve `public/pictures/index.html` file).
:::

:::caution
The dotfiles are not exposed. It means that every file name that starts with `.`, such as `.htaccess` or `.gitignore`, are not served.
:::

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), a file or folder is either central, which means managed from the Control center and read-only in every space, or belongs to one space. The following rules apply:

- A file uploaded to Home from a space belongs to that space. A file uploaded to Home from the Control center is central.
- A folder created in a space belongs to that space. When you create a folder in Home from the Control center, choose whether the folder is central or belongs to a space.
- A nested file or folder inherits the space of its parent folder.
- A space can use central files in the entries of the space, but cannot add anything to a central folder, and cannot move, replace, or delete central files and folders.

In the Control center, the table view of the Media Library adds a _Space_ column, showing _Central_ or the space of each file and folder, and a filter on the space:

<ThemedImage
  alt="Space column and space filter in the Media Library table view of the Control center"
  sources={{
    light: '/img/assets/spaces/ml-control-center-table.png',
    dark: '/img/assets/spaces/ml-control-center-table_DARK.png',
  }}
/>

In the grid view, a badge on each card shows the space of the file or folder, or a building icon for central items. Hover over the badge to read the name of the space. In a space, only central items have a badge.

Folder names are checked among the folders that the current place can see in the same parent folder. 2 spaces can each hold a folder with the same name, but a space cannot reuse the name of a central folder, and the Control center cannot reuse the name of a folder of any space.

Moving files or folders into a folder gives the moved items, and everything a moved folder contains, the space assignment of the top-level folder of the destination. Moving items into a central folder makes the items central, and entries keep the links to the moved files. Moving items to Home does not change the space assignment of the items.

From the Control center, you can also change the space of an item without moving the item, with the _Content availability_ field:

- For a top-level folder, click <Icon name="pencil-simple" /> **Rename folder** in the context menu of the folder, then choose _Central_ or _One space_. The change applies to everything in the folder, including the nested folders.
- For a file in Home, click the file to open the [details panel](#managing-assets), choose _Central_ or _One space_ in the _Spaces_ section, then click **Save changes**. For a file in a folder, the panel only displays the space inherited from the top-level folder: change the space of that folder, or move the file to Home first.

When you open the details panel from the media field of an entry that belongs to a space, the file can only become central or take the space of that entry.

Moving a file or folder to another space, or changing the space of a file or folder, is refused when an entry that uses one of the files cannot reach the file from the new space. Remove the file from the entry first. Making a file central keeps the links from entries to the file.

In a space, central files and folders show a lock icon next to the file or folder name. Hover over the icon to read why the item is read-only:

<ThemedImage
  alt="Lock icon on a central file in the Media Library of a space"
  sources={{
    light: '/img/assets/spaces/ml-central-asset-in-space.png',
    dark: '/img/assets/spaces/ml-central-asset-in-space_DARK.png',
  }}
/>

The public URL of a file works whatever the space of the file: Spaces separates files in the admin panel and in the APIs only.
