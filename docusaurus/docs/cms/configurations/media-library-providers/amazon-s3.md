---
title: Amazon S3 provider
description: Learn how to configure the Amazon S3 provider for the Media Library.
displayed_sidebar: cmsSidebar
tags:
- media library
- configurations
- providers
---

# Amazon S3 provider

<Tldr>

The `@strapi/provider-upload-aws-s3` package lets you store Media Library assets on Amazon S3 or any S3-compatible service (Cloudflare R2, Scaleway, MinIO, Tigris, Neon, etc.). This page covers provider configuration, required AWS setup (IAM, CORS, middleware), and extended options such as encryption, checksums, and signed URLs for private buckets.

</Tldr>

The [Media Library](/cms/features/media-library) feature is powered by a back-end server package called Upload, which uses providers.

Strapi maintains 3 providers for the Media Library. The present page is about the Amazon S3 provider installation and configuration. For other providers, please refer to the list in the [Media Library page](/cms/features/media-library#providers).

:::tip
For a description of what Strapi does with the bucket, the permissions the provider needs, and the recommended IAM role setup, see [How Strapi uses your Amazon S3 bucket](/cms/configurations/media-library-providers/amazon-s3-security).
:::

## Installation

To install the official Strapi-maintained AWS S3 provider, run the following command in a terminal:

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="Yarn">

```bash
yarn add @strapi/provider-upload-aws-s3
```

</TabItem>

<TabItem value="npm" label="NPM">

```bash
npm install @strapi/provider-upload-aws-s3 --save
```

</TabItem>

</Tabs>

## Configuration

Provider configuration is defined in [the `/config/plugins` file](/cms/configurations/plugins). If this file does not exist, create it first. When using a different provider per environment, specify the correct configuration in `/config/env/${yourEnvironment}/plugins.js|ts` (see [environments](/cms/configurations/environment)).

The provider configuration accepts the following entries:

* `provider` to define the provider name (i.e., `aws-s3`)
* `providerOptions` to define options that are passed down during the construction of the provider (see <ExternalLink to="https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/AWS/S3.html#constructor-property" text="AWS documentation"/> for the full list of options; some examples are given in the dedicated [extended provider options section](#extended-provider-options))
* `actionOptions` to define options that are passed directly to the parameters to each method respectively. The official AWS documentation lists available options for <ExternalLink to="https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/AWS/S3.html#upload-property" text="upload/uploadStream"/> and <ExternalLink to="https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/AWS/S3.html#deleteObject-property" text="delete"/>.

### Basic example

<Tabs groupId="js-ts">

<TabItem value="js" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  // ...
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        baseUrl: env('CDN_URL'),
        rootPath: env('CDN_ROOT_PATH'),
        s3Options: {
          credentials: {
            accessKeyId: env('AWS_ACCESS_KEY_ID'),
            secretAccessKey: env('AWS_ACCESS_SECRET'),
          },
          region: env('AWS_REGION'),
          params: {
            ACL: env('AWS_ACL', 'public-read'),
            signedUrlExpires: env('AWS_SIGNED_URL_EXPIRES', 15 * 60),
            Bucket: env('AWS_BUCKET'),
          },
        },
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
      provider: 'aws-s3',
      providerOptions: {
        baseUrl: env('CDN_URL'),
        rootPath: env('CDN_ROOT_PATH'),
        s3Options: {
          credentials: {
            accessKeyId: env('AWS_ACCESS_KEY_ID'),
            secretAccessKey: env('AWS_ACCESS_SECRET'),
          },
          region: env('AWS_REGION'),
          params: {
            ACL: env('AWS_ACL', 'public-read'),
            signedUrlExpires: env('AWS_SIGNED_URL_EXPIRES', 15 * 60),
            Bucket: env('AWS_BUCKET'),
          },
        },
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

If you use the bucket as a CDN and deliver the content on a custom domain, you can use the `baseUrl` and `rootPath` properties. Use environment configurations to define how your asset URLs will be saved inside Strapi.

:::info AWS SDK V3 URL format
The provider uses AWS SDK V3, which defaults to <ExternalLink to="https://docs.aws.amazon.com/AmazonS3/latest/userguide/VirtualHosting.html#virtual-hosted-style-access" text="virtual-hosted-style URIs"/> for S3 URLs. To use path-style URLs instead, set `baseUrl` explicitly:

```js
baseUrl: `https://s3.${process.env.AWS_REGION}.amazonaws.com/${process.env.AWS_BUCKET}`,
```

Setting `baseUrl` turns off URL signing, so do not use this option with `ACL: 'private'` (see [Private bucket and signed URLs](#private-bucket-and-signed-urls)).

:::

:::note Migrating S3 credentials from older Strapi versions
The location of the S3 credentials has changed across Strapi versions: options must be nested under `s3Options`, and credentials should be wrapped in a `credentials` object (placing them at the root of `s3Options` still works but is deprecated). See [Amazon S3 provider credentials must be set under `s3Options`](/cms/migration/v4-to-v5/breaking-changes/amazon-s3-provider-credentials) for the full migration.
:::

:::info AWS credential provider functions
Instead of a static `credentials` object, you can pass an AWS credential provider function (e.g., from `@aws-sdk/credential-providers`) to `s3Options.credentials`. This allows credentials to be resolved and refreshed at runtime without restarting the process, which is useful when credentials change during application lifetime (e.g., temporary credentials, credential rotation):

```ts title="/config/plugins.ts"
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        s3Options: {
          credentials: fromNodeProviderChain(), // AWS SDK resolves credentials dynamically
          region: env('AWS_REGION'),
          params: {
            Bucket: env('AWS_BUCKET'),
          },
        },
      },
    },
  },
});
```

The provider function must return a promise that resolves to credentials with `accessKeyId` and `secretAccessKey` properties.
:::

:::caution
To ensure the provider works correctly, you also need to configure IAM permissions, bucket CORS, and the Strapi security middleware (see [Required setup](#required-setup)).
:::

### Private bucket and signed URLs

If your bucket is configured to be private, set the `ACL` option to `private` in the `params` object. This ensures file URLs are signed. The provider sends the `private` ACL with each upload, so the bucket must have ACLs enabled (_Object Ownership_ set to Bucket owner preferred or Object writer). New S3 buckets have ACLs disabled by default.

You can define the expiration time of the signed URL by setting the `signedUrlExpires` option in the `params` object. The default value is 15 minutes.

A private bucket also requires a [bucket CORS rule](#bucket-cors-configuration) that allows the admin panel URL. Without it, the Media Library displays no image thumbnails or image previews.

:::note
If `baseUrl` is set, for instance to use a CDN, Strapi does not sign URLs, even with `ACL: 'private'`.
:::

```js title="/config/plugins.js" {13-17}
module.exports = ({ env }) => ({
  // ...
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        s3Options: {
          credentials: {
            accessKeyId: env('AWS_ACCESS_KEY_ID'),
            secretAccessKey: env('AWS_ACCESS_SECRET'),
          },
          region: env('AWS_REGION'),
          params: {
            ACL: 'private', // <== set ACL to private
            signedUrlExpires: env('AWS_SIGNED_URL_EXPIRES', 15 * 60),
            Bucket: env('AWS_BUCKET'),
          },
        },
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

## Required setup

The following are the configuration actions to take into account for your AWS S3 setup to work with the Media Library.

### IAM policy actions

With the default configuration, the AWS S3 provider needs the following permissions:

```json
"Action": [
  "s3:PutObject",
  "s3:GetObject",
  "s3:ListBucket",
  "s3:DeleteObject",
  "s3:PutObjectAcl"
],
```

:::tip
For a complete policy scoped to one bucket, and for when `s3:PutObjectAcl` can be dropped, see [How Strapi uses your Amazon S3 bucket](/cms/configurations/media-library-providers/amazon-s3-security#iam-policy).
:::

### Bucket CORS configuration

Add a CORS rule to your bucket to use the Media Library features listed in this section.

The admin panel (e.g., `https://admin.example.com`) and the bucket (e.g., `https://my-bucket.s3.eu-west-3.amazonaws.com`) are served from different origins. Displaying an image from the bucket does not require CORS. However, some Media Library features load files in CORS mode. In that mode, the browser only accepts a file if the bucket returns an `Access-Control-Allow-Origin` header that matches the admin panel URL.

A bucket CORS rule is required for the following features:

- Cropping images and setting a focus area: the editor loads the image in CORS mode to draw it on a canvas and export the result. Without a CORS rule, the image does not load in the editor and cannot be cropped.
- Downloading files: the admin panel fetches the file before saving it. Without a CORS rule, the download fails.
- Image thumbnails and image previews from a [private bucket](#private-bucket-and-signed-urls): signed URLs are loaded in CORS mode, so no image is displayed without a CORS rule.
- Previews in the [previous Media Library](/cms/features/media-library#use-legacy-media-library): the image preview of the _Details_ window and the video thumbnails load in CORS mode.

The following table summarizes what works depending on the storage setup. The table assumes that the [security middleware](#security-middleware-configuration) already allows the bucket host.

| Storage setup | Thumbnails and previews | _Crop & Focus area_ editor | Download |
| --- | --- | --- | --- |
| Public bucket, no CORS rule | Displayed, except video thumbnails and the _Details_ window preview in the previous Media Library | Fails | Fails |
| Public bucket, CORS rule allows the admin panel URL | Displayed | Works | Works |
| Private bucket (signed URLs), no CORS rule | Images not displayed, nor video thumbnails in the previous Media Library | Fails | Fails |
| Private bucket (signed URLs), CORS rule allows the admin panel URL | Displayed | Works | Works |
| [Local provider](/cms/configurations/media-library-providers/local-upload) (no bucket) | Displayed | Works | Works |

To add a CORS rule to your bucket:

1. Open your bucket in the AWS console.
2. Navigate to the _Permissions_ tab.
3. In the _Cross-origin resource sharing (CORS)_ section, click **Edit**.
4. Add the following CORS policy. Replace the `AllowedOrigins` values with the URL(s) of your admin panel. Keep `http://localhost:1337` only if a local Strapi instance uses this bucket.

   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET"],
       "AllowedOrigins": ["https://admin.example.com", "http://localhost:1337"],
       "ExposeHeaders": [],
       "MaxAgeSeconds": 3000
     }
   ]
   ```

5. Click **Save changes**.

:::tip
An origin consists of the scheme, host, and port only (e.g., `https://admin.example.com` or `http://localhost:1337`). Do not add a trailing slash or a path such as `/admin`, otherwise the origin does not match and the browser rejects the response.
:::

For an [S3-compatible service](#s3-compatible-services) (Scaleway, Cloudflare R2, MinIO, etc.), set the same rule in the service console. Alternatively, use the AWS CLI with the service endpoint. The AWS CLI expects the rules wrapped in a `CORSRules` object:

```json title="cors.json"
{
  "CORSRules": [
    {
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET"],
      "AllowedOrigins": ["https://admin.example.com"],
      "MaxAgeSeconds": 3000
    }
  ]
}
```

```bash
aws s3api put-bucket-cors --bucket my-bucket --cors-configuration file://cors.json --endpoint-url https://s3.fr-par.scw.cloud
```

Replace `my-bucket` and the `--endpoint-url` value with your bucket name and the S3 endpoint of your service.

:::note
The bucket CORS rule is not related to the [`strapi::cors` middleware](/cms/configurations/middlewares#cors). The middleware controls CORS for requests sent to the Strapi server. The bucket CORS rule controls CORS for files served by the bucket.
:::

### Security middleware configuration

The default Strapi security middleware settings block S3 thumbnail previews in the Media Library. Modify the `contentSecurityPolicy` settings to allow loading media from your S3 bucket. Replace the `strapi::security` string with the following object (see [middleware configuration](/cms/configurations/middlewares#security) for details):

```js title="/config/middlewares.js"
module.exports = [
  // ...
  {
    name: 'strapi::security',
    config: {
      // highlight-start
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': [
            "'self'",
            'data:',
            'blob:',
            'market-assets.strapi.io',
            'yourBucketName.s3.yourRegion.amazonaws.com',
          ],
          'media-src': [
            "'self'",
            'data:',
            'blob:',
            'market-assets.strapi.io',
            'yourBucketName.s3.yourRegion.amazonaws.com',
          ],
          upgradeInsecureRequests: null,
        },
      },
      // highlight-end
    },
  },
  // ...
];
```

If your bucket name contains dots and `forcePathStyle` is `false`, S3 uses directory-style URLs, such as in:

`s3.yourRegion.amazonaws.com/your.bucket.name/image.jpg`

In this case, use `s3.yourRegion.amazonaws.com` (without the bucket name) for the `img-src` and `media-src` directives.

## S3-compatible services

The AWS S3 provider works with S3-compatible services by using the `endpoint` option. When an S3-compatible provider returns a valid URL in its upload response, the provider trusts that URL as-is, preserving the correct format (virtual-hosted or path-style) for the provider. For providers that return malformed URLs in multipart upload responses (e.g., IONOS, some MinIO configurations), the provider falls back to constructing the URL from the `endpoint` configuration.

Some providers require `forcePathStyle: true` in the `s3Options`. This option is needed when the provider does not support virtual-hosted-style URLs (e.g., `bucket.endpoint.com`), and instead uses path-style URLs (e.g., `endpoint.com/bucket`).

The following table shows compatibility settings for each provider:

| Provider            | `forcePathStyle` | `ACL`             | Notes                             |
| ------------------- | ---------------- | ----------------- | --------------------------------- |
| IONOS               | `true`           | Supported         | Malformed multipart `Location` auto-fixed via endpoint fallback |
| MinIO               | `true`           | Supported         | Some configurations may return malformed `Location`; auto-fixed via endpoint fallback |
| Contabo             | `true`           | Supported         | -                                 |
| Hetzner             | `true`           | Supported         | -                                 |
| DigitalOcean Spaces | Not needed       | Supported         | Returns correct virtual-hosted URLs |
| Wasabi              | Not needed       | Supported         | -                                 |
| Scaleway            | Not needed       | Supported         | Returns correct virtual-hosted URLs |
| Vultr               | Not needed       | Supported         | -                                 |
| Backblaze B2        | Not needed       | Supported         | Returns correct virtual-hosted URLs |
| Cloudflare R2       | Not needed       | Not supported     | Set `ACL` to `undefined`          |
| Tigris              | Not needed       | Supported         | Single global endpoint; use `region: 'auto'` |
| Neon                | `true`           | `private` only    | Set `ACL` explicitly; the default `public-read` returns `501 Not Implemented` |

### Scaleway

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  // ...
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        // highlight-start
        s3Options: {
          credentials: {
            accessKeyId: env('SCALEWAY_ACCESS_KEY_ID'),
            secretAccessKey: env('SCALEWAY_ACCESS_SECRET'),
          },
          region: env('SCALEWAY_REGION'), // e.g "fr-par"
          endpoint: env('SCALEWAY_ENDPOINT'), // e.g. "https://s3.fr-par.scw.cloud"
          params: {
            Bucket: env('SCALEWAY_BUCKET'),
          },
        },
        // highlight-end
      },
    },
  },
  // ...
});
```

### IONOS / MinIO / Contabo

These providers require `forcePathStyle: true` because they use path-style URLs instead of virtual-hosted-style URLs.

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        // highlight-start
        s3Options: {
          credentials: {
            accessKeyId: env('S3_ACCESS_KEY_ID'),
            secretAccessKey: env('S3_ACCESS_SECRET'),
          },
          region: env('S3_REGION'),
          endpoint: env('S3_ENDPOINT'),
          forcePathStyle: true, // Required for these providers
          params: {
            Bucket: env('S3_BUCKET'),
          },
        },
        // highlight-end
      },
    },
  },
});
```

### Cloudflare R2

Cloudflare R2 does not support ACLs. Set `ACL` to `undefined`: removing the `ACL` key is not enough, because the provider then falls back to `public-read`.

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        // highlight-start
        s3Options: {
          credentials: {
            accessKeyId: env('R2_ACCESS_KEY_ID'),
            secretAccessKey: env('R2_ACCESS_SECRET'),
          },
          region: 'auto',
          endpoint: env('R2_ENDPOINT'), // e.g. "https://<account-id>.r2.cloudflarestorage.com"
          params: {
            Bucket: env('R2_BUCKET'),
            ACL: undefined, // R2 does not support ACLs; omitting the key sends public-read
          },
        },
        // highlight-end
      },
    },
  },
});
```

### Tigris

Tigris is globally distributed and serves all buckets from a single endpoint, so `region` is always set to `auto`.

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        // highlight-start
        s3Options: {
          credentials: {
            accessKeyId: env('TIGRIS_ACCESS_KEY_ID'),
            secretAccessKey: env('TIGRIS_ACCESS_SECRET'),
          },
          region: 'auto',
          endpoint: 'https://t3.storage.dev',
          params: {
            Bucket: env('TIGRIS_BUCKET'),
          },
        },
        // highlight-end
      },
    },
  },
});
```

Tigris buckets also support <ExternalLink to="https://www.tigrisdata.com/docs/buckets/snapshots-and-forks/" text="snapshots and forks"/> to stage or roll back assets without copying data.

### Neon

Neon Object Storage serves each branch from its own endpoint and only supports path-style URLs, so `forcePathStyle` must be `true`. The endpoint, region, and credentials are available in the _Storage_ tab of the _Connect_ dialog in the Neon Console.

Neon returns a `501 Not Implemented` error for the `public-read` ACL that the provider sends by default. Always define `ACL` in `params`: set it to `undefined` for a `public_read` bucket, or to `'private'` for a private bucket with [signed URLs](#private-bucket-and-signed-urls). Removing the `ACL` key is not enough, because the provider then falls back to `public-read`.

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        // highlight-start
        s3Options: {
          credentials: {
            accessKeyId: env('AWS_ACCESS_KEY_ID'),
            secretAccessKey: env('AWS_SECRET_ACCESS_KEY'),
          },
          region: env('AWS_REGION'), // e.g. "us-east-2"
          endpoint: env('AWS_ENDPOINT_URL_S3'), // e.g. "https://br-cool-darkness-a1b2c3d4.storage.c-1.us-east-2.aws.neon.tech"
          forcePathStyle: true,
          params: {
            Bucket: env('NEON_BUCKET'),
            ACL: undefined, // or 'private' for a private bucket
          },
        },
        // highlight-end
      },
    },
  },
});
```

## Extended provider options

The `providerConfig` option inside `providerOptions` provides additional features for data integrity, security, and cost optimization.

<Checklist title="Security best practices for production">
  <ChecklistItem>Enable [server-side encryption](#server-side-encryption) for data at rest</ChecklistItem>
  <ChecklistItem>Enable [checksum validation](#checksum-validation) for upload integrity</ChecklistItem>
  <ChecklistItem>Enable [conditional writes](#conditional-writes-prevent-overwrites) to prevent race conditions</ChecklistItem>
  <ChecklistItem>Use `ACL: 'private'` with [signed URLs](#private-bucket-and-signed-urls) for sensitive content</ChecklistItem>
  <ChecklistItem>Enable <ExternalLink to="https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html" text="S3 bucket versioning"/> for recovery from accidental deletions</ChecklistItem>
</Checklist>

### Checksum validation

Enable automatic checksum calculation to ensure data integrity during uploads. The SDK calculates a checksum on the client side, and S3 validates the checksum server-side.

```js
providerOptions: {
  s3Options: { /* ... */ },
  providerConfig: {
    checksumAlgorithm: 'CRC64NVME', // Options: 'CRC32', 'CRC32C', 'SHA1', 'SHA256', 'CRC64NVME'
  },
},
```

`CRC64NVME` is recommended for best performance on modern hardware.

### Conditional writes (prevent overwrites)

Prevent accidental file overwrites due to race conditions by enabling conditional writes. When enabled, uploads will fail if an object with the same key already exists.

```js
providerConfig: {
  preventOverwrite: true,
},
```

### Storage class (AWS S3 only)

Optimize storage costs by specifying a storage class for uploaded objects. Use lower-cost classes for infrequently accessed data.

:::note
Storage classes are AWS S3-specific. Other S3-compatible providers (MinIO, DigitalOcean Spaces, IONOS, Wasabi) will ignore this setting.
:::

```js
providerConfig: {
  storageClass: 'INTELLIGENT_TIERING', // Auto-optimizes costs
},
```

Available storage classes:

- `STANDARD` - Frequently accessed data (default)
- `INTELLIGENT_TIERING` - Automatic cost optimization
- `STANDARD_IA` - Infrequently accessed data
- `ONEZONE_IA` - Infrequently accessed, single AZ
- `GLACIER` - Archive storage
- `DEEP_ARCHIVE` - Long-term archive
- `GLACIER_IR` - Glacier Instant Retrieval

### Server-side encryption

Configure server-side encryption for compliance requirements (GDPR, HIPAA, etc.).

```js
providerConfig: {
  encryption: {
    type: 'AES256', // S3-managed encryption
  },
},
```

For encryption managed by AWS Key Management Service (KMS), available on AWS S3 only:

```js
providerConfig: {
  encryption: {
    type: 'aws:kms',
    kmsKeyId: env('AWS_KMS_KEY_ID'),
  },
},
```

Available encryption types:

- `AES256`: S3-managed keys (SSE-S3), supported by most S3-compatible providers
- `aws:kms`: AWS KMS-managed keys (SSE-KMS), AWS S3 only
- `aws:kms:dsse`: Dual-layer SSE with KMS, AWS S3 only

KMS-managed encryption also requires permissions on the KMS key (see [IAM policy](/cms/configurations/media-library-providers/amazon-s3-security#iam-policy)).


### Object tagging

Apply tags to uploaded objects for cost allocation, lifecycle policies, and organization.

```js
providerConfig: {
  tags: {
    project: 'website',
    environment: 'production',
    team: 'backend',
  },
},
```

Object tagging requires the `s3:PutObjectTagging` permission (see [IAM policy](/cms/configurations/media-library-providers/amazon-s3-security#iam-policy)).

### Multipart upload configuration

Configure multipart upload behavior for large files.

```js
providerConfig: {
  multipart: {
    partSize: 10 * 1024 * 1024, // 10MB per part
    queueSize: 4,               // Number of parallel uploads
    leavePartsOnError: false,   // Clean up on failure
  },
},
```

### Complete configuration example

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        s3Options: {
          credentials: {
            accessKeyId: env('AWS_ACCESS_KEY_ID'),
            secretAccessKey: env('AWS_ACCESS_SECRET'),
          },
          region: env('AWS_REGION'),
          params: {
            ACL: 'private',
            signedUrlExpires: 15 * 60,
            Bucket: env('AWS_BUCKET'),
          },
        },
        providerConfig: {
          checksumAlgorithm: 'CRC64NVME',
          preventOverwrite: true,
          storageClass: 'INTELLIGENT_TIERING',
          encryption: {
            type: 'aws:kms',
            kmsKeyId: env('AWS_KMS_KEY_ID'),
          },
          tags: {
            application: 'strapi',
            environment: env('NODE_ENV'),
          },
          multipart: {
            partSize: 10 * 1024 * 1024,
            queueSize: 4,
          },
        },
      },
    },
  },
});
```

## Custom provider override (private S3 provider) {#private-aws-s3-provider}

For most private bucket use cases, setting `ACL: 'private'` in the provider configuration (see [Private bucket and signed URLs](#private-bucket-and-signed-urls)) is sufficient. The provider handles URL signing automatically.

However, if you need full control over the signing logic, you can override the provider locally. This could be used to set custom expiration times per file, conditional access rules, or integration with an external authorization service.

To create a custom `aws-s3` provider override:

1. Create a `/providers/aws-s3` folder in your application (see [local providers](/cms/configurations/media-library-providers#local-providers) for more information).
2. Implement the `isPrivate()` method in the `aws-s3` provider to return `true`.
3. Implement the `getSignedUrl(file)` method in the `aws-s3` provider to generate a signed URL for the given file.

<Tabs groupId="js-ts">

<TabItem value="js" label="JavaScript">

```js title="/providers/aws-s3/index.js"
module.exports = {
  init: (config) => {
    const s3 = new AWS.S3(config);

    return {
      async upload(file) {
        // code to upload file to S3
      },

      async delete(file) {
        // code to delete file from S3
      },

      async isPrivate() {
        return true;
      },

      async getSignedUrl(file) {
        const params = {
          Bucket: config.params.Bucket,
          Key: file.path,
          Expires: 60, // URL expiration time in seconds
        };

        const signedUrl = await s3.getSignedUrlPromise("getObject", params);
        return { url: signedUrl };
      },
    };
  },
};
```

</TabItem>

<TabItem value="ts" label="TypeScript">

```ts title="/providers/aws-s3/index.ts"
export = {
  init: (config) => {
    const s3 = new AWS.S3(config);

    return {
      async upload(file) {
        // code to upload file to S3
      },

      async delete(file) {
        // code to delete file from S3
      },

      async isPrivate() {
        return true;
      },

      async getSignedUrl(file) {
        const params = {
          Bucket: config.params.Bucket,
          Key: file.path,
          Expires: 60, // URL expiration time in seconds
        };

        const signedUrl = await s3.getSignedUrlPromise("getObject", params);
        return { url: signedUrl };
      },
    };
  },
};
```

</TabItem>

</Tabs>
