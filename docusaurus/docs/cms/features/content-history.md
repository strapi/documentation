---
title: Content History
description: Learn how you can use the Content History feature of Strapi 5 to browse and restore previous versions of documents from the Content Manager.
displayed_sidebar: cmsSidebar
tags:
 - content manager
 - content history
 - features
 - MCP
---

# Content History
<GrowthBadge /> <EnterpriseBadge/> <VersionBadge version="5.0.0" />

<Tldr>
Content History stores previous document versions so editors can compare and restore earlier states from the Content Manager. This documentation explains how to browse and restore workflows for quick rollback of mistakes. Versions are created for content edited in the Content Manager and through the Content API, and are kept for 14 days on the Growth plan and 30 days on the Enterprise plan.
</Tldr>

The Content History feature, in the <Icon name="feather" /> Content Manager, gives you the ability to browse and restore previous versions of documents.

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">CMS Growth or Enterprise plan</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">None</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Available by default, if required plan</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

<!-- <Guideflow lightId="9r2m2y1sok" darkId="er566mli6p"/> -->

<InteractiveDemo id="content-history" />

A version is created when a document is modified through the <Icon name="feather" /> Content Manager in the admin panel, or through a Content API write (REST or GraphQL). Content modified in any other way does not appear in the Content History of the document: this includes the Document Service API, lifecycle hooks, cron jobs, and the `strapi import` and `strapi transfer` commands.

:::note
- Content History is not a record of every change made to a document. Documents written outside a request, such as those created by a migration script, a lifecycle hook, or the `strapi import` and `strapi transfer` commands, have no corresponding version, and a document can therefore differ from the most recent version listed in its Content History. To trace the actions performed by users of the admin panel, use [Audit Logs](/cms/features/audit-logs).
- With Strapi <VersionBadge version="5.65.0" noTooltip /> or later, versions are also created when a document is modified through the [MCP server](/cms/features/strapi-mcp-server) with an Admin token. These versions are attributed to the admin who owns the token, not to the token itself.
:::

## Configuration

You can configure how long versions are kept before they are deleted, and whether Content History also records Content API writes.

Content History is not a permanent archive. Versions are deleted automatically: a job runs once a day, at midnight, and deletes every version older than the retention period, counted from the creation date of each version.

The retention period is defined by the license of your plan:

| Plan | Default retention period | Maximum retention period |
|------|--------------------------|--------------------------|
| CMS Growth | 14 days | 14 days |
| CMS Enterprise | 30 days | 90 days |

The retention period cannot be extended on the Growth plan.
Contact the <ExternalLink to="https://strapi.io/contact-sales" text="Strapi sales team"/> to upgrade to the Enterprise plan, which offers 30 days by default and can be extended up to 90 days.

:::note
Growth projects that were already using a 30-day retention period when the 14-day default was introduced keep it.
:::

:::caution
Versions deleted by the retention job cannot be recovered from the Content History interface.
:::

### Code-based configuration

The retention period can be shortened, but never extended, with the [`history.retentionDays`](/cms/configurations/admin-panel#content-history) parameter of the `/config/admin` file. When both the license and the configuration file define a value, the lower of the 2 applies.

Content History records Content API writes (REST and GraphQL) by default. Set [`history.contentApi.enabled`](/cms/configurations/admin-panel#content-history) to `false` to stop recording them. This flag does not affect writes made through the Content Manager.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/admin.js"
module.exports = ({ env }) => ({
  // … other configuration properties
  history: {
    retentionDays: 7,
    // highlight-start
    contentApi: {
      enabled: false,
    },
    // highlight-end
  },
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/admin.ts"
export default ({ env }) => ({
  // … other configuration properties
  history: {
    retentionDays: 7,
    // highlight-start
    contentApi: {
      enabled: false,
    },
    // highlight-end
  },
});
```

</TabItem>
</Tabs>

There is no equivalent setting in the admin panel: the retention period and the Content API recording flag can only be set from the `/config/admin` file.

## Usage

**Path to use the feature:** <Icon name="feather" /> Content Manager <br/> From the edit view of a content type: click <Icon name="dots-three-outline" /> (top right corner) then <Icon name="clock-counter-clockwise" /> **Content History**.

### Browsing Content History

With Content History, you can browse your content through:

- The main view on the left, which lists the fields and their content for the version selected in the sidebar on the right.
- The sidebar on the right, which lists the total number of versions available, and for each version:
  - the date and time when the version was created,
  - its author,
  - a tag for the source of the write: Admin panel, Admin API, Content API, or MCP,
  - and whether its status is Draft, Modified, or Published (see [Draft & Publish](/cms/features/draft-and-publish) for more information about document statuses).


<ThemedImage
alt="Browsing versions in Content History"
sources={{
  light:'/img/assets/content-manager/browsing-content-history.png',
  dark:'/img/assets/content-manager/browsing-content-history_DARK.png',
}}
/>

:::note
The main view of Content History clearly states whether a field was inexistent, deleted, or renamed in other versions of the content-type. Fields that are unknown for the selected version will be displayed under an _Unknown fields_ heading below the other fields.
:::

### Version source and author

Each version records its source and author:

| Source | Meaning |
|--------|---------|
| **admin-panel** | The version was created by a user logged into the admin panel |
| **admin-api** | The version was created using an Admin API token on the Content Manager routes |
| **content-api** | The version was created through a Content API route (REST or GraphQL) |
| **mcp** | The version was created using an Admin API token on the [MCP server](/cms/features/strapi-mcp-server) |

The author is tracked separately from the source. Each version stores the type of author (person or token) and an identifier:

- **Person**: An admin panel user, or, for a Content API write, the end user logged in with the [Users & Permissions](/cms/features/users-permissions) plugin. A write made with an Admin API token, on the Content Manager routes or on the MCP server, is attributed to the admin who owns the token. The version shows the user's current name. If the user is deleted, the version shows "Deleted user".
- **Token**: An [API token](/cms/features/api-tokens) used for a Content API write. The version shows the token's current name. If the token is deleted, the version shows "Deleted token".

A Content API write has no author when the request is not authenticated, for example a write allowed for the Public role. The version then shows no author.

An author reference persists after deletion. If a user or token is recreated later with the same identifier, it does not reuse the reference.

Versions created before source and author tracking was added show the source as `admin-panel` and their author is the admin panel user from the `createdBy` field.

### Restoring a previous version

You can choose to restore a previous version of a document. When restoring a version, the content of this version will override the content of the current draft version. The document switches to the Modified status and you will then be able to publish the content whenever you want (see [Publishing a draft](/cms/features/draft-and-publish#publishing-a-draft)).

1. Browse the Content History and select a version via the sidebar on the right.
2. Click the **Restore** button.
3. In the _Confirmation_ window, click **Restore**.  

:::note
If the [Internationalization (i18n)](/cms/features/internationalization) feature is enabled for the content-type, restoring a version with a unique field (i.e. a field whose content is the same for all locales) will restore the content of this field for all locales.
:::

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), the versions of an entry belong to the space of the entry. When Strapi gives an entry another space at start, for example after a change of the mode of its content-type, its versions take the new space. Each place only shows the history of the entries it can read.

In a space, the history of a central entry is read-only: the **Restore** button is disabled, and central entries are restored from the Control center.
