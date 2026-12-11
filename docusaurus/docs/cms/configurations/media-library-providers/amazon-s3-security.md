---
title: How Strapi uses your Amazon S3 bucket
description: Learn what the Amazon S3 provider does with your bucket, which IAM permissions it needs, and how to run it without a stored access key.
displayed_sidebar: cmsSidebar
tags:
- media library
- configurations
- providers
- security
---

# How Strapi uses your Amazon S3 bucket

<Tldr>

The Amazon S3 provider writes, replaces, and deletes Media Library files in a single bucket, and signs short-lived download URLs when the bucket is private. Strapi never serves the files: browsers download the files from S3 or from a CDN. This page describes each operation, the IAM permissions the provider needs, and the recommended setup with an IAM role instead of a stored access key.

</Tldr>

This page is written for security and infrastructure teams reviewing a self-hosted Strapi project that stores Media Library files on Amazon S3. For installation and configuration options, see the [Amazon S3 provider](/cms/configurations/media-library-providers/amazon-s3) page.

## What Strapi does with the bucket

Strapi uses the bucket as file storage for the [Media Library](/cms/features/media-library). The file metadata and the file URLs are stored in the Strapi database, not in the bucket.

The Strapi server accesses the bucket in the following cases:

| Event | What the Strapi server does |
| --- | --- |
| File upload | Writes the file to the bucket. For images, Strapi also writes the thumbnail and the [responsive formats](/cms/features/media-library#responsive-images) it generates. |
| File replacement | Writes the new file, then deletes the previous file if the file key changed. |
| File deletion | Deletes the file and all its generated formats from the bucket. |
| File returned in an API or admin panel response, private bucket only | Signs a short-lived download URL for the file (see [Signed URLs](#signed-urls)). |

Strapi does not serve the files itself. Browsers and front-end applications download the files directly from S3, or from a CDN when the `baseUrl` option of the provider points to one.

## When S3 is needed

By default, Strapi uses the [local provider](/cms/configurations/media-library-providers/local-upload), which stores uploads in the `public/uploads` folder on the disk of the Strapi server. The local provider works when Strapi runs as a single instance, on a disk that persists across restarts and redeployments.

External storage is needed when Strapi runs as several instances, or in containers with ephemeral storage. Strapi maintains 2 providers for external storage: Amazon S3, which also works with [S3-compatible services](/cms/configurations/media-library-providers/amazon-s3#s3-compatible-services), and [Cloudinary](/cms/configurations/media-library-providers/cloudinary).

:::caution
Changing the provider does not move existing files. Files uploaded before the change keep their previous URLs in the database, so these files must be migrated as well.
:::

## Credentials

The provider creates a single AWS client from the `s3Options` configuration. Strapi uses the credentials of this client to upload files, delete files, and sign download URLs. The provider has no option to use a separate set of credentials for downloads.

- With a public bucket, downloads do not use any credentials.
- With a private bucket, each signed URL carries the signature of the credentials that created the URL. S3 authorizes each download as that same identity.

### Use an IAM role (recommended)

Running Strapi under an IAM role removes the need to store a long-lived access key, and therefore to rotate it. The IAM role can be an EC2 instance profile, an ECS task role, or an IAM role for an EKS service account.

To use an IAM role:

1. Attach the [IAM policy](#iam-policy) to the IAM role.
2. Remove the `credentials` object from `s3Options` in the provider configuration (see the example below). Without the `credentials` object, the AWS SDK resolves the temporary credentials of the IAM role through its default credential provider chain.
3. Make sure the `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` environment variables are not set for the Strapi process. The AWS SDK reads these environment variables before the credentials of the IAM role.

<Tabs groupId="js-ts">

<TabItem value="javascript" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  // ...
  upload: {
    config: {
      provider: 'aws-s3',
      providerOptions: {
        s3Options: {
          // No credentials object: the AWS SDK uses the IAM role
          region: env('AWS_REGION'),
          params: {
            ACL: 'private',
            Bucket: env('AWS_BUCKET'),
          },
        },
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
      provider: 'aws-s3',
      providerOptions: {
        s3Options: {
          // No credentials object: the AWS SDK uses the IAM role
          region: env('AWS_REGION'),
          params: {
            ACL: 'private',
            Bucket: env('AWS_BUCKET'),
          },
        },
      },
    },
  },
  // ...
});
```

</TabItem>

</Tabs>

:::note
Keeping `credentials` with values read from unset environment variables, such as `accessKeyId: env('AWS_ACCESS_KEY_ID')`, does not fall back to the IAM role. Remove the whole `credentials` object instead.
:::

## IAM policy

Whether Strapi uses an IAM role or an access key, scope the permissions to the one bucket used by the Media Library. The provider needs the following actions:

| Action | Why the provider needs the action |
| --- | --- |
| `s3:PutObject` | Uploads files and their generated formats, and writes the new file on replacement. |
| `s3:DeleteObject` | Deletes files and their generated formats, and deletes the previous file on replacement. |
| `s3:GetObject` | Authorizes downloads through signed URLs from a private bucket, since S3 checks the permissions of the identity that signed the URL. |
| `s3:ListBucket` | Lets S3 return a `404 Not Found` error instead of a `403 Access Denied` error when a requested file does not exist. |
| `s3:PutObjectAcl` | Sets the ACL that the provider sends with each upload: `public-read` by default, or the value of `params.ACL`. |

The following policy grants these actions on a bucket named `my-bucket`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:PutObjectAcl"
      ],
      "Resource": "arn:aws:s3:::my-bucket/*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::my-bucket"
    }
  ]
}
```

## Signed URLs

When `params.ACL` is set to `'private'`, Strapi signs a download URL every time Strapi returns a file in a Content API or admin panel response. Each signed URL expires after the number of seconds set by `params.signedUrlExpires`, which defaults to 900 seconds (15 minutes). See [Private bucket and signed URLs](/cms/configurations/media-library-providers/amazon-s3#private-bucket-and-signed-urls) for the configuration.

A signed URL also stops working when the credentials that signed the URL expire. The credentials of an IAM role are temporary, so a signed URL can expire before `signedUrlExpires` elapses. This only matters if `signedUrlExpires` is set well above the 15-minute default.

## Serving files through CloudFront

If downloads must not depend on the Strapi credentials, serve the bucket through Amazon CloudFront:

1. Create a CloudFront distribution in front of the bucket, with origin access control.
2. Set the `baseUrl` option of the provider to the CloudFront domain. When `baseUrl` is set, Strapi stores CloudFront URLs in the database and does not sign URLs.
3. Set `params.ACL` to `undefined`, so that the provider sends no ACL with uploads.
4. Add the CloudFront domain to the `img-src` and `media-src` directives of the [security middleware](/cms/configurations/media-library-providers/amazon-s3#security-middleware-configuration).

The `ACL` change is required because a bucket that blocks public access rejects the default `public-read` ACL, and a bucket with ACLs disabled rejects any ACL. Removing the `ACL` key is not enough: without the key, the provider falls back to `public-read`. Once the provider sends no ACL, the IAM policy no longer needs the `s3:PutObjectAcl` action.

:::caution
CloudFront URLs do not expire. Anyone who has the URL of a file can download the file.
:::
