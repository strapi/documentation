---
title: How Strapi uses your Amazon S3 bucket
description: Learn what the Amazon S3 provider does with your bucket, how files are exposed, which IAM permissions the provider needs, and how to run it without a stored access key.
displayed_sidebar: cmsSidebar
tags:
- media library
- configurations
- providers
- security
---

# How Strapi uses your Amazon S3 bucket

<Tldr>

The Amazon S3 provider writes, replaces, and deletes Media Library assets in a single bucket. Strapi never serves the files: browsers download the files from a public bucket, through short-lived signed URLs from a private bucket, or through CloudFront. This page describes each operation on the bucket, the 3 file access modes, the IAM permissions each mode needs, and the recommended credentials setup with an IAM role.

</Tldr>

This page is written for security and infrastructure teams reviewing a self-hosted Strapi project that stores Media Library assets on Amazon S3. The provider is configured in the `/config/plugins.js|ts` file. For installation and all configuration options, see the [Amazon S3 provider](/cms/configurations/media-library-providers/amazon-s3) page.

## External storage requirements

By default, Strapi uses the [local provider](/cms/configurations/media-library-providers/local-upload), which stores uploads in the `public/uploads` folder on the disk of the Strapi server. The local provider works when Strapi runs as a single instance, on a disk that persists across restarts and redeployments.

External storage is needed when Strapi runs as several instances, or in containers with ephemeral storage. Of the 3 providers Strapi maintains, 2 store files externally: Amazon S3, which also works with [S3-compatible services](/cms/configurations/media-library-providers/amazon-s3#s3-compatible-services), and [Cloudinary](/cms/configurations/media-library-providers/cloudinary).

:::caution
Changing the provider does not move existing files. Files uploaded before the change keep their previous URLs in the database, so these files must be migrated as well.
:::

## Bucket operations

Strapi uses the bucket as file storage for the [Media Library](/cms/features/media-library). The file metadata and the file URLs are stored in the Strapi database, not in the bucket.

The Strapi server accesses the bucket in the following cases:

| Event | What the Strapi server does |
| --- | --- |
| File upload | Writes the file to the bucket. For images, Strapi also writes the thumbnail and the [responsive formats](/cms/features/media-library#responsive-images) it generates. |
| File replacement | Writes the new file, then deletes the previous file if the file key changed. Strapi also deletes the generated formats that the new file no longer has. |
| File deletion | Deletes the file and all its generated formats from the bucket. |

Strapi does not serve the files itself. Browsers and front-end applications download the files directly from the bucket or from a CDN, depending on the file access mode.

## File access modes

The provider configuration sets how browsers access the files. 2 options decide the mode: `params.ACL`, the ACL that the provider sends with each upload, and `baseUrl`, the domain stored in file URLs.

| Mode | Configuration | Who can download a file | URL expiry |
| --- | --- | --- | --- |
| [Public bucket](#public-bucket) | `params.ACL` absent or set to `'public-read'` (default) | Anyone with the file URL | Never |
| [Private bucket with signed URLs](#private-bucket-with-signed-urls) | `params.ACL: 'private'`, no `baseUrl` | Anyone with a signed URL, until the URL expires | After `params.signedUrlExpires` |
| [CloudFront distribution](#cloudfront-distribution) | `baseUrl` set to the CloudFront domain, `params.ACL: undefined` | Anyone with the file URL | Never |

### Public bucket

By default, the provider uploads each file with the `public-read` ACL, so anyone who has the URL of a file can download the file. Strapi does not sign URLs in this mode.

The bucket must accept public ACLs. New S3 buckets block public ACLs and have ACLs disabled by default, and reject uploads that set the `public-read` ACL.

### Private bucket with signed URLs

When `params.ACL` is set to `'private'`, Strapi signs a download URL each time Strapi returns a file. Strapi returns files in the admin panel, through the REST and GraphQL APIs, and through the Document Service API. Each signed URL expires after the number of seconds set by `params.signedUrlExpires`, which defaults to 900 seconds (15 minutes). See [Private bucket and signed URLs](/cms/configurations/media-library-providers/amazon-s3#private-bucket-and-signed-urls) for the configuration.

Each signed URL carries the signature of the credentials that created the URL, and S3 authorizes each download as that same identity. Strapi signs URLs with the same credentials used for uploads and deletions (see [AWS credentials](#aws-credentials)).

The provider sends the `private` ACL with each upload, so the bucket must have ACLs enabled, with _Object Ownership_ set to Bucket owner preferred or Object writer. New S3 buckets have ACLs disabled by default, and a bucket with ACLs disabled rejects uploads that set the `private` ACL.

:::note
When `baseUrl` is set, Strapi does not sign URLs, even with `params.ACL: 'private'`.
:::

### CloudFront distribution

Serving the bucket through Amazon CloudFront removes signed URLs. File URLs no longer depend on the Strapi credentials, so rotating or expiring these credentials does not break existing file URLs.

:::caution
CloudFront URLs do not expire. Anyone who has the URL of a file can download the file.
:::

To serve files through CloudFront:

1. Create a CloudFront distribution in front of the bucket, with origin access control.
2. Set the `baseUrl` option of the provider to the CloudFront domain. Strapi then stores CloudFront URLs in the database.
3. Set `params.ACL` to `undefined`, so that the provider sends no ACL with uploads.
4. Add the CloudFront domain to the `img-src` and `media-src` directives of the [security middleware](/cms/configurations/media-library-providers/amazon-s3#security-middleware-configuration).
5. Make sure the files served by CloudFront include the CORS headers that allow the admin panel URL, as described in [Bucket CORS configuration](/cms/configurations/media-library-providers/amazon-s3#bucket-cors-configuration). Without these headers, cropping and downloading files fail in the Media Library.

The `ACL` change is required. A bucket that blocks public ACLs rejects the default `public-read` ACL, and a bucket with ACLs disabled rejects the `public-read` and `private` ACLs. Removing the `ACL` key is not enough: without the key, the provider falls back to `public-read`.

## IAM policy

Whether Strapi uses an IAM role or an access key, scope the permissions to the one bucket used by the Media Library. With the default provider configuration, the provider needs the following actions:

| Action | Needed in | Why the provider needs the action |
| --- | --- | --- |
| `s3:PutObject` | All modes | Uploads files and their generated formats, and writes the new file on replacement. |
| `s3:DeleteObject` | All modes | Deletes files and their generated formats, and deletes the previous file on replacement. |
| `s3:GetObject` | Private bucket with signed URLs | Authorizes downloads through signed URLs, since S3 checks the permissions of the identity that signed the URL. |
| `s3:ListBucket` | Private bucket with signed URLs | Lets S3 return a `404 Not Found` error instead of a `403 Access Denied` error when a signed URL points to a file that does not exist. The provider never lists the bucket. |
| `s3:PutObjectAcl` | Public bucket, private bucket with signed URLs | Sets the ACL that the provider sends with each upload. Not needed with a CloudFront distribution, where the provider sends no ACL. |

The following policy grants all 5 actions on a bucket named `my-bucket`. Remove the actions that your file access mode does not need.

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

The [extended provider options](/cms/configurations/media-library-providers/amazon-s3#extended-provider-options) need additional permissions. For instance, [object tagging](/cms/configurations/media-library-providers/amazon-s3#object-tagging) requires `s3:PutObjectTagging`, and [AWS Key Management Service (KMS) encryption](/cms/configurations/media-library-providers/amazon-s3#server-side-encryption) requires permissions on the KMS key.

## AWS credentials

The provider creates a single AWS client from the `s3Options` configuration. Strapi uses the credentials of this client to upload files, delete files, and sign download URLs. The provider has no option to use a separate set of credentials for downloads. With a public bucket or a CloudFront distribution, downloads do not use the Strapi credentials at all.

### IAM role (recommended)

Running Strapi under an IAM role removes the need to store a long-lived access key, and therefore to rotate it. The IAM role can be an EC2 instance profile, an ECS task role, or an IAM role for an EKS service account.

To use an IAM role:

1. Attach the [IAM policy](#iam-policy) to the IAM role.
2. Remove the `credentials` object from `s3Options` in the provider configuration (see the example below). Without the `credentials` object, the AWS SDK resolves the temporary credentials of the IAM role through its default credential provider chain.
3. Make sure the `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` environment variables are not set for the Strapi process. The AWS SDK reads these standard variables, and shared credentials files such as `~/.aws/credentials`, before the credentials of the IAM role.

The following example uses a [private bucket with signed URLs](#private-bucket-with-signed-urls):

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

Passing `credentials: fromNodeProviderChain()` (see the AWS credential provider functions in the [basic example](/cms/configurations/media-library-providers/amazon-s3#basic-example)) has the same effect as removing the `credentials` object.

:::caution
Keeping `credentials` with values read from unset environment variables, such as `accessKeyId: env('AWS_ACCESS_KEY_ID')`, does not fall back to the IAM role. Remove the whole `credentials` object instead.
:::

The credentials of an IAM role are temporary, and a signed URL stops working when the credentials that signed the URL expire. The AWS SDK keeps using cached credentials until shortly before they expire, so a signed URL can stop working before `params.signedUrlExpires` elapses. The longer `params.signedUrlExpires`, the more likely this early expiry.

### Access key

If Strapi cannot run under an IAM role, create an IAM user dedicated to Strapi, attach the [IAM policy](#iam-policy) to that user, and pass the access key in the `credentials` object of `s3Options` (see the [basic example](/cms/configurations/media-library-providers/amazon-s3#basic-example)). Read the key from environment variables rather than writing the key in the configuration file, and rotate the key regularly.
