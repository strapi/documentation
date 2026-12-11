---
title: Command Line Interface
displayed_sidebar: cmsSidebar
description: Strapi comes with a full featured Command Line Interface (CLI) which lets you scaffold and manage your project in seconds.
sidebar_label: Strapi CLI
toc_max_heading_level: 3
tags:
  - Command Line Interface (CLI)
  - strapi develop
  - strapi start
  - strapi build
  - strapi export
  - strapi import
  - strapi transfer
  - strapi report
  - strapi enterprise install
---

# Command Line Interface (CLI)

<Tldr>

Strapi comes with a full featured Command Line Interface (CLI) which lets you scaffold and manage your project in seconds. The CLI works with both the `yarn` and `npm` package managers.

</Tldr>

Strapi CLI commands on the present page are grouped by category:

| Category | Commands |
|---|---|
| [Development](#development) | `develop`, `start`, `build`, `console` |
| [Cloud](#cloud) | `login`, `link`, `deploy`, `logout` |
| [Data management](#data-management) | `export`, `import`, `transfer` |
| [Project information](#project-information) | `report`, `telemetry:disable`, `telemetry:enable`, `version`, `help` |
| [Configuration](#configuration) | `configuration:dump`, `configuration:restore` |
| [Administration](#administration) | `admin:create-user`, `admin:reset-user-password`, `admin:list-users`, `admin:active-user`, `admin:block-user`, `admin:delete-user`, `admin:reset-user-mfa`, `admin:unlock-user-mfa` |
| [Code generation](#code-generation) | `generate`, `openapi generate`, `templates:generate`, `ts:generate-types`, `rename:field` |
| [Listing](#listing) | `routes:list`, `policies:list`, `middlewares:list`, `content-types:list`, `components:list`, `hooks:list`, `controllers:list`, `services:list` |
| [Enterprise](#enterprise) | `enterprise install` |

:::caution
Interactive commands such as `strapi admin:create-user` don't display prompts with `npm`. Please consider using the `yarn` package manager.
:::

## General considerations

It is recommended to install Strapi locally only, which requires prefixing all of the following `strapi` commands with the package manager used for the project setup (e.g `npm run strapi help` or `yarn strapi help`) or a dedicated node package executor (e.g. `npx strapi help`).

:::note The format for passing options differs between npm and yarn

* To pass options with `npm` use the following syntax:<br/>
   `npm run strapi <command> -- --<option>`.

* To pass options with `yarn` use the following syntax:<br/>
   `yarn strapi <command> --<option>`
:::

<details>
<summary>ℹ️ Strapi v4 CLI commands removed from Strapi 5:</summary>

The `strapi install`, `strapi uninstall`, `strapi new`, and `strapi watch-admin` commands from Strapi v4 have been removed in Strapi 5:

| Strapi v4 command         | Strapi 5 equivalent                                                                                                                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `strapi install [plugin]` | Use the npx command corresponding to the plugin (found on the Marketplace, see [Marketplace](/cms/plugins/installing-plugins-via-marketplace))                                                     |
| `strapi new`              | Use the equivalent yarn or npx command to create a new Strapi project (see [CLI installation guide](/cms/installation/cli))                                                                        |
| `strapi watch-admin`      | `yarn develop` or `npm run develop` always starts the Strapi server in "watch-admin" mode. To disable this in Strapi 5, run `yarn develop --no-watch-admin` or `npm run develop --no-watch-admin`. |

</details>



## Security defaults for new projects

Projects scaffolded with `create-strapi-app` include security-hardened defaults pre-configured in the generated `config/` files and `.env`:

| Default | Configuration location | Purpose |
|---|---|---|
| `rest.strictParams: true` and `documents.strictParams: true` | `config/api.*` | Rejects requests with unknown query or body parameters (see [API configuration](/cms/configurations/api)). |
| `jwtManagement: 'refresh'` with `sessions.httpOnly: true` | `config/plugins.*` (users-permissions) | Enables refresh-token-based auth with HTTP-only session cookies for the Users & Permissions feature (see [Users & Permissions](/cms/features/users-permissions#jwt-management-modes)). |
| `upload.config.security.allowedTypes` and `upload.config.security.deniedTypes` | `config/plugins.*` (upload) | Restricts uploads to approved file types and blocks dangerous MIME types (see [Media Library](/cms/features/media-library#security)). |
| `JWT_SECRET` | `.env` | A randomly generated secret is included in the scaffolded `.env` file. |

All defaults can be adjusted in the corresponding configuration files to match your project's requirements.

## Development

These commands start and build your Strapi application during development.

### `strapi develop`

**Alias**: `dev`

Start a Strapi application with auto-reloading enabled.

Strapi modifies/creates files at runtime and needs to restart when new files are created. To achieve this, `strapi develop` adds a file watcher and restarts the application when necessary.

Strapi also adds middlewares to support HMR (Hot Module Replacement) for the administration panel. This allows you to customize the administration panel without having to restart the application or run a separate server.

```shell
strapi develop
options: [--bundler | --open | --no-open | --no-watch-admin | --no-build-admin | --polling | --debug | --silent]
```

- **strapi develop --bundler [bundler]**<br/>
  Selects the bundler for the admin panel build (`vite` or `webpack`).
- **strapi develop --open**<br/>
  Opens the administration panel in your default browser when the server starts, even if an administrator account already exists. Without `--open` or `--no-open`, Strapi only opens the browser at startup while no administrator account exists and [`autoOpen`](/cms/configurations/admin-panel#admin-panel-behavior) is not set to `false` in the `/config/admin` file.
- **strapi develop --no-open**<br/>
  Never opens the administration panel in your default browser, including on the first start when no administrator account exists yet.
- **strapi develop --no-watch-admin**<br/>
  Prevents the server from auto-reload when changes are made to the admin panel code.
- **strapi develop --no-build-admin**<br/>
  Prevents the admin panel from being built when `--no-watch-admin` is enabled.
- **strapi develop --polling**<br/>
  Watches for file changes in network directories.
- **strapi develop --debug**<br/>
  Enables debugging mode with verbose logs.
- **strapi develop --silent**<br/>
  Suppresses logs.
- **strapi develop --install-deps**<br/>
  Auto-installs missing admin peer dependencies (`react`, `react-dom`, `react-router-dom`, `styled-components`). This is enabled by default.
- **strapi develop --no-install-deps**<br/>
  Skips auto-installation of missing admin peer dependencies and fails immediately if any are missing.

:::warning
You should never use this command to run a Strapi application in production.
:::

### `strapi start`

Start a Strapi application with auto-reloading disabled.

This command is to run a Strapi application without restarts and file writes, primarily for use in production.
Certain features such as the Content-type Builder are disabled in the `strapi start` mode because they require application restarts. The `start` command can be prefaced with [environment variables](/cms/configurations/environment#strapi) to customize the application start.

### `strapi build`

Builds your admin panel.

```bash
strapi build
```

| Option              | Type | Description                                              |
| ------------------- | :--: | -------------------------------------------------------- |
| `--bundler [bundler]` | string | Bundler to use, `vite` or `webpack` (default: `vite`). The `webpack` bundler is deprecated. |
| `-d, --debug`        |  -   | Enable debugging mode with verbose logs (default: false) |
| `--minify`           |  -   | Minify the output (default: true)                        |
| `--silent`           |  -   | Don't log anything (default: false)                      |
| `--sourcemap`        |  -   | Produce sourcemaps (default: false)                      |
| `--stats`            |  -   | Print build statistics to the console (default: false)   |
| `--install-deps`     |  -   | Auto-installs missing admin peer dependencies (default: false) |

### `strapi console`

Start the server and evaluate commands in your application in real time.

```bash
strapi console
```

The `console` command compiles and loads your application, starts the server in the background, then opens a Node.js <ExternalLink to="https://en.wikipedia.org/wiki/Read%E2%80%93eval%E2%80%93print_loop" text="REPL"/>. The REPL provides a prompt based on your application's name and gives access to all Strapi APIs through the global `strapi` object. Closing the REPL by pressing `Ctrl-C` twice stops the HTTP server and exits the process. The [`destroy()`](/cms/configurations/functions#destroy) lifecycle functions do not run.

#### Available helpers

The `strapi` object exposes the following getters and methods to interact with your application:

- `strapi.services` and `strapi.service(uid)` to use [services](/cms/backend-customization/services)
- `strapi.controllers` and `strapi.controller(uid)` to call [controllers](/cms/backend-customization/controllers)
- `strapi.contentTypes` and `strapi.contentType(uid)` to inspect [content-types](/cms/backend-customization/models)
- `strapi.components` to list components
- `strapi.policies` and `strapi.policy(name)` for [policies](/cms/backend-customization/policies)
- `strapi.middlewares` and `strapi.middleware(name)` for [middlewares](/cms/backend-customization/middlewares)
- `strapi.plugins` and `strapi.plugin(name)` for plugins
- `strapi.hooks` and `strapi.hook(name)` for hooks
- `strapi.apis` and `strapi.api(name)` for APIs
- `strapi.db` to directly query the database through the [Query Engine API](/cms/api/query-engine), for example as follows:<br/><br/>
  ```js
  await strapi.db.query('api::article.article').findMany();
  ```

Use this environment to test code and inspect your project with direct access to all Strapi APIs.

:::note
Strapi uses a Node.js feature called <ExternalLink to="https://nodejs.org/api/async_context.html" text="AsyncLocalStorage"/> to make the context available anywhere.
:::

## Cloud

These commands interact with Strapi Cloud. See the [Cloud CLI](/cloud/cli/cloud-cli) documentation for details.

### `strapi login`

Logs in to Strapi Cloud (see [Cloud CLI](/cloud/cli/cloud-cli#strapi-login) documentation).

### `strapi link`

Links the local project to an existing Strapi Cloud project (see [Cloud CLI](/cloud/cli/cloud-cli#strapi-link) documentation).

### `strapi deploy`

Deploys a linked local project to Strapi Cloud (see [Cloud CLI](/cloud/cli/cloud-cli#strapi-deploy) documentation).

### `strapi logout`

Logs out from Strapi Cloud (see [Cloud CLI](/cloud/cli/cloud-cli#strapi-logout) documentation).

## Data management

These commands export, import, and transfer data between Strapi instances.

### `strapi export`

[Exports your project data](/cms/features/data-management). The default settings create a `.tar` file, compressed using `gzip` and encrypted using `aes-128-ecb`.

```bash
strapi export
```

The archive contains folders such as `configuration`, `entities`, `links`, and `schemas` with data stored in <ExternalLink to="https://jsonlines.org/" text="JSON lines" /> files. Use `--no-encrypt --no-compress` to generate a readable `.tar` that can be inspected or converted to other formats.

The exported file is automatically named using the format `export_YYYYMMDDHHMMSS` with the current date and timestamp. Alternately, you can specify the filename using the `-f` or `--file` flag. The following table provides all of the available options as command line flags:

| Option              |  Type  | Description                                                                                                                |
| ------------------- | :----: | -------------------------------------------------------------------------------------------------------------------------- |
| `--no-encrypt`      |   -    | Disables file encryption and disables the `key` option.                                                                    |
| `--no-compress`     |   -    | Disables file compression.                                                                                                 |
| `-k`, <br/>`--key`  | string | Passes the encryption key as part of the `export` command. <br/> The `--key` option can't be combined with `--no-encrypt`. |
| `-f`, <br/>`--file` | string | Specifies the export filename (tar) or output directory path (dir). Do not include a file extension for tar exports.       |
| `--format`          | string | Export format: `tar` (default) or `dir`. Directory exports require `--no-encrypt`.                                         |
| `--exclude`         | string | Exclude data using comma-separated data types. The available types are: `content`, `files`, `config`, and `media-library` (excludes both upload binaries and upload content type records). |
| `--only`            | string | Include only these data. The available types are: `content`, `files`, and `config`.                                        |
| `--exclude-content-types` | string | Comma-separated list of content-type UIDs to exclude from the export. Both entity records and relation links touching an excluded type are skipped. |
| `--only-content-types` | string | Comma-separated list of content-type UIDs to include in the export.                                                  |
| `--verbose`         |   -    | Enable verbose logs.                                                                                                       |
| `-h`, <br/>`--help` |   -    | Displays help for the `strapi export` command.                                                                             |

**Examples**

Export data with a custom filename (`myData.tar.gz.enc`):

```bash
strapi export -f myData
```

Export data without encryption:

```bash
strapi export --no-encrypt
```

Export data as an unpacked directory:

```bash
strapi export --format dir --no-encrypt -f my-export
```

### `strapi import`

[Imports data](/cms/features/data-management) into your project. The imported data must originate from another Strapi application. You must pass the `--file` option to specify the file or directory for the import action.

```bash
strapi import
```

The command accepts archives generated by `strapi export` (`.tar`, `.tar.gz`, `.tar.gz.enc`) and unpacked export directories. Compression and encryption are detected from the filename for archive imports. When `-f` points to a directory, encryption and compression are skipped automatically.

| Option         | Type   | Description                                                                           |
| -------------- | ------ | ------------------------------------------------------------------------------------- |
| `-k,` `--key`  | string | Provide the encryption key in the command instead of a subsequent prompt.             |
| `-f`, `--file` | string | Path to a `.tar[.gz][.enc]` archive or to an unpacked export directory.               |
| `--force`      | -      | Skip the confirmation prompt warning that the import deletes existing data. The decryption key prompt is still displayed if `--key` is not passed for an encrypted file. |
| `--exclude`    | string | Exclude data using comma-separated data types. The available types are: `content`, `files`, `config`, and `media-library` (excludes both upload binaries and upload content type records). |
| `--only`       | string | Include only these data. The available types are: `content`, `files`, and `config`.  |
| `--exclude-content-types` | string | Comma-separated list of content-type UIDs to exclude from the import. Both entity records and relation links touching an excluded type are skipped, and the excluded types are preserved on the destination. |
| `--only-content-types` | string | Comma-separated list of content-type UIDs to include in the import.                  |
| `--verbose`    | -      | Enable verbose logs.                                                                  |
| `-h`, `--help` | -      | Display the `strapi import` help commands.                                            |

**Examples**

Import data and pass an encryption key:

```bash
strapi import -f your-filepath-and-filename --key my-key
```

Import from an unpacked export directory:

```bash
strapi import -f ./my-export
```

### `strapi transfer`

[Transfers data](/cms/features/data-management/transfer) between 2 Strapi instances. This command is primarily intended for use between a local instance and a remote instance or 2 remote instances. The `transfer` command requires a Transfer token, which is generated in the destination instance Admin panel. See the [User Guide](/cms/features/data-management#admin-panel-settings) for detailed documentation on creating Transfer tokens.

:::caution
The destination Strapi instance should be running with the `start` command and not the `develop` command.
:::

| Option                       | Description                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--to [destinationURL]`      | Full URL of the `/admin` endpoint on the destination Strapi instance<br />(e.g. `--to https://my-beautiful-strapi-website/admin`)                 |
| `--to-token [transferToken]` | Transfer token for the remote Strapi destination                                                                                                  |
| `--from [sourceURL]`         | Full URL of the `/admin` endpoint of the remote Strapi instance to pull data from<br />(e.g., `--from https://my-beautiful-strapi-website/admin`) |
| `--from-token`               | Transfer token from the Strapi source instance.                                                                                                   |
| `--force`                    | Automatically answer "yes" to all prompts, including potentially destructive requests, and run non-interactively.                                 |
| `--exclude`                  | Exclude data using comma-separated data types. The available types are: `content`, `files`, `config`, and `media-library` (excludes both upload binaries and upload content type records). |
| `--only`                     | Include only these data. The available types are: `content`, `files`, and `config`.                                                               |
| `--exclude-content-types`    | Comma-separated list of content-type UIDs to exclude. Both entity records and relation links touching an excluded type are skipped.               |
| `--only-content-types`       | Comma-separated list of content-type UIDs to include. Only entity records and relation links for the listed types are transferred.                |
| `--throttle`                 | Time in milliseconds to inject an artificial delay between each transferred entity.                                                               |
| `--no-checksums`             | Disable end-to-end SHA-256 checksum verification for assets. Checksum verification is enabled by default when both the source and destination instances support it. |
| `--verbose`                  | Enable verbose logs.                                                                                                                              |
| `-h`, `--help`               | Displays the commands for `strapi transfer`.                                                                                                      |

:::caution
You can't pass both `--to` and `--from`. The command also stops with an error if you pass `--from` with `--to-token`, or `--to` with `--from-token`.
:::

If you pass neither `--to` nor `--from`, the command runs in interactive mode:

- It asks whether to pull data from a remote Strapi instance to the local one, or to push local data to a remote Strapi instance.
- It uses the `STRAPI_TRANSFER_URL` environment variable as the URL of the remote instance, or asks for the URL if the variable is not set.
- It uses the `--from-token` or `--to-token` option matching the chosen direction as the transfer token. Without this option, it uses the `STRAPI_TRANSFER_TOKEN` environment variable, or asks for the token if the variable is not set.

The `STRAPI_TRANSFER_URL` and `STRAPI_TRANSFER_TOKEN` environment variables are only read in interactive mode.

**Example**

```bash
strapi transfer --to http://example.com/admin --to-token my-transfer-token
```

## Project information

These commands display project details, manage telemetry, and show the installed version.

### `strapi report`

Prints out debug information useful for debugging and required when reporting an issue.

| Option                 | Description                   |
| ---------------------- | ----------------------------- |
| `-u`, `--uuid`         | Includes the project UUID     |
| `-d`, `--dependencies` | Includes project dependencies |
| `--all`                | Logs all the data             |

**Examples**

To include the project UUID and dependencies in the output:

```bash
strapi report --uuid --dependencies
```

To log everything, use the `--all` option:

```bash
strapi report --all
```

### `strapi telemetry:disable`

Disable data collection for the project (see [Usage Information](/cms/usage-information)).

```bash
strapi telemetry:disable
```

### `strapi telemetry:enable`

Re-enable data collection for the project after it was disabled (see [Usage Information](/cms/usage-information)).

```bash
strapi telemetry:enable
```

### `strapi version`

Print the currently installed Strapi version.
It will output the current globally installed version if this command is strapi is installed globally, or the current version of Strapi within a Strapi project if the command is run from a given folder containing a Strapi project.

```bash
strapi version
```

The `-v` and `--version` options print the same version number:

```bash
strapi --version
```

### `strapi help`

List CLI commands.

```bash
strapi help
```

## Configuration

These commands dump and restore your application's stored configuration.

### `strapi configuration:dump`

**Alias**: `config:dump`

Dumps configurations to a file or stdout to help you migrate to production.

The dump format will be a JSON array.

```bash title="strapi configuration:dump"

Options:
  -f, --file <file>  Output file, default output is stdout
  -p, --pretty       Format the output JSON with indentation and line breaks (default: false)
```

**Examples**

- `strapi configuration:dump -f dump.json`
- `strapi config:dump --file dump.json`
- `strapi config:dump > dump.json`

All these examples are equivalent.

:::caution
When configuring your application you often enter credentials for third party services (e.g authentication providers). Be aware that those credentials will also be dumped into the output of this command.
In case of doubt, you should avoid committing the dump file into a versioning system. Here are some methods you can explore:

- Copy the file directly to the environment you want and run the restore command there.
- Put the file in a secure location and download it at deploy time with the right credentials.
- Encrypt the file before committing and decrypt it when running the restore command.

:::

### `strapi configuration:restore`

**Alias**: `config:restore`

Restores a configuration dump into your application.

The input format must be a JSON array.

```bash
strapi configuration:restore

Options:
  -f, --file <file>          Input file, default input is stdin
  -s, --strategy <strategy>  Strategy name, one of: "replace", "merge", "keep". Defaults to: "replace"
```

**Examples**

- `strapi configuration:restore -f dump.json`
- `strapi config:restore --file dump.json -s replace`
- `cat dump.json | strapi config:restore`
- `strapi config:restore < dump.json`

All these examples are equivalent.

**Strategies**

When running the restore command, you can choose from three different strategies:

- **replace**: Will create missing keys and replace existing ones.
- **merge**: Will create missing keys and merge existing keys with their new value.
- **keep**: Will create missing keys and keep existing keys as is.

## Administration

These commands manage administrator accounts for the Strapi admin panel.

### `strapi admin:create-user`

**Alias** `admin:create`

Creates an administrator.
Administrator's first name, last name, email, and password can be:

- passed as options
- or set interactively if you call the command without passing any option.

The password must follow the [password policy](/cms/features/admin-panel#configuring-the-password-policy) of your Strapi application. If it does not, the error message lists the rules that the password breaks. When the password is set interactively, it is checked after the last question and the command asks for the password again. When it is passed with `--password`, the command exits with an error.

**Example**

```bash

strapi admin:create-user --firstname=Kai --lastname=Doe --email=chef@strapi.io --password=Gourmet1234
```

**Options**

| Option          | Type   | Description                        | Required |
| --------------- | ------ | ---------------------------------- | -------- |
| -f, --firstname | string | The administrator's first name     | Yes      |
| -l, --lastname  | string | The administrator's last name      | No       |
| -e, --email     | string | The administrator's email          | Yes      |
| -p, --password  | string | New password for the administrator | No       |
| -h, --help      |        | display help for command           | No       |

### `strapi admin:reset-user-password`

**Alias** `admin:reset-password`

Reset an admin user's password.
You can pass the email and new password as options or set them interactively if you call the command without passing the options.

The new password must follow the [password policy](/cms/features/admin-panel#configuring-the-password-policy) of your Strapi application. If it does not, the error message lists the rules that the password breaks and the command exits with an error, whether the password is set interactively or passed with `--password`.

**Example**

```bash

strapi admin:reset-user-password --email=chef@strapi.io --password=Gourmet1234
```

**Options**

| Option         | Type   | Description               |
| -------------- | ------ | ------------------------- |
| -e, --email    | string | The user email            |
| -p, --password | string | New password for the user |
| -h, --help     |        | display help for command  |

### `strapi admin:list-users`

**Alias** `admin:list`

Displays a table listing all administrator accounts, including their ID, email, first and last name, active status, blocked status, and assigned roles.

When [two-factor authentication](/cms/features/two-factor-authentication) is enabled <FeatureFlagBadge feature="unstableAdminMfa" noTooltip />, the table also includes a _2FA_ column, which displays one of the following values for each administrator:

- `enrolled`: two-factor authentication is set up,
- `required`, followed by the end of the grace period once it has started: two-factor authentication is required but not set up yet,
- `locked`, followed by the date of the lock: the account is locked because two-factor authentication was not set up before the end of the grace period,
- `-`: two-factor authentication is neither set up nor required.

```bash
strapi admin:list-users
```

### `strapi admin:active-user`

**Alias** `admin:active`

Sets the active status of an administrator account. The email and active status can be passed as options or provided interactively if you call the command without options.

**Example**

```bash
strapi admin:active-user --email=chef@strapi.io --active=true
```

**Options**

| Option       | Type   | Description                                  | Required |
| ------------ | ------ | -------------------------------------------- | -------- |
| -e, --email  | string | The administrator's email                    | Yes      |
| -a, --active | string | The active status to set (`true` or `false`) | Yes      |
| -h, --help   |        | display help for command                     | No       |

### `strapi admin:block-user`

**Alias** `admin:block`

Sets the blocked status of an administrator account. The email and block status can be passed as options or provided interactively if you call the command without options.

**Example**

```bash
strapi admin:block-user --email=chef@strapi.io --block=true
```

**Options**

| Option      | Type   | Description                                   | Required |
| ----------- | ------ | --------------------------------------------- | -------- |
| -e, --email | string | The administrator's email                     | Yes      |
| -b, --block | string | The blocked status to set (`true` or `false`) | Yes      |
| -h, --help  |        | display help for command                      | No       |

### `strapi admin:delete-user`

**Alias** `admin:delete`

Deletes an existing administrator account. The email can be passed as an option or provided interactively if you call the command without options. The confirmation prompt is only shown in interactive mode: when the `--email` option is passed, the account is deleted without confirmation.

**Example**

```bash
strapi admin:delete-user --email=chef@strapi.io
```

**Options**

| Option          | Type   | Description                   | Required |
| --------------- | ------ | ----------------------------- | -------- |
| -e, --email     | string | The administrator's email     | Yes      |
| -h, --help      |        | display help for command      | No       |

### `strapi admin:reset-user-mfa` <FeatureFlagBadge feature="unstableAdminMfa" /> {#strapi-adminreset-user-mfa}

**Alias** `admin:reset-mfa`

Resets the [two-factor authentication](/cms/features/two-factor-authentication) of an administrator: their authenticator app, recovery codes, passkeys, and trusted devices are removed, and they are logged out of every device. The administrator can then log in with their password alone, and set up two-factor authentication again.

Use this command when an administrator lost both their authenticator app and their recovery codes and nobody else can reset it from the admin panel. Resetting two-factor authentication does not unlock a locked account: use [`admin:unlock-user-mfa`](#strapi-adminunlock-user-mfa) for that.

The command exits with an error when the `unstableAdminMfa` [future flag](/cms/configurations/features) is not enabled.

The email can be passed as an option or provided interactively if you call the command without options. The confirmation prompt is only shown in interactive mode.

**Example**

```bash
strapi admin:reset-user-mfa --email=chef@strapi.io
```

**Options**

| Option          | Type   | Description                   | Required |
| --------------- | ------ | ----------------------------- | -------- |
| -e, --email     | string | The administrator's email     | Yes      |
| -h, --help      |        | display help for command      | No       |

### `strapi admin:unlock-user-mfa` <FeatureFlagBadge feature="unstableAdminMfa" /> {#strapi-adminunlock-user-mfa}

**Alias** `admin:unlock-mfa`

Unlocks an administrator account that was locked because [two-factor authentication](/cms/features/two-factor-authentication) was not set up before the end of the grace period. The administrator can log in with their password again, and a new grace period starts at their next login.

Unlocking an account does not change its two-factor authentication. The command exits with an error if the account is not locked, or when the `unstableAdminMfa` [future flag](/cms/configurations/features) is not enabled.

The email can be passed as an option or provided interactively if you call the command without options. The confirmation prompt is only shown in interactive mode.

**Example**

```bash
strapi admin:unlock-user-mfa --email=chef@strapi.io
```

**Options**

| Option          | Type   | Description                   | Required |
| --------------- | ------ | ----------------------------- | -------- |
| -e, --email     | string | The administrator's email     | Yes      |
| -h, --help      |        | display help for command      | No       |

## Code generation

These commands scaffold APIs, content-types, and other project files.

### `strapi generate`

Generate APIs, [controllers](/cms/backend-customization/controllers), [content-types](/cms/backend-customization/models), [policies](/cms/backend-customization/policies), [middlewares](/cms/backend-customization/middlewares), [services](/cms/backend-customization/services), and [migrations](/cms/database-migrations).

```bash
strapi generate
```

The command displays an interactive menu with the following options:

- **api** - Generate a new API with controller and service
- **controller** - Generate a new controller
- **content-type** - Generate a new content type with schema
- **policy** - Generate a new policy
- **middleware** - Generate a new middleware
- **migration** - Generate a new database migration
- **service** - Generate a new service

![strapi generate GIF](/img/assets/cli/strapi-generate.gif)

The generator detects TypeScript or JavaScript automatically and creates files with the correct extension (`.ts` or `.js`).
Generated files include commented examples. Singular and plural names must be different and use **kebab-case format** <NamingConventions/>.

<ExpandableContent maxHeight="120px" showMoreText="Show more…" showLessText="Show less">

#### API generator

Creates an API with [controller](/cms/backend-customization/controllers) and [service](/cms/backend-customization/services) files.

**Generated file:** `controllers/[name].js|ts`, `services/[name].js|ts`, and `routes/[name].js|ts` (standard APIs only)

#### Content-type generator

Creates a content type schema with optional API files.

##### Available attribute types

| Type          | Description        |
| ------------- | ------------------ |
| `string`      | Short text         |
| `text`        | Long text          |
| `richtext`    | Rich text editor   |
| `email`       | Email field        |
| `password`    | Password field     |
| `integer`     | Whole number       |
| `biginteger`  | Large whole number |
| `float`       | Decimal number     |
| `decimal`     | Precise decimal    |
| `date`        | Date only          |
| `time`        | Time only          |
| `datetime`    | Date and time      |
| `timestamp`   | Unix timestamp     |
| `boolean`     | True/false         |
| `json`        | JSON data          |
| `enumeration` | Predefined values  |
| `media`       | File upload        |

##### Generated files

| Condition          | Generated files                                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content type only  | `content-types/[name]/schema.json`                                                                                                                       |
| With API bootstrap | <ul><li>`content-types/[name]/schema.json`</li><li>`controllers/[name].js\|ts`</li><li>`services/[name].js\|ts`</li><li>`routes/[name].js\|ts`</li></ul> |

##### Folder assignment

The generator also asks whether the content type should be added to a folder, to organize it in the admin panel (see [Organizing content-types with folders](/cms/features/content-type-builder#organizing-content-types-with-folders)):

1. Answer yes to the *Add this content type to a folder?* question.
2. Select an existing folder, or select *Create a new folder* and write the name of the new folder.

The assignment is written to the [content structure file](/cms/features/content-type-builder#code-based-configuration) of the project, and the folders that already exist are left untouched.

New folders are created at the root of the *Collection types* or *Single types* category, depending on the kind of the generated content type. Content types generated for a plugin are not added to folders.

#### Controller generator

Creates a [controller](/cms/backend-customization/controllers) file with basic action structure.

**Generated file:** `controllers/[name].js|ts`

#### Service generator

Creates a [service](/cms/backend-customization/services) file with basic structure.

**Generated file:** `services/[name].js|ts`

#### Policy generator

Creates a [policy](/cms/backend-customization/policies) file for access control.

**Generated file:** `policies/[name].js|ts`

#### Middleware generator

Creates a [middleware](/cms/backend-customization/middlewares) file for request processing.

**Generated file:** `middlewares/[name].js|ts`

#### Migration generator

Creates a timestamped [migration](/cms/database-migrations) file.

**Generated file:** `database/migrations/[timestamp].[name].js|ts`

#### Configuration options

The `strapi generate` interactive CLI may offer various configuration options depending on the chosen Strapi element to generate:

##### Destination choices

When creating a content-type, controller, policy, middleware, or service, you can choose its destination:

| Option              | Description                                          |
| ------------------- | ---------------------------------------------------- |
| **New API**         | Creates a new API folder                             |
| **Existing API**    | Adds to existing API folder                          |
| **Existing plugin** | Adds to existing plugin folder                       |
| **Root**            | Adds to project root (policies and middlewares only) |

##### Content-type specific options

When creating a content-type, you can choose to create a collection type or a single type (see [Content-Type Builder](/cms/features/content-type-builder) documentation for differences):

| Type                | Description          | Example            |
| ------------------- | -------------------- | ------------------ |
| **Collection Type** | For multiple entries | Articles, users    |
| **Single Type**     | For a single entry   | Homepage, settings |

You will also have to define various types of names. The following table explains their differences. Only the display name needs to be manually defined, and you can press Enter to accept the default suggested name for the singular and plural names. Singular and plural names matter for API endpoints (see [REST API](/cms/api/rest#endpoints) documentation for details):

| Field             | Format         | Description               | Example    |
| ----------------- | -------------- | ------------------------- | ---------- |
| **Display name**  | Human-readable | Name shown in admin panel | Blog Post  |
| **Singular name** | Kebab-case     | Used for API endpoints    | blog-post  |
| **Plural name**   | Kebab-case     | Used for collections      | blog-posts |

</ExpandableContent>

### `strapi openapi generate`

[Generate OpenAPI specifications](/cms/api/openapi) for your Strapi application.

```bash
strapi openapi generate
```

| Option     | Type     | Default               | Description                                      |
| ---------- | -------- | --------------------- | ------------------------------------------------ |
| `-o, --output` | `string` | `./specification.json` | Output file path for the generated specification. The default file is created in the current working directory. |

#### Examples

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="Yarn">

```bash
# Generate OpenAPI specification (default)
yarn strapi openapi generate

# Generate with custom output path
yarn strapi openapi generate --output ./docs/api-spec.json
```

</TabItem>
<TabItem value="npm" label="NPM">

```bash
# Generate OpenAPI specification (default)
npm run strapi openapi generate

# Generate with custom output path
npm run strapi openapi generate -- --output ./docs/api-spec.json
```

</TabItem>
</Tabs>

### `strapi templates:generate`

:::caution Deprecated
The `templates:generate` command is deprecated and will be removed in the next major release. The command no longer generates any file: it only prints a deprecation warning.
:::

```bash
strapi templates:generate <path>
```

To create a template, use an existing Strapi application folder as the template (see [Creating a template](/cms/templates#creating-a-template)).

### `strapi ts:generate-types`

Generate [TypeScript](/cms/typescript) typings for the project schemas.

```bash
strapi ts:generate-types
```

- **strapi ts:generate-types --debug** or **strapi ts:generate-types -d**<br />
  Generate typings with the debug mode enabled, displaying a detailed table of the generated schemas.
- **strapi ts:generate-types --silent** or **strapi ts:generate-types -s**<br/>
  Generate typings with the silent mode enabled, completely removing all the logs in the terminal. Cannot be combined with `debug`
- **strapi ts:generate-types --out-dir &#60;path&#62;** or **strapi ts:generate-types -o &#60;path&#62;**<br/>
  Generate typings specifying the output directory in which the file will be created.

:::caution
Strapi requires the project types to be generated in the `types` directory for them to work. The `--out-dir` option should not be used for most cases. However, it can be useful for cases such as generating a second copy to compare the difference between your existing and updated types after changing your content structure.
:::

### `strapi rename:field`
<VersionBadge version="5.57.0" />

Rename a field of a content-type or a component and generate the [database migration](/cms/database-migrations) that preserves its data.

```bash
strapi rename:field <uid> <oldName> <newName>
```

| Argument    | Description                                                                       |
| ----------- | --------------------------------------------------------------------------------- |
| `<uid>`     | Unique identifier of the content-type or component (e.g., `api::article.article`) |
| `<oldName>` | Current name of the field                                                         |
| `<newName>` | New name of the field                                                             |

The command updates the schema file and writes a migration file in the `./database/migrations` folder, then prints its path. The migration renames the underlying database column or table instead of recreating it, so the existing data is kept. It runs once, at the next startup of the application.

This is the command-line equivalent of renaming a field in the [Content-type Builder](/cms/features/content-type-builder#fields). Since the command-line cannot ask for a confirmation, it refuses a rename it cannot migrate, for instance when the field is a polymorphic relation, and leaves the schema untouched.

#### Examples

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="Yarn">

```bash
yarn strapi rename:field api::article.article title heading
```

</TabItem>
<TabItem value="npm" label="NPM">

```bash
npm run strapi rename:field api::article.article title heading
```

</TabItem>
</Tabs>

## Listing

These commands list registered elements in your Strapi project.

### `strapi routes:list`

Display a list of all the available [routes](/cms/backend-customization/routes).

```bash
strapi routes:list
```

### `strapi policies:list`

Display a list of all the registered [policies](/cms/backend-customization/policies).

```bash
strapi policies:list
```

### `strapi middlewares:list`

Display a list of all the registered [middlewares](/cms/backend-customization/middlewares).

```bash
strapi middlewares:list
```

### `strapi content-types:list`

Display a list of all the existing [content-types](/cms/backend-customization/models).

```bash
strapi content-types:list
```

### `strapi components:list`

Display a list of all the registered components.

```bash
strapi components:list
```

### `strapi hooks:list`

Display a list of all the available hooks.

```bash
strapi hooks:list
```

### `strapi controllers:list`

Display a list of all the registered [controllers](/cms/backend-customization/controllers).

```bash
strapi controllers:list
```

### `strapi services:list`

Display a list of all the registered [services](/cms/backend-customization/services).

```bash
strapi services:list
```

## Enterprise

These commands install Strapi Enterprise plugins from the Strapi package registry.

### `strapi enterprise install`

<EnterpriseBadge />

Install [Strapi Enterprise plugins](/cms/plugins/installing-enterprise-plugins) from the Strapi package registry. Without plugin names, the command lists the plugins your license includes so you can choose which ones to install. Plugins outside your license appear below the list, and you cannot select them.

```bash
strapi enterprise install [packages...]
```

| Argument | Description |
|---|---|
| `packages` | Optional. One or more plugin names, with or without the `@strapi-enterprise/` prefix, and optionally a version, tag, or range, for instance `plugin-byok@1.0.0` or `plugin-byok@^1.0.0`. |

The command:

1. Reads your license or asks for it.
2. On first run, sets up access to the registry in your user-level `~/.npmrc` or `~/.yarnrc.yml` file.
3. Installs the version you name or, by default, the newest stable version compatible with the application's Strapi version, with npm, pnpm, or Yarn.
4. Shares the setup guide for each installed plugin.

#### Examples

<Tabs groupId="yarn-npm">

<TabItem value="yarn" label="Yarn">

```bash
# Choose plugins from a list
yarn strapi enterprise install

# Install a plugin by name
yarn strapi enterprise install plugin-byok

# Install a specific version
yarn strapi enterprise install plugin-byok@1.0.0
```

</TabItem>
<TabItem value="npm" label="NPM">

```bash
# Choose plugins from a list
npm run strapi enterprise install

# Install a plugin by name
npm run strapi enterprise install plugin-byok

# Install a specific version
npm run strapi enterprise install plugin-byok@1.0.0
```

</TabItem>
<TabItem value="pnpm" label="pnpm">

```bash
# Choose plugins from a list
pnpm strapi enterprise install

# Install a plugin by name
pnpm strapi enterprise install plugin-byok

# Install a specific version
pnpm strapi enterprise install plugin-byok@1.0.0
```

</TabItem>
</Tabs>
