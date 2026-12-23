---
title: CLI
displayed_sidebar: cmsSidebar
description: Fast-track local install for getting Strapi running on your computer in less than a minute.
pagination_prev: cms/installation
pagination_next: cms/installation/docker
tags:
- installation
- Command Line Interface (CLI)
- database
- MySQL
- PostgreSQL
---

import InstallPrerequisites from '/docs/snippets/installation-prerequisites.md'
import SupportedDatabases from '/docs/snippets/supported-databases.md'
import PushToGitHub from '/docs/snippets/push-to-github.md'

# Installing from CLI

<Tldr>

The Strapi CLI is the fastest way to install Strapi locally using `npx create-strapi@latest`, with options to configure TypeScript, databases (`--dbclient`, `--dbhost`, etc.), and other setup preferences via command-line flags.

</Tldr>


Strapi CLI (Command Line Interface) installation scripts are the fastest way to get Strapi running locally. The following guide is the installation option most recommended by Strapi.

## Preparing the installation

<InstallPrerequisites components={props.components} />
A supported database is also required for any Strapi project:
<SupportedDatabases components={props.components} />

## Creating a Strapi project

Follow the steps below to create a new Strapi project, being sure to use the appropriate command for your installed package manager:

1. In a terminal, run the following command:

    <Tabs groupId="yarn-npm">

    <TabItem value="npm" label="NPM">

    ```bash
    npx create-strapi@latest
    ```

    <details>
    <summary>Additional explanations for the command:</summary>

    * `npx` runs a command from a npm package
    * `create-strapi` is the Strapi package
    * `@latest` indicates that the latest version of Strapi is used

    :::tip
    The older `npx create-strapi-app@latest` command still works and will provide the exact same experience as the newer `npx create-strapi@latest` command.
    :::

    Instead of npx, the traditional npm command can be used too, with `npm create strapi@latest`.

    Please note the additional dash between create and strapi when using npx: `npx create-strapi` vs. `npm create strapi`.
    </details>
    
    </TabItem>

    <TabItem value="pnpm" label="pnpm">

    :::note
    On Strapi Cloud, the pnpm version is managed by [Corepack](https://github.com/nodejs/corepack#readme): the version pinned in your project's `package.json` `packageManager` field is honored automatically, or Corepack's bundled default is used if none is pinned. For details, see [Package manager version](/cloud/projects/settings#modifying-node-version).
    :::

    ```bash
    pnpm create strapi
    ```
    
    </TabItem>

    </Tabs>

2. The terminal will ask you a few questions. For each of them, if you press `Enter` instead of typing something, the default answer will be used. Most questions default to Yes, but the question about starting with an example structure and data defaults to No:

  ![Terminal prompts at installation](/img/assets/installation/prompts.png)

  :::tip
  You can skip these questions using various options passed to the installation command. Please refer to the [table](#cli-installation-options) for the full list of available options.
  :::

3. _(optional)_ If you answered `n` for "no" to the default (SQLite) database question, the CLI will ask for more questions about the database:

    * Use arrow keys to select the database type you want, then press `Enter`.
    * Give the database a name, define the database host address and port, define the database admin username and password, and define whether the database will use a SSL connection.<br/>For any of these questions, if you press `Enter` without typing anything, the default value (indicated in parentheses in the terminal output) will be used.

Once all questions have been answered, the script will start creating the Strapi project.

### CLI installation options

The above installation guide only covers the basic installation option using the CLI. There are other options that can be used when creating a new Strapi project, for example:

| Option                              | Description                                                                                                                                                                                                                                     |
|-------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `--no-run`                          | Do not start the application after it is created. Only applies with `--quickstart`, since the application is not started otherwise.                                                                                                              |
| `--ts`<br/>`--typescript`           | Initialize the project with TypeScript (default)                                                                                                                                                                                                |
| `--js`<br/>`--javascript`           | Initialize the project with JavaScript                                                                                                                                                                                                          |
| `--use-npm`                         | Force the usage of <ExternalLink to="https://www.npmjs.com/" text="npm"/> as the project package manager                                                                                                                                        |
| `--use-pnpm`                        | Force the usage of <ExternalLink to="https://pnpm.io/" text="pnpm"/> as the project package manager                                                                                                                                             |
| `--use-yarn`                        | Force the usage of <ExternalLink to="https://yarnpkg.com/" text="yarn"/> as the project package manager                                                                                                                                         |
| `--install`                         | Install all dependencies, skipping the related CLI prompt                                                                                                                                                                                       |
| `--no-install`                      | Do not install all dependencies, skipping the related CLI prompt                                                                                                                                                                                |
| `--git-init`                        | Initialize a git repository, skipping the related CLI prompt                                                                                                                                                                                    |
| `--no-git-init`                     | Do not initialize a git repository, skipping the related CLI prompt                                                                                                                                                                             |
| `--example`                         | Add example data, skipping the related CLI prompt                                                                                                                                                                                               |
| `--no-example`                      | Do not add example data, skipping the related CLI prompt                                                                                                                                                                                        |
| `--non-interactive`                 | Skip all interactive prompts and use defaults (TypeScript, install dependencies, initialize git, SQLite database, no example data). The `<directory>` argument is required when using this flag. The CLI also switches to this mode on its own in some cases, see [Automatic non-interactive mode](#automatic-non-interactive-mode).            |
| `--interactive`                     | Show the interactive prompts even for a coding agent, in a CI environment, or without a terminal. You cannot combine `--interactive` with `--non-interactive`.                                                                                                        |
| `--agent <name>`                    | Name the coding agent that runs the command. The CLI switches to non-interactive mode for this run, unless you also pass `--interactive`, and uses the name for anonymous [usage information](/cms/usage-information). You can also set the `STRAPI_AGENT` environment variable instead. If both are set, `--agent` is used. |
| `--admin-email <email>`             | Create the first administrator with this email. Requires `--admin-password` or the `STRAPI_INITIAL_ADMIN_PASSWORD` environment variable. See [Creating the first administrator](#creating-the-first-administrator). |
| `--admin-password <password>`       | Password of the first administrator. Requires `--admin-email`. |
| `--admin-firstname <first name>`    | First name of the first administrator. Requires `--admin-email`. Defaults to `Admin`. |
| `--skip-db`                         | Skip all database-related prompts and create a project with the default (SQLite) database                                                                                                                                                       |
| `--template <template-name-or-url>` | Create the application based on a given template.<br/>Additional options for templates are available, see the [templates documentation](/cms/templates) for details.                                                                            |
| `--dbclient <dbclient>`             | Define the database client to use by replacing `<dbclient>` in the command by one of the these values:<ul><li>`sqlite` for a SQLite database (default)</li><li>`postgres` for a PostgreSQL database</li><li>`mysql` for a MySQL database</li></ul> |
| `--dbhost <dbhost>`                 | Define the database host to use by replacing `<dbhost>` in the command by the value of your choice                                                                                                                                              |
| `--dbport <dbport>`                 | Define the database port to use by replacing `<dbport>` in the command by the value of your choice                                                                                                                                              |
| `--dbname <dbname>`                 | Define the database name to use by replacing `<dbname>` in the command by the value of your choice                                                                                                                                              |
| `--dbusername <dbusername>`         | Define the database username to use by replacing `<dbusername>` in the command by the value of your choice                                                                                                                                      |
| `--dbpassword <dbpassword>`         | Define the database password to use by replacing `<dbpassword>` in the command by the value of your choice                                                                                                                                      |
| `--dbssl <dbssl>`                   | Define that SSL is used with the database, by passing `--dbssl=true` (No SSL by default)                                                                                                                                                        |
| `--dbfile <dbfile>`                 | For SQLite databases, define the database file path to use by replacing `<dbfile>` in the command by the value of your choice. Defaults to `.tmp/data.db`. If an empty value is passed, it also falls back to `.tmp/data.db`.                                                                                                                 |
| `--quickstart`                      | (**Deprecated in Strapi 5**)<br/>Directly create the project in quickstart mode. Use `--non-interactive` instead.                                                                                                                             |

:::note Notes
* If you do not pass a `--use-npm|pnpm|yarn` option, the installation script will use whatever package manager was used with the create command to install all dependencies (e.g., `npm create strapi` will install all the project's dependencies with npm).
* To configure a database other than SQLite with options, pass all of the `--dbclient`, `--dbhost`, `--dbport`, `--dbname`, `--dbusername`, and `--dbpassword` options. If only some of them are passed, the command stops and lists the missing options.
* The command stops with an error if you combine incompatible options:
  * `--ts` and `--js`,
  * `--ts` or `--js` with `--template`,
  * `--example` with `--template`,
  * more than one of `--use-npm`, `--use-pnpm`, and `--use-yarn`,
  * `--quickstart` or `--non-interactive` without a `<directory>` argument,
  * `--admin-email` with `--no-install`, or `--admin-email` when you answer "no" to the install prompt.
* The `--enable-ab-tests`, `--no-enable-ab-tests`, and `--skip-cloud` options are still accepted so that existing scripts keep working, but they have no effect. The CLI no longer asks you to log in to Strapi Cloud.
* For additional information about database configuration, please refer to the [database configuration documentation](/cms/configurations/database).
* Experimental Strapi versions are released every Tuesday through Saturday at midnight GMT. You can create a new Strapi application based on the latest experimental release using `npx create-strapi@experimental`. Please use these experimental builds at your own risk. It is not recommended to use them in production.
:::

### Automatic non-interactive mode

The CLI switches to non-interactive mode on its own, even without the `--non-interactive` flag, in 3 cases:

* It detects that a coding agent runs it, from `--agent`, the `STRAPI_AGENT` environment variable, or environment variables that coding agents such as Claude Code, Cursor, or Codex set automatically in the shells where they run commands. Some agents run commands in a terminal without marking it as a CI environment, so without this detection the prompts would block them.
* It detects a CI environment.
* The input or the output has no terminal, for example when you pipe the command's output to another command.

In all 3 cases, the CLI logs the reason and uses your flags and the default values for the other options, the same as with `--non-interactive`. The `<directory>` argument is then required.

Use `--interactive` to keep the prompts for a coding agent, in a CI environment, or without a terminal. You cannot combine `--interactive` with `--non-interactive`.

### Creating the first administrator

The CLI never asks for an administrator. By default, it creates the project without one, and prints the `strapi admin:create-user` command to create it. You can also create the first administrator in the browser, the first time you open the admin panel.

To create the first administrator in the same run, pass `--admin-email` and a password. The CLI gives this administrator the role with full access to all features and settings (see [role-based access control](/cms/features/rbac)). A script or a coding agent can use these options to set up a project with no manual step:

```bash
npx create-strapi@latest my-project --non-interactive \
  --admin-email=kai@example.com \
  --admin-password='Gourmet1234' \
  --admin-firstname=Kai
```

Instead of `--admin-password`, you can set the `STRAPI_INITIAL_ADMIN_PASSWORD` environment variable. The variable keeps the password out of the process list. To also keep the password out of your shell history, set the variable without typing the value, for example from a secrets manager. If you pass both, `--admin-password` is used. The CLI removes the variable from its environment before it runs the install scripts, so the new project does not inherit it.

The password needs 8 characters or more, with a lowercase letter, an uppercase letter, and a number. It must not contain line breaks or other control characters.

The CLI checks the administrator options before it creates the project folder. It stops with an error in these cases:

* The email is empty or not a valid email address.
* The password does not follow the password rules.
* `--admin-email` has no password, from `--admin-password` or from `STRAPI_INITIAL_ADMIN_PASSWORD`.
* `--admin-password` or `--admin-firstname` has no `--admin-email`.
* You use `--admin-email` with `--no-install`, or you answer "no" to the install prompt. The CLI needs the installed dependencies to create the administrator.

`STRAPI_INITIAL_ADMIN_PASSWORD` alone does not create an administrator.

The CLI creates the administrator after it installs the dependencies. If this step fails, the CLI keeps the project, logs the reason and the command to run again, and exits with code 1. It does not start the application.

:::tip Tip for coding agents
Do not invent the administrator details. Ask the developer for the email, the password, and the first name. If you run the CLI without administrator options, it prints the same instruction for agents.
:::

### Choosing a plan

A new project uses the CMS Community plan. To use the <GrowthBadge tooltip="The CMS Growth plan includes the Live Preview, Releases, and Content History features."/> or <EnterpriseBadge /> features, buy a license on the <ExternalLink to="https://strapi.io/pricing-self-hosted" text="pricing page"/>.

### Hosting your project

You can deploy a project to [Strapi Cloud](/cloud/intro). To host it online, you can choose to:

- host it yourself by pushing the project's code to a repository (e.g., on GitHub) before following the [deployment guide](/cms/deployment),
- or use the [Cloud CLI](/cloud/cli/cloud-cli) commands to log in to Strapi Cloud, link your local project to an existing Strapi Cloud project, and deploy it there.

If you want to host your project yourself and are not already familiar with GitHub, the following togglable content should get you started👇.

<PushToGitHub />

## Running Strapi

To start the Strapi application, run the following command in the project folder:

<Tabs groupId="yarn-npm">

<!-- <TabItem value="pnpm" label="pnpm">

```bash
pnpm develop
```

</TabItem> -->

<TabItem value="npm" label="NPM">

```bash
npm run develop
```

</TabItem>

</Tabs>

The first time you open the admin panel, it asks you to create the first administrator, unless you created one with [`--admin-email`](#creating-the-first-administrator).

:::info Where is my content?
For self-hosted Strapi projects, all your content is saved in a database file (by default, SQLite) found in the `.tmp` subfolder in your project's folder. So anytime you start the Strapi application from the folder where you created your Strapi project, your content will be available (see [database configuration](/cms/configurations/database) for additional information).

If the content was added to a Strapi Cloud project, it is stored in the database managed with your Strapi Cloud project (see [advanced database configuration for Strapi Cloud](/cloud/advanced/database) for additional information).
:::
