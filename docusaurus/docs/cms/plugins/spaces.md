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

A Strapi project usually serves one website. Teams that run several brands or markets often run one Strapi project for each, and keep the content models, the plugins, the upgrades, and the user lists of every project in sync by hand. With the Spaces plugin, the same teams run one project split into spaces. Content stays separate where it must, is shared where it makes sense, and the whole project runs on one deployment. Above the spaces, the Control center is where administrators manage the shared content, the users, and the roles of the whole project.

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
- Strapi 5.68.0 or later.
- The [new Media Library](/cms/features/media-library). The legacy Media Library (`useLegacyMediaLibrary`) is not compatible with Spaces.
:::

The Spaces plugin adds a few concepts to a Strapi project. The Spaces documentation pages use these concepts with the following meaning:

| Concept | Description |
|---|---|
| Space | A part of the project with content of its own. A space has its own entries, members, media, and API tokens. Editors who work in a space only see that space and the central content. |
| Control center | The layer above all spaces. The Control center is not a space and holds no content of its own. From the Control center, administrators manage the central content, shared read-only with every space, the content of every space, the users and roles, and the project settings. |
| Central content | Content managed from the Control center and available read-only in every space, such as legal pages shared by every site, or a common product catalog. |
| Per-space content | Content that belongs to a space. Each space creates and manages its own entries, and never sees the entries of other spaces. |
| One space | Describes what belongs to exactly one space, such as some single types, space releases, or Space tokens. |
| Project-wide | Describes what applies to every space and to the Control center, such as Project-wide tokens, project-wide releases, or the Super Admin role. |
| Place | A space or the Control center. Roles are made available in places, and users hold roles in places. |

## Installation

The Spaces plugin installs from the Strapi package registry, like every [Enterprise plugin](/cms/plugins/installing-enterprise-plugins).

During the closed beta, Spaces has no stable release, and the install command needs the tag of a beta version. Strapi sends this tag to beta customers. Run the following command, replacing `experimental-<commit>` with your tag:

<Tabs groupId="yarn-npm">
<TabItem value="yarn" label="Yarn">

```bash
yarn strapi enterprise install plugin-spaces@experimental-<commit>
```

</TabItem>
<TabItem value="npm" label="NPM">

```bash
npm run strapi enterprise install plugin-spaces@experimental-<commit>
```

</TabItem>
<TabItem value="pnpm" label="pnpm">

```bash
pnpm strapi enterprise install plugin-spaces@experimental-<commit>
```

</TabItem>
</Tabs>

During the beta, the plugin can only be installed on self-hosted projects.

Installing the plugin changes nothing for the existing project until you declare a space:

- Every existing content type is central.
- Every existing file and folder is central.
- Every existing role becomes available in the Control center, and each user keeps the same roles in the Control center. Super Admin is available everywhere.
- Every existing API token becomes a [Project-wide token](/cms/features/api-tokens#working-with-spaces), and keeps reading all content.

:::caution
Back up the database of each environment before the first start with the plugin, and again before you deploy a change of the mode of a content type. The start after such a change moves the existing entries, and deletes the links from these entries to entries and files that the new space cannot reach. Only a backup brings these links back.
:::caution
Back up the database of each environment before its first start with the plugin, and again before you deploy a change of the mode of a content type. The start after such a change moves the existing entries, and deletes their links to entries and files that the new space cannot reach. Only a backup brings these links back.

The first start with the plugin rebuilds the unique indexes declared in the `indexes` of your content types, so that a unique value can exist once in each space. If your project has such indexes and sets `database.settings.forceMigration` to `false`, turn the setting on for that first start in every environment, otherwise Strapi does not start.
:::

### License and number of spaces

The license sets how many spaces the project can run. The Control center does not count as a space. In development mode, *Settings > Spaces* refuses to create a space beyond this limit.

When the project declares at least one space in `/src/spaces`, Strapi checks the license. The check fails when:

- the license has expired,
- there is no license, or the license does not include Spaces,
- `/src/spaces` holds more space files than the license allows.

When the check fails, Strapi still starts and no data changes, but creating is disabled in the whole project, in every space and in the Control center. This includes entries, files, users, roles, tokens, releases, and spaces. Reading, updating, publishing, and deleting keep working. A banner in the admin panel gives the reason.

To fix the license check:

- Update the license, by contacting Strapi Sales or Support.
- Remove space files to go back under the limit. Removing a space file deletes the space and all its content at the next start (see [Deleting a space](#deleting-a-space)).
- To go back to a single project, [uninstall the plugin](#uninstallation).

Restarting Strapi checks the license again right away. Without a restart, Strapi checks the license again every 12 hours, and creating is turned back on at the next request after a successful check.

## Configuration

Configuring Spaces consists of 2 things: declaring the spaces of the project, and setting the mode of each content type. Both live in the code of the project, like the content types, and take effect at the next start of Strapi. In development mode, Strapi writes these files for you when you create spaces from *Settings > Spaces* or edit content types in the Content-type Builder.

Each content type has one of the following modes:

| Mode | Applies to | Description |
|---|---|---|
| Central | Collection types and single types | The content type has one set of entries, managed from the Control center and read-only in every space. Content types are central by default. |
| Per-space | Collection types | Each space gets its own set of entries. The type can be made available to every space, or to a selected set of spaces. A "Blog post" type available in 3 spaces holds 3 separate sets of posts. |
| One space | Single types | The single type belongs to exactly one space. One single type cannot hold a different entry for each space: to give each space its own footer, for example, create one single type per space, or a per-space collection type with one entry per space. |

Components have no space: a component belongs to the entry that holds the component.

An entry of a space can link to the entries of its own space and to central entries. A central entry can only link to central entries.

Files and folders follow the same model: a file or folder is central or belongs to one space, and an entry can only use the files that the space of the entry can reach.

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
2. In the *Details* section, fill in the _Name_ and the _Slug_ of the space, and optionally a _Description_. The slug accepts lowercase letters, digits, and hyphens.
3. In the *Branding* section, choose the _Initials_ displayed in the space switcher (up to 2 letters or digits), a _Color_, and whether to _Tint the navigation_ with that color.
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

The _Content availability_ setting of the [Content-type Builder](/cms/features/content-type-builder#working-with-spaces) makes a content type central, per-space, or, for a single type, available in one space, and sets the spaces that the type is available in. Saving the content type writes these options in its `schema.json` file (see [Setting the mode of a content type](#setting-the-mode-of-a-content-type)).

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
The slug identifies a space and cannot change. If you change the slug in both the file name and the `slug` key, Strapi sees a new space: at the next start, Strapi deletes the space with the old slug and all its content, then creates an empty space. If you rename only the file, Strapi does not start, because the slug must match the file name.
:::

#### Setting the mode of a content type

A content type sets its mode under `pluginOptions.spaces` in its `schema.json` file. A per-space collection type also lists the spaces the type is available in, with `"*"` for every space, including the spaces added later. A single type that belongs to one space also uses the `per-space` mode, and lists exactly one space:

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

If the collection type already has entries, also set `moveEntriesTo` to the space that receives these entries, for example `"moveEntriesTo": "france"`. Without `moveEntriesTo`, the existing entries have no space, and the Content API does not return these entries. The Content-type Builder sets this option for you.

Changing the mode of a type, or the spaces the type is available in, changes the existing entries of the type at the next start. See [Changing the mode of a content type](/cms/plugins/spaces/configuration#changing-the-mode-of-a-content-type) before you deploy such a change.

#### Locking Spaces

To stop the creation of new content without losing data, for example before you uninstall the plugin, set the `locked` option to `true` in the [plugins configuration file](/cms/configurations/plugins), either directly or through an [environment variable](/cms/configurations/environment), then restart Strapi:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/plugins.js"
module.exports = ({ env }) => ({
  spaces: {
    config: {
      locked: env.bool('STRAPI_SPACES_LOCKED', false),
    },
  },
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/plugins.ts"
export default ({ env }) => ({
  spaces: {
    config: {
      locked: env.bool('STRAPI_SPACES_LOCKED', false),
    },
  },
});
```

</TabItem>
</Tabs>

While Spaces is locked, the project works as when the [license check](#license-and-number-of-spaces) fails: creating is disabled in the whole project, and every entry, file, role, and token keeps its space. Set `locked` back to `false` and restart Strapi to create content again.

Strapi still applies the files of `/src/spaces` at start while Spaces is locked: removing a space file still deletes the space.

:::warning
Do not set `enabled: false` to turn Spaces off for a while. Strapi then starts without the plugin, which has the same effect as uninstalling the plugin: the space of every entry and file is lost. See [Uninstallation](#uninstallation).
:::

#### Configuration reference

The Spaces configuration reference lists every key of a space file and of the `spaces` options of a content type, with their validation rules, and details what each change does at the next start:

<CustomDocCardsWrapper>
<CustomDocCard icon="gear-fine" title="Spaces configuration" description="Space files, spaces options of content types, mode changes, and space deletion." link="/cms/plugins/spaces/configuration" />
</CustomDocCardsWrapper>

## Usage

The content model is defined once for the project. A space only gets the content types made available to the space in the Content-type Builder, plus the central types. Components, locales, admin users, roles, review workflows, webhooks, and settings are the same in every space.

The following limits apply in the current version of the plugin:

- **Locales are project-wide.** Every space has every locale of the project. To limit a team to some locales, use the locale permissions of its roles.
- **End users are project-wide.** One [Users & Permissions](/cms/features/users-permissions) account works on every website of the project, and the Public and Authenticated roles give the same rights in every space (see [Content API](/cms/plugins/spaces/content-api#public-and-authenticated-requests)).
- **List view settings are project-wide.** The [list view configuration](/cms/features/content-manager#permanent--advanced-configuration) of a content type, set with **Configure the view** in the Content Manager, applies in every space.
- **Media URLs are not isolated.** The public URL of a file works whatever its space. Spaces isolates media in the admin panel and in the APIs only.

### Working in a space

When a user holds roles in several places, the [space switcher](/cms/features/admin-panel#working-with-spaces) at the bottom of the main navigation shows the current place and opens the list of the other places.

<ThemedImage
  alt="Space switcher in the main navigation"
  sources={{
    light: '/img/assets/spaces/spaces-switcher.png',
    dark: '/img/assets/spaces/spaces-switcher_DARK.png',
  }}
/>

In a space, the admin panel only shows what belongs to that space:

- The [Content Manager](/cms/features/content-manager#working-with-spaces) lists the content types available in the space and the central types. Central entries are read-only.
- The [Media Library](/cms/features/media-library#working-with-spaces) shows the files and folders of the space and the central ones. Central files can be used in entries but not edited, replaced, or deleted. Files uploaded in a space belong to that space.
- The Settings only show *Overview*, [*Roles*](/cms/features/rbac#roles-and-users-in-a-space), [*Users*](/cms/features/rbac#roles-and-users-in-a-space), and [*API Tokens*](/cms/features/api-tokens#working-with-spaces), limited to the space. The [Review Workflows](/cms/features/review-workflows#working-with-spaces) and [Releases](/cms/features/releases#working-with-spaces) settings are visible but read-only.
- The [Content-type Builder](/cms/features/content-type-builder#working-with-spaces) is not displayed.

### Managing content from the Control center

The Control center is not a separate page of the admin panel, and is not a space either: the Control center is the place where the whole project is managed. Every page of the admin panel, such as the Content Manager, the Media Library, or the Settings, opens either in a space or in the Control center. When you are in the Control center, the space switcher at the bottom of the main navigation shows a building icon.

The Control center sees and manages the content of every space and the central content. From the Control center, users with the right permissions can:

- create, edit, and publish central entries,
- create an entry on behalf of a space, by choosing the space before filling in the form,
- edit, publish, and delete the entries of every space,
- upload central files and create central folders,
- create project-wide releases, and create releases on behalf of a space.

The [Content Manager](/cms/features/content-manager#working-with-spaces) of the Control center lists the entries of every space, with a _Space_ column and a space filter:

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
A user who no longer holds any role in any place is deleted. This happens when a space is deleted, when a role loses its last place, or when a space removes a user whose only place is that space. Super admins are never deleted. Strapi follows the same rule without Spaces: a role cannot be deleted while a user holds the role. With Spaces, a role can be deleted with its space, and the users left with no role are deleted too.
:::

### Using Spaces with other features

The Spaces plugin changes how many features of the admin panel work. The following table sums up these changes. Click a feature name to read the details on its page:

| Impacted feature | Description |
|---|---|
| [Admin panel](/cms/features/admin-panel#working-with-spaces) | A space switcher in the main navigation shows the current place, and opens the list of the other places. |
| [Admin tokens](/cms/features/admin-tokens#working-with-spaces) | Requests made with an admin token always run in the Control center and reach every space. |
| [API tokens](/cms/features/api-tokens#working-with-spaces) | Each token is a Space token, bound to one space, or a Project-wide token. Existing tokens become Project-wide tokens. |
| [Audit Logs](/cms/features/audit-logs#working-with-spaces) | Audit logs are read from the Control center only. |
| [Content History](/cms/features/content-history#working-with-spaces) | Versions belong to the space of their entry, and each place only shows the history of the entries it can read. |
| [Content Manager](/cms/features/content-manager#working-with-spaces) | A space lists its own entries, and the central entries as read-only. The Control center lists every entry, and creates per-space entries on behalf of a space. |
| [Content-type Builder](/cms/features/content-type-builder#working-with-spaces) | A _Content availability_ setting makes a content-type central, per-space, or, for a single type, available in one space. The Content-type Builder is not displayed in a space. |
| [Data Management](/cms/features/data-management#working-with-spaces) | Exports, imports, and transfers cover the whole project. During the beta, do not import or transfer data into a project that uses Spaces. |
| [Draft & Publish](/cms/features/draft-and-publish#working-with-spaces) | An entry has one publication status for every space, and unique values are checked within the space of the entry. |
| [Internationalization](/cms/features/internationalization#working-with-spaces) | Locales are project-wide: every space has every locale, and all the locales of an entry belong to the same space. |
| [MCP server](/cms/features/strapi-mcp-server#working-with-spaces) | The MCP server uses admin tokens, so MCP requests run in the Control center and reach every space. Entries of per-space collection types cannot be created through the MCP server yet. |
| [Media Library](/cms/features/media-library#working-with-spaces) | Each file and folder is central or belongs to one space, and nested items inherit the space of the parent folder. Public file URLs are not isolated. |
| [Preview](/cms/features/preview#working-with-spaces) | The Preview handler receives the current space and the space of the entry, to open the website of the right space. |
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

The [`strapi export`, `strapi import`, and `strapi transfer`](/cms/features/data-management#working-with-spaces) commands always cover the whole project.

:::warning
During the beta, do not run `strapi import` or `strapi transfer` into a project that uses Spaces. The import replaces the spaces of that project: the next start deletes each space that has no file in `/src/spaces`, with all the content of the space. API tokens, roles, and releases do not keep their space.
:::

If you import or transfer data from a project with Spaces into a project without the plugin, every entry loses its space, as after an [uninstallation](#uninstallation): the content of all spaces becomes project-wide. Strapi lists the schema differences and asks you to confirm, unless you use the `--force` option. Entries of different spaces can hold the same unique value. These duplicates stay, or make the import or transfer fail if the database has a unique index on the field. Back up the target project first, because the import or transfer replaces the content of the target project.

An imported entry keeps the space recorded in the imported data. An entry of a per-space type imported with no space is unassigned: the next start moves the entry to the space set by `moveEntriesTo`, if any (see [Changing the mode of a content type](/cms/plugins/spaces/configuration#from-central-to-per-space)).

### Deleting a space

You can delete a space in 2 ways:

- In the admin panel, in development mode (recommended, because Strapi does every step for you): go to <Icon name="gear-six" /> *Settings > Global settings > Spaces*, open the space, click <Icon name="trash" /> **Delete**, type the slug of the space to confirm, then click **Delete space**. Strapi removes the space file, removes the slug of the space from the schemas, and restarts. Strapi also deletes the content types that were only available in that space.
- In the code: remove the slug of the space from the `spaces` options of every content type, then remove the space file from `/src/spaces`.

At the next start, Strapi deletes the space and everything it owns, in the background: its entries, media files (also from the storage provider), releases, content history, API tokens, the roles available only in that space, and the users left with no role (see the [Spaces configuration reference](/cms/plugins/spaces/configuration#deleting-a-space) for details).

:::warning
A space file lost in a merge or a branch switch is treated like a deleted file. Review every removed file in `/src/spaces` before you deploy: a missing file deletes the content of a whole website.
:::

## Uninstallation

Uninstalling the plugin merges every space back into one project:

- Every entry loses its space, and all entries and files become project-wide.
- Each role that a user held in any place applies to that user across the whole project.
- Space tokens are no longer limited to a space, and read the content of the whole project.

To stop creating content and keep the spaces instead, [lock Spaces](#locking-spaces).

:::warning
The space of each entry cannot be restored, except from a backup. Reinstalling the plugin later leaves every entry of a per-space type without a space.
:::

To uninstall the plugin:

1. [Lock Spaces](#locking-spaces), so that no content or token is created during the next steps.
2. Back up your database.
3. Revoke the Space tokens, or replace the Space tokens with tokens you can expose to the whole project.
4. If you deleted a space, or removed a space from a content type, wait until the logs say that the deletion is done. Content that is not deleted yet would become visible in the whole project.
5. Remove the duplicate unique values: 2 entries of different spaces can hold the same unique value, and Strapi does not start without the plugin until only one entry holds the value.
6. Turn on `database.settings.forceMigration`.
7. Stop every server, then remove the plugin from your dependencies and the `spaces` entry from `/config/plugins`.
8. Start Strapi on every server. Every server of a project must run the same plugins.
