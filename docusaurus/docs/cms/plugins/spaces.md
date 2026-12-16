---
title: Spaces plugin
displayed_sidebar: cmsSidebar
toc_max_heading_level: 4
description: Split one Strapi project into spaces, one per brand, market, or site, each with its own content, team, media, and API tokens.
tags:
- plugins
- Enterprise feature
- Spaces
- multi-tenancy
- Control center
---

# Spaces plugin
<EnterpriseBadge tooltip="Spaces is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> <BetaBadge tooltip="This feature is currently in closed beta." />

<Tldr>
The Spaces plugin splits one Strapi project into spaces, such as one space per brand, market, or website. Each space has its own content, members, media, and API tokens, while the content model, the users, and the shared content stay in one project, managed from the Control center.
</Tldr>

A Strapi project usually serves one website. Teams that run several brands or markets often run one Strapi project for each, and keep the content models, the plugins, the upgrades, and the user lists of every project in sync by hand. With the Spaces plugin, the same teams run one project split into spaces. Content stays separate where it must, is shared where it makes sense, and the whole project runs on one deployment.

Spaces is a virtual separation inside one project: every space uses the same database, the same schemas, and the same media storage. A project that needs infrastructure isolation per tenant, such as a separate database for compliance reasons, still needs separate Strapi projects.

<IdentityCard isPlugin>
  <IdentityCardItem icon="credit-card" title="Plan">CMS Enterprise plan, with Spaces as a paid add-on</IdentityCardItem>
  <IdentityCardItem icon="navigation-arrow" title="Location">Spaces are declared in `/src/spaces`, and each content type sets its mode in its schema. The admin panel adds a space switcher, the Control center, and the *Settings > Spaces* page.</IdentityCardItem>
  <IdentityCardItem icon="package" title="Package name">`@strapi-enterprise/plugin-spaces`</IdentityCardItem>
  <IdentityCardItem icon="plus-square" title="Additional resources">[Installing Enterprise plugins](/cms/plugins/installing-enterprise-plugins)</IdentityCardItem>
</IdentityCard>

:::prerequisites
- A license for the CMS Enterprise plan.
- The [Spaces add-on](https://strapi.io/contact-sales).
- Strapi 5.67.0 or later.
- The [new Media Library](/cms/features/media-library). <!-- TODO: confirm whether the legacy Media Library (`useLegacyMediaLibrary`) works with Spaces. -->
:::

The Spaces plugin adds a few concepts to a Strapi project. The Spaces documentation pages use them with the following meaning below:

| Concept | Description |
|---|---|
| Space | A part of the project that holds the content of one brand, market, or site. A space has its own content, members, media, and API tokens. Editors who work in a space only see that space and the central content. |
| Control center | The layer above all spaces. It is not a space and holds no content of its own. From the Control center, administrators manage the central content, the content of every space, the users and roles, and the project settings. |
| Central content | Content managed from the Control center and available read-only in every space, such as legal pages or a shared product catalog. |
| Per-space content | Content owned by one space. Each space creates and manages its own entries, and never sees the entries of other spaces. |
| Place | A space or the Control center. Roles are made available in places, and users hold roles in places. |
| Space token | An API token bound to one space. It reads the content of its space and the central content, and writes only the content of its space. |
| Project-wide token | An API token with no space. It reads the content of every space and the central content. |

## Installation

The Spaces plugin installs from the Strapi package registry, like every [Enterprise plugin](/cms/plugins/installing-enterprise-plugins):

<Tabs groupId="yarn-npm">
<TabItem value="yarn" label="Yarn">

```bash
yarn strapi enterprise install plugin-spaces
```

</TabItem>
<TabItem value="npm" label="NPM">

```bash
npm run strapi enterprise install plugin-spaces
```

</TabItem>
<TabItem value="pnpm" label="pnpm">

```bash
pnpm strapi enterprise install plugin-spaces
```

</TabItem>
</Tabs>

The plugin works on self-hosted projects and on projects hosted on Strapi Cloud.

<!-- TODO: document how a Strapi Cloud project gets access to the package registry, if it needs extra steps. -->

Installing the plugin changes nothing for the existing project until you declare a space:

- Every existing content type is central.
- Every existing file and folder is central.
- Every existing role, except Super Admin, becomes available in the Control center, and each user keeps their roles there.
- Every existing API token becomes a Project-wide token, and keeps reading all content.

:::caution
The first start with the plugin rebuilds the unique indexes of your content types, so that a unique value can exist once in each space. If your project sets `database.settings.forceMigration` to `false`, turn it on for that first start, otherwise Strapi does not start.
:::

### License and number of spaces

The license sets how many spaces the project can run. A Spaces license includes 1 space, and each additional space bought adds 1 more: a license with 2 additional spaces allows 3 spaces. The Control center does not count as a space. In development mode, *Settings > Spaces* refuses to create a space beyond this limit.

When the project declares at least one space in `/src/spaces`, Strapi checks the license. The check fails when:

- the license has expired,
- there is no license, or the license does not include Spaces,
- `/src/spaces` holds more space files than the license allows.

When the check fails, Strapi still starts, but creating is turned off in the whole project, in every space and in the Control center:

- Creating entries, including duplicating them, uploading files, and creating releases, review workflows, admin users, roles, API tokens, admin tokens, transfer tokens, and spaces are refused, in the admin panel and in the REST, GraphQL, and MCP APIs. Refused requests answer with a 403 error that gives the reason.
- Reading, updating, publishing, unpublishing, and deleting keep working.
- A banner at the top of every page of the admin panel explains why creating is turned off. The create buttons are hidden, and the **Create new space** button of *Settings > Spaces* is disabled.
- Strapi still applies the files of `/src/spaces` at start, and server code that runs outside a request, such as cron jobs, can still create.

To fix the license check:

- Update the license, by contacting Strapi Sales or Support.
- Remove space files to go back under the limit. Removing a space file deletes the space and all its content at the next start (see [Deleting a space](#deleting-a-space)).
- To go back to a single project, [uninstall the plugin or turn it off](#uninstallation).

Restarting Strapi checks the license again right away. Without a restart, Strapi checks the license again every 12 hours, and creating is turned back on at the next request after a successful check.

<!-- TODO: check this section against the released version of the license checks. -->

## Configuration

Configuring Spaces consists of 2 things: declaring the spaces of the project, and setting the mode of each content type. Both are stored in the code of the project, like the content types, and a deployment applies them. When spaces are created from *Settings > Spaces* or content types are edited in the Content-type Builder, in development mode, Strapi writes these files for you.

Each content type has one of the following modes:

| Mode | Applies to | Description |
|---|---|---|
| Central | Collection types and single types | The content type has one set of entries, managed from the Control center and read-only in every space. Content types are central by default. |
| Per-space | Collection types | Each space gets its own set of entries. The type exists in the spaces that it is available in: every space, or a list of spaces. A "Blog post" type available in 3 spaces holds 3 separate sets of posts. |
| Per-space | Single types | The single type belongs to exactly one space. One single type cannot hold a different entry for each space: to give each space its own footer, for example, create one single type per space, or a per-space collection type with one entry per space. |

Components have no space: a component belongs to the entry that holds it.

An entry of a space can link to the entries of its own space and to central entries. A central entry can only link to central entries. The same rule applies to media: a file or folder belongs to one space or is central.

### Admin panel configuration

In development mode, spaces and content type modes can be set from the admin panel. Each save writes the matching file and restarts Strapi. In every other environment, the admin panel only displays them.

#### Creating and editing spaces

The <Icon name="gear-six" /> *Settings > Global Settings > Spaces* page of the Control center lists the spaces of the project:

<ThemedImage
  alt="Settings > Spaces page listing the spaces of the project"
  sources={{
    light: '/img/assets/spaces/settings-spaces-list.png',
    dark: '/img/assets/spaces/settings-spaces-list_DARK.png',
  }}
/>

To create a space:

1. Click the <Icon name="plus" classes="ph ph-bold" /> **Create new space** button.
2. In the *Details* section, fill in the **Name** and the **Slug** of the space, and optionally a **Description**. The slug accepts lowercase letters, digits, and hyphens.
3. In the *Branding* section, choose the **Initials** displayed in the space switcher (up to 2 letters or digits), a **Color**, and whether to **Tint the navigation** with that color.
4. Click **Save**. Strapi writes the `/src/spaces/<slug>.json` file and restarts.

To edit a space, click its name in the list, edit its details or branding, and click **Save**. The slug cannot change after the space is created (see [Declaring a space](#declaring-a-space)).

<ThemedImage
  alt="Form of a space in Settings > Spaces"
  sources={{
    light: '/img/assets/spaces/settings-space-edit.png',
    dark: '/img/assets/spaces/settings-space-edit_DARK.png',
  }}
/>

#### Setting the mode of a content type from the Content-type Builder

The **Content availability** setting of the [Content-type Builder](/cms/features/content-type-builder#working-with-spaces) makes a content type central or per-space, and chooses the spaces that a per-space type is available in. Saving the content type writes these options in its `schema.json` file (see [Setting the mode of a content type](#setting-the-mode-of-a-content-type)).

### Code-based configuration

Spaces and content type modes are stored in files of the project. Commit these files like the rest of the code: at each start, Strapi applies them to the database.

#### Declaring a space

Each space is declared in its own file, `/src/spaces/<slug>.json`, as in the following example:

```json title="/src/spaces/spain.json"
{
  "slug": "spain",
  "name": "Spain",
  "description": "The Spanish website",
  "initials": "ES",
  "color": "rose",
  "tintNavigation": true
}
```

At each start, Strapi creates a space for each new file and updates the existing spaces from their files.

:::danger Warning: Do not edit the slug of a space in the code
The slug is the identity of a space and cannot change. Changing the slug, in the `slug` key and in the file name, is not a rename: the next start deletes the space with the old slug, and all its content, then creates a new, empty space. Renaming only the file stops the start, because the slug must equal the file name.
:::

#### Setting the mode of a content type

A content type sets its mode under `pluginOptions.spaces` in its `schema.json` file. A per-space type also lists the spaces it is available in, with `"*"` for every space, including the spaces added later:

```json title="/src/api/article/content-types/article/schema.json"
{
  "kind": "collectionType",
  "collectionName": "articles",
  "info": {
    "singularName": "article",
    "pluralName": "articles",
    "displayName": "Article"
  },
  "pluginOptions": {
    "spaces": {
      "mode": "per-space",
      "availableIn": ["france", "spain"]
    }
  },
  "attributes": {
    "title": { "type": "string" }
  }
}
```

Changing the mode of a type, or the spaces it is available in, changes its existing entries at the next start. See [Changing the mode of a content type](/cms/plugins/spaces/configuration#changing-the-mode-of-a-content-type) before you deploy such a change.

#### Turning the plugin off

The plugin can be turned off in the [plugins configuration file](/cms/configurations/plugins), like any plugin, by setting its `enabled` property to `false`, either directly or through an [environment variable](/cms/configurations/environment):

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  spaces: {
    enabled: env.bool('STRAPI_SPACES_ENABLED', false),
  },
});
```

:::warning
Turning the plugin off has the same effect as uninstalling it: the next start drops the space of every entry and file. See [Uninstallation](#uninstallation) before you turn it off.
:::

#### Configuration reference

The Spaces configuration reference lists every key of a space file and of the `spaces` options of a content type, with their validation rules, and details what each change does at the next start:

<CustomDocCardsWrapper>
<CustomDocCard icon="gear-fine" title="Spaces configuration" description="Space files, spaces options of content types, mode changes, and space deletion." link="/cms/plugins/spaces/configuration" />
</CustomDocCardsWrapper>

## Usage

All spaces share the content model, the components, the locales, the admin users, the roles, the review workflows, the webhooks, and the project settings. A schema change ships to every space at once.

The following limits apply in the current version of the plugin:

- **Locales are project-wide.** Every space has every locale of the project. To limit a team to some locales, use the locale permissions of its roles.
- **End users are project-wide.** One [Users & Permissions](/cms/features/users-permissions) account works on every website of the project, and the Public and Authenticated roles give the same rights in every space (see [Content API](/cms/plugins/spaces/content-api#public-and-authenticated-requests)).
- **List view settings are project-wide.** The [list view configuration](/cms/features/content-manager#permanent--advanced-configuration) of a content type, set with **Configure the view** in the Content Manager, applies in every space.
- **Media URLs are not isolated.** The public URL of a file works whatever its space. Spaces isolates media in the admin panel and in the APIs only.

<!-- TODO: add the UI labels and screenshots of the space of files and folders, and of moving entries between spaces once available. -->

### Working in a space

When a user holds roles in several places, the [space switcher](/cms/features/admin-panel#working-with-spaces) at the bottom of the main navigation shows where they are and lets them move to another space or to the Control center. Each browser tab keeps its own space, so a user can work in 2 spaces at once. To open a tab directly in a space, add `?space=<slug>` to any admin panel URL.

<ThemedImage
  alt="Space switcher in the main navigation"
  sources={{
    light: '/img/assets/spaces/spaces-switcher.png',
    dark: '/img/assets/spaces/spaces-switcher_DARK.png',
  }}
/>

In a space, the admin panel only shows what belongs to that space:

- The [Content-type Builder](/cms/features/content-type-builder#working-with-spaces) is read-only.
- The [Content Manager](/cms/features/content-manager#working-with-spaces) lists the per-space types available in the space and the central types. Central entries are read-only.
- The [Media Library](/cms/features/media-library#working-with-spaces) shows the files and folders of the space and the central ones. Central files can be used in entries but not edited, replaced, or deleted. Files uploaded in a space belong to that space.
- The Settings only show *Overview*, [*Roles*](/cms/features/rbac#roles-and-users-in-a-space), [*Users*](/cms/features/rbac#roles-and-users-in-a-space), and [*API Tokens*](/cms/features/api-tokens#working-with-spaces), limited to the space. The [Review Workflows](/cms/features/review-workflows#working-with-spaces) and [Releases](/cms/features/releases#working-with-spaces) settings are visible but read-only.

### Managing content from the Control center

The Control center is not a separate page: it is a place, like a space. Every page of the admin panel, such as the Content Manager, the Media Library, or the Settings, opens either in a space or in the Control center. When you are in the Control center, the space switcher at the bottom of the main navigation shows **CC**.

The Control center sees and manages the content of every space and the central content. From the Control center, users with the right permissions can:

- create, edit, and publish central entries,
- create an entry on behalf of a space, by choosing its space before saving it,
- edit, publish, and delete the entries of every space,
- upload central files and create central folders.

The [Content Manager](/cms/features/content-manager#working-with-spaces) of the Control center lists the entries of every space, with a **Space** column and a space filter:

<ThemedImage
  alt="Content Manager in the Control center, listing the entries of every space"
  sources={{
    light: '/img/assets/spaces/control-center-content-manager.png',
    dark: '/img/assets/spaces/control-center-content-manager_DARK.png',
  }}
/>

A file or folder belongs to the space of its top-level folder: everything inside a folder follows the folder (see [Media Library](/cms/features/media-library#working-with-spaces)).

### Managing roles and users

A role is created once for the project and made available in one or more places: spaces, the Control center, or both. A user holds roles in places, for example *Editor* in `france` and *Reviewer* in `spain`, and a request only uses the roles that the user holds in the current place.

- From the Control center, administrators choose the places of each role and invite users to several places at once.
- From a space, administrators can create roles available in that space only, and invite users to the roles available in the space. A role available in several places is read-only in a space.

Role names are unique across the project: a space cannot create a role with the name of a role of another space. The [Role-Based Access Control (RBAC)](/cms/features/rbac#working-with-spaces) page details the role and user interfaces in the Control center and in a space.

These roles and users are the administrators of the admin panel. The end users of your websites and their roles, managed with the [Users & Permissions](/cms/features/users-permissions#working-with-spaces) feature, are project-wide.

:::caution
A user who no longer holds any role in any place is deleted. This happens when a space is deleted, when a role loses its last place, or when a space removes a user whose only place is that space. Super admins are never deleted. Strapi follows the same rule without Spaces: a role cannot be deleted while a user holds it, so no user is ever left without a role.
:::

### Using Spaces with other features

The Spaces plugin changes how many features of the admin panel work. The following table sums up these changes. Click a feature name to read the details on its page:

| Impacted feature | Description |
|---|---|
| [Admin panel](/cms/features/admin-panel#working-with-spaces) | A space switcher in the main navigation shows the current place. Each browser tab keeps its own space, and `?space=<slug>` opens a tab in a space. |
| [Admin tokens](/cms/features/admin-tokens#working-with-spaces) | Requests made with an admin token always run in the Control center and reach every space. |
| [API tokens](/cms/features/api-tokens#working-with-spaces) | Each token is a Space token, bound to one space, or a Project-wide token. Existing tokens become Project-wide tokens. |
| [Audit Logs](/cms/features/audit-logs#working-with-spaces) | Audit logs are read from the Control center only. |
| [Content History](/cms/features/content-history#working-with-spaces) | Versions belong to the space of their entry, and each place only shows the history of the entries it can read. |
| [Content Manager](/cms/features/content-manager#working-with-spaces) | A space lists its own entries, and the central entries as read-only. The Control center lists every entry, and creates per-space entries on behalf of a space. |
| [Content-type Builder](/cms/features/content-type-builder#working-with-spaces) | A _Content availability_ setting makes a content-type central, per-space, or, for a single type, available in one space. The Content-type Builder is read-only in a space. |
| [Data Management](/cms/features/data-management#working-with-spaces) | Exports, imports, and transfers cover the whole project, and each entry keeps its space. |
| [Draft & Publish](/cms/features/draft-and-publish#working-with-spaces) | An entry has one publication status for every space, and unique values are checked within the space of the entry. |
| [Internationalization](/cms/features/internationalization#working-with-spaces) | Locales are project-wide: every space has every locale, and all the locales of an entry belong to the same space. |
| [MCP server](/cms/features/strapi-mcp-server#working-with-spaces) | The MCP server uses admin tokens, so its requests run in the Control center and reach every space. |
| [Media Library](/cms/features/media-library#working-with-spaces) | Each file and folder belongs to the space of its top-level folder, or is central. Public file URLs are not isolated. |
| [Releases](/cms/features/releases#working-with-spaces) | A release belongs to one space, or is project-wide and holds the entries of every space. |
| [Review Workflows](/cms/features/review-workflows#working-with-spaces) | Workflows apply to every space, and stage changes use the roles that the user holds in the current place. |
| [Role-Based Access Control (RBAC)](/cms/features/rbac#working-with-spaces) | A role is made available in one or more places, and a user holds roles in each place. |
| [Single Sign-On (SSO)](/cms/features/sso#working-with-spaces) | SSO settings are project-wide and managed from the Control center. |
| [Users & Permissions](/cms/features/users-permissions#working-with-spaces) | End users and their roles belong to the whole project: public and authenticated requests read every space by default. |

### Using Spaces with APIs and custom code

The token of a REST or GraphQL request, and its `space` parameter, decide which spaces the request reads and writes. Server code, such as controllers, services, and cron jobs, reads and writes spaces with the Document Service API and the Query Engine. Click any of the following cards to read more details:

<CustomDocCardsWrapper>
<CustomDocCard icon="cube" title="Spaces and the Content API" description="Space tokens, Project-wide tokens, the space parameter, and errors." link="/cms/plugins/spaces/content-api" />
<CustomDocCard icon="code" title="Spaces and custom code" description="The space filter in the Document Service and Query Engine, and runInSpace()." link="/cms/plugins/spaces/custom-code" />
</CustomDocCardsWrapper>

### Importing and transferring data

The [`strapi import` and `strapi transfer`](/cms/features/data-management#working-with-spaces) commands write entries with the space they carry, so a transfer keeps the space of each entry. An entry of a per-space type imported with no space is unassigned: the next start moves it to the space set by `moveEntriesTo`, if any (see [Changing the mode of a content type](/cms/plugins/spaces/configuration#from-central-to-per-space)).

<!-- TODO: document how a transfer behaves between projects with different space files once decided. -->

### Deleting a space

You can delete a space from the admin panel in <Icon name="gear-six" /> *Settings > Global settings > Spaces* while running Strapi in development mode or by removing its file from `/src/spaces`. <!-- TODO: document the delete confirmation in Settings > Spaces and the message shown to users after a space is deleted once available. -->

At the next start, Strapi deletes the space and everything it owns, in the background: its entries, media files (also from the storage provider), releases, content history, API tokens, the roles available only in that space, and the users left with no role (see the [Spaces configuration reference](/cms/plugins/spaces/configuration#deleting-a-space) for details).

:::warning
A space file lost in a merge or a branch switch is treated like a deleted file. Review every removed file in `/src/spaces` before you deploy: a missing file deletes the content of a whole website.
:::

## Uninstallation

Uninstalling the plugin, or turning it off, merges every space back into one project:

- Every entry of a per-space type loses its space, and every file becomes central.
- Each role that a user held in any place applies to that user across the whole project.
- Space tokens are no longer limited to a space, and read the content of every space.

:::warning
The space of each entry cannot be restored, except from a backup. Reinstalling the plugin later leaves every entry of a per-space type without a space.
:::

To uninstall the plugin:

1. Back up your database.
2. Revoke the Space tokens, or replace them with tokens you can expose to every space.
3. Remove the duplicate unique values: 2 entries of different spaces can hold the same unique value, and Strapi does not start without the plugin until only one holds it.
4. Turn on `database.settings.forceMigration`.
5. Remove the plugin from your dependencies, or set `enabled: false` in `/config/plugins`.
6. Start Strapi on every server. Every server of a project must run the same plugins.
