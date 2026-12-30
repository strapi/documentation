---
title: Data import 
description: Import data using the Strapi CLI
displayed_sidebar: cmsSidebar
canonicalUrl: https://docs.strapi.io/cms/features/data-management/import.html
pagination_prev: cms/features/data-management
pagination_next: cms/features/data-management/export
tags:
- data management system
- data import
- exclude option
- force option
- metadata.json file
- strapi import
- tar.gz.enc file 
---

# Data import

<Tldr>

The `strapi import` command restores project data from an encrypted or compressed archive, including content, configuration, files, and schemas. It supports importing from `.tar.gz.enc` files or unpacked directories, with options to exclude or include specific data types.

</Tldr>


The `strapi import` command is part of the [Data Management feature](/cms/features/data-management) and used to import data from a file or directory. By default, the `strapi import` command imports data from an encrypted and compressed `tar.gz.enc` file which includes:

- the project configuration,
- entities: all of your content,
- links: relations between your entities,
- assets: files stored in the uploads folder,
- schemas,
- the `metadata.json` file.

The archive follows the same structure as the one produced by [`strapi export`](/cms/features/data-management/export): a `.tar` containing `configuration`, `entities`, `links`, and `schemas` folders filled with numbered <ExternalLink to="https://jsonlines.org/" text="JSON lines" /> files, and an `assets` folder for the uploaded files. Compression (`.gz`) and encryption (`.enc`) are detected from the file extension, so a plain `.tar` can be imported as well. You can also point `-f` at an unpacked export directory (see [Import from a directory](#import-from-a-directory)).

The following documentation details the available options to customize your data import. The import command and all of the available options are run using the [Strapi CLI](/cms/cli#strapi-import).

:::warning

- `strapi import` deletes all existing data, including the database and uploads directory, before importing the backup file.
- The source and target schemas must match to successfully use `strapi import`, meaning all content types must be identical.
- Restored data does not include the `Admin users` table, which means that `createdBy` and `updatedBy` are empty in a restored instance.
- If you are using a cloud storage provider (e.g. Cloudinary, AWS S3, Azure Blob Storage, Google Cloud Storage), any media files whose database records are removed during import may be permanently deleted from the cloud provider via its delete API. This affects all environments sharing the same cloud storage account. To avoid unintended deletion of remote assets, ensure each environment uses an isolated storage bucket/account.

:::

## Understand the import archive

`strapi import` expects an archive with the same flat structure produced by [the `strapi export` command](/cms/features/data-management/export#understand-the-exported-archive):

- `configuration/`: project configuration files
- `entities/`: entity records
- `links/`: relations between entities
- `schemas/`: schema definitions
- `assets/`: uploaded files (`assets/uploads`) and their metadata (`assets/metadata`)
- `metadata.json`: metadata about the export

Except for `assets/`, each folder contains one or more `.jsonl` (<ExternalLink to="https://jsonlines.org/" text="JSON lines" />) files where each line represents a single record. The format allows you to edit or transform data before re‑importing it.

### Asset metadata validation

<VersionBadge version="5.54.0+" noTooltip />

Every file under `assets/uploads` ships with a metadata sidecar under `assets/metadata`. Before touching the destination, `strapi import` checks the following:

- every upload under `assets/uploads` has a matching sidecar under `assets/metadata`
- every sidecar contains valid JSON
- every sidecar describes a JSON object, rather than a list, a string, or `null`
- every sidecar declares the fields that asset restore requires
- the filename recorded in each sidecar matches the name of the upload that sidecar accompanies

An archive that fails any of these checks is rejected before the existing data is backed up or deleted, so the destination is left exactly as it was and the fix is to produce a new export. This is a preflight check, not a repair: Strapi does not reconstruct missing metadata or match assets by filename or hash.

The check is skipped when assets are excluded from the import, either with `--exclude files` or with an `--only` list that leaves them out.

To prepare an archive for manual review or modification:

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="Yarn">

```bash
yarn strapi export --no-encrypt --no-compress -f my-export
tar -xf my-export.tar
```

</TabItem>

<TabItem value="npm" label="NPM">

```bash
npm run strapi export -- --no-encrypt --no-compress -f my-export
tar -xf my-export.tar
```

</TabItem>

</Tabs>

After adjusting the `.jsonl` files, re‑create the archive (`tar -cf my-export.tar assets configuration entities links schemas metadata.json`) and import it with `strapi import -f my-export.tar`. If the export has no `assets` folder, leave `assets` out of the command. Encryption and compression are detected automatically based on the file extension.

:::caution
If the export contains an `assets` folder, keep it in the archive. Importing an archive or a directory without the `assets` folder deletes the existing uploaded files, including when the export was created with `--exclude files`. To leave the existing files untouched, pass [the `--exclude files` option](#exclude-data-types-during-import) to the import command.
:::

## Import from a directory

<VersionBadge version="5.42.0" />

Instead of a `.tar` archive, you can pass the path to an unpacked export directory. The directory must contain the same layout produced by [`strapi export --format dir`](/cms/features/data-management/export#export-to-a-directory) (`metadata.json`, `schemas/`, `entities/`, `links/`, `configuration/`, and optionally `assets/`). Encryption and compression are skipped automatically when importing from a directory.

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="Yarn">

```bash
yarn strapi import -f ./my-export
```

</TabItem>

<TabItem value="npm" label="NPM">

```bash
npm run strapi import -- -f ./my-export
```

</TabItem>

</Tabs>

Strapi detects that the path is a directory and reads the data files directly instead of extracting an archive.

## Specify the import file

To import data into a Strapi instance, use the `strapi import` command in the destination project root directory. Specify the file or directory to be imported using the `-f` or `--file` option. For archive imports, the filename, extension, and path are required. If the file is encrypted, you are prompted for the encryption key before the import starts. For directory imports, pass the path to the export directory (see [Import from a directory](#import-from-a-directory)).

### Example: Minimum command to import data from a file in the Strapi project root

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="yarn">

```bash
yarn strapi import -f /path/to/my/file/export_20221213105643.tar.gz.enc
```

</TabItem>

<TabItem value="npm" label="npm">

```bash
npm run strapi import -- -f /path/to/my/file/export_20221213105643.tar.gz.enc
```

</TabItem>

</Tabs>

### Example: Import a plain `.tar` archive

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="yarn">

```bash
yarn strapi import -f /path/to/my/file/backup.tar
```

</TabItem>

<TabItem value="npm" label="npm">

```bash
npm run strapi import -- -f /path/to/my/file/backup.tar
```

</TabItem>

</Tabs>

## Provide an encryption key

If you are importing data from an encrypted file the encryption key can be passed with the `strapi import` command by using the `-k` or `--key` option.

### Example: Pass the encryption key with the `strapi import` command

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="yarn">

```bash
yarn strapi import -f /path/to/my/file/export_20221213105643.tar.gz.enc --key my-encryption-key
```

</TabItem>

<TabItem value="npm" label="npm">

```bash
npm run strapi import -- -f /path/to/my/file/export_20221213105643.tar.gz.enc --key my-encryption-key
```

</TabItem>

</Tabs>

## Bypass all command line prompts

When using the `strapi import` command, you are required to confirm that the import will delete the existing database contents. The `--force` flag allows you to bypass this prompt. This option is useful for implementing `strapi import` programmatically. For programmatic use, you must also pass the `--key` option for encrypted files.

### Example of the `--force` option

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="yarn">

```bash
yarn strapi import -f /path/to/my/file/export_20221213105643.tar.gz.enc --force --key my-encryption-key
```

</TabItem>

<TabItem value="npm" label="npm">

```bash
npm run strapi import -- -f /path/to/my/file/export_20221213105643.tar.gz.enc --force --key my-encryption-key
```

</TabItem>

</Tabs>

## Exclude data types during import

The default `strapi import` command imports your content (entities and relations), files (assets), project configuration, and schemas. The `--exclude` option allows you to exclude content, files, and the project configuration by passing these items in a comma-separated string with no spaces between the types. You can't exclude the schemas, as schema matching is used for `strapi import`.

:::warning
Stages omitted with `--exclude` or `--only` are not wiped in your target instance: their existing data is preserved. For example, if you exclude `config`, the project configuration already present in your target instance is left untouched. Stages that are imported fully replace the corresponding data in the target instance.
:::

:::note
Media such as images consist of the file (asset) and the entity in the database. If you use the `--exclude` flag to remove assets, the database records are still included, and could render as broken links.
:::

### Example: exclude assets from an import

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="yarn">

```bash
yarn strapi import -f /path/to/my/file/export_20221213105643.tar.gz.enc --exclude files
```

</TabItem>

<TabItem value="npm" label="npm">

```bash
npm run strapi import -- -f /path/to/my/file/export_20221213105643.tar.gz.enc --exclude files
```

</TabItem>

</Tabs>

## Include only specified data types during import

The default `strapi import` command imports your content (entities and relations), files (assets), project configuration, and schemas. The `--only` option allows you to export only the listed items by passing a comma-separated string  with no spaces between the types. The available values are `content`, `files`, and `config`. Schemas are always imported, as schema matching is used for `strapi import`.

:::note
Media such as images consist of the file (asset) and the entity in the database. If you use the `--only` flag to import `content` the asset database records are still included, and could render as broken links.
:::

### Example: import only the project configuration

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="yarn">

```bash
yarn strapi import -f /path/to/my/file/export_20221213105643.tar.gz.enc --only config
```

</TabItem>

<TabItem value="npm" label="npm">

```bash
npm run strapi import -- -f /path/to/my/file/export_20221213105643.tar.gz.enc --only config
```

</TabItem>

</Tabs>

## Filter content types during import

<VersionBadge version="5.51.0" />

The `--exclude-content-types` and `--only-content-types` options let you scope an import to specific content types. Both options accept a comma-separated list of content-type UIDs (for example, `api::article.article`). Unknown UIDs are validated against the Strapi schema at startup.

:::warning Warning: Restore behavior
- When you use `--exclude-content-types`, data for the excluded types is **preserved** on the destination — the import does not wipe those records before restoring.
- When you use `--only-content-types`, the pre-import wipe is scoped to only the listed UIDs, leaving all other content in place.
:::

### Exclude specific content types from import

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="yarn">

```bash
yarn strapi import -f export_20221213105643.tar.gz.enc --exclude-content-types api::article.article
```

</TabItem>

<TabItem value="npm" label="npm">

```bash
npm run strapi import -- -f export_20221213105643.tar.gz.enc --exclude-content-types api::article.article
```

</TabItem>

</Tabs>

### Import only specific content types

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="yarn">

```bash
yarn strapi import -f export_20221213105643.tar.gz.enc --only-content-types api::article.article,api::category.category
```

</TabItem>

<TabItem value="npm" label="npm">

```bash
npm run strapi import -- -f export_20221213105643.tar.gz.enc --only-content-types api::article.article,api::category.category
```

</TabItem>

</Tabs>

<FeedbackPlaceholder />
