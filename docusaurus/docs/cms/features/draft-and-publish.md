---
title: Draft & Publish
description: Learn how you can use the Draft & Publish feature of Strapi 5 to manage drafts for content.
displayed_sidebar: cmsSidebar
toc_max_heading_level: 5
tags:
 - content manager
 - content type builder
 - draft & publish
 - publishing a draft
 - unpublishing content
 - features
---

# Draft & Publish

<Tldr>
Draft & Publish separates drafts from live entries, allowing editors to stage content before release. This documentation shows how to enable it per content type and manage publish or unpublish actions.
</Tldr>

The Draft & Publish feature allows you to manage drafts for your content.

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">Free feature</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">None</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Available but disabled by default</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

<!-- <Guideflow lightId="3r3wj5lbnk" darkId="ok8y5xehxp"/> -->

<InteractiveDemo id="draft-and-publish" />

## Configuration

**Path to configure the feature:** <Icon name="layout" /> Content Type Builder

For your content types to be managed with Draft & Publish in the Content Manager, the feature must be enabled through the Content-type Builder. Draft & Publish can be configured for each content type.

1. Either edit an already created content type of your choice, or create a new content type (see [Content Type Builder](/cms/features/content-type-builder) documentation for more information).
2. Go to the **Advanced settings** tab.
3. Tick the Draft & Publish option.
4. Click the **Finish** button.

<ThemedImage
  alt="Content-type Builder's advanced settings"
  sources={{
    light: '/img/assets/content-type-builder/advanced-settings.png',
    dark: '/img/assets/content-type-builder/advanced-settings_DARK.png',
  }}
/>

:::note Reserved attribute name
When Draft & Publish is enabled on a content type, the attribute name `status` is reserved by Strapi and cannot be used for a user-defined attribute. The Content-type Builder will block:

- Adding an attribute named `status` to a Draft & Publish-enabled content type.
- Enabling Draft & Publish on a content type that already has a `status` attribute.

If a content type inherited a `status` attribute from a Strapi v4 project, Strapi 5 logs a warning at bootstrap. Rename the attribute before re-enabling Draft & Publish to avoid API conflicts. See the [migration guide](/cms/migration/v4-to-v5/breaking-changes/reserved-attributes-status) for the full procedure.
:::

### Recording the first publication date <FeatureFlagBadge feature="experimental_firstPublishedAt" /> {#recording-the-first-publication-date}

When this future flag is enabled (see [features configuration](/cms/configurations/features)), Strapi automatically adds a `firstPublishedAt` attribute to all content-types that use Draft & Publish. The attribute saves the date and time when an entry is first published and never changes even if the entry is unpublished and published again.

:::caution
If the feature flag is disabled later, the `firstPublishedAt` attribute and its stored values are removed.
:::

## Usage

With Draft & Publish enabled, the [Content Manager's edit view](/cms/features/content-manager#overview) indicates the current status of your content type's entry at the top of the interface. Your content can have 3 statuses:

- <span style={{color:"#5cb176"}}>Published</span>: The content was previously published. There are no pending draft changes saved.
- <span style={{color:"#ac73e6"}}>Modified</span>: The content was previously published. You made some changes to the draft version and saved these changes, but the changes have not been published yet.
- <span style={{color:"#7b79ff"}}>Draft</span>: The content has never been published yet.

When Draft & Publish is eanbled, in the [Content Manager](/cms/features/content-manager) list view, you can filter entries by status using the **Filters** button. You can also sort entries by publication status by clicking the **Status** column header in the list view.

### Working with drafts

**Path:** <Icon name="feather" /> Content Manager, edit view of your content type

While editing a document, you can see 2 tabs:

- The _Draft_ tab is where you can edit your content.
- The _Published_ tab is a read-only tab where edition of all fields is disabled. The _Published_ tab only exists to show what is the content of fields in the published version.

<ThemedImage
  alt="Editing draft version"
  sources={{
    light: '/img/assets/content-manager/editing_draft_version3.png',
    dark: '/img/assets/content-manager/editing_draft_version3_DARK.png',
  }}
/>

By default, each newly created content is a draft. Drafts can be modified and saved at will, using the **Save** button in the _Entry_ box on the right side of the interface, until they are ready to be published.

Once you made changes to a draft, you have 3 possible options, all available in the _Entry_ box on the right side of the interface:
- **Publish** your document (see [Publishing a draft](#publishing-a-draft)),
- **Save** your draft for later retrieval,
- or discard changes, by clicking on <Icon name="dots-three-outline" /> and choosing <Icon name="x-circle" /> **Discard changes**.

### Publishing a draft

**Path:** <Icon name="feather" /> Content Manager, edit view of your content type

To publish a draft, click on the **Publish** button in the _Entry_ box on the right side of the interface.

After a draft is published:

- The content of the _Draft_ and _Published_ tabs should be exactly the same (but the _Published_ tab remains read-only).
- The status, below the document's title, will switch to "Published".

:::caution
Before publishing a draft, make sure the draft doesn't have relations with other non-published content, otherwise some of the content may not be available through the API. If the draft is published anyway, publish the related entries, then republish the entry to include those relations.
:::

When a document has both a draft and a published version available, the published version can be found in the _Published_ tab. If the document has only a draft version, you can not click on the _Published_ tab.

<ThemedImage
  alt="Editing published version"
  sources={{
    light: '/img/assets/content-manager/editing_published_version3.png',
    dark: '/img/assets/content-manager/editing_published_version3_DARK.png',
  }}
/>


:::tip
To schedule publication (i.e. convert a draft to a published entry at a given date and time) you can include it in a release and schedule the publication of that release. Please refer to the [Releases feature](/cms/features/releases) documentation for more information.
:::



### Unpublishing content

**Path:** <Icon name="feather" /> Content Manager, edit view of your content type

To unpublish a previously published content: from the _Draft_ tab, click on <Icon name="dots-three-outline" /> in the _Entry_ box on the right side of the interface and choose the **Unpublish** button.

If the draft version of the document contains content different from the published version, you can decide what to do with both content when unpublishing:

1. From the _Draft_ tab, click on <Icon name="dots-three-outline" /> in the _Entry_ box on the right side of the interface and choose the **Unpublish** button.
2. In the Confirmation dialog that opens, you can choose to:
    - **Unpublish and keep last draft**, so that all the content you currently have in the _Draft_ tab is preserved, but the all the content from the _Published_ tab is definitely gone
    - **Unpublish and replace last draft** to discard any existing content in the _Draft_ tab and replace it with the content of all fields from the _Published_ tab
3. Click **Confirm**. The desired changes will be applied to both the _Draft_ and _Published_ tabs and the new status of the entry will also be reflected below the entry title.

<ThemedImage
  alt="Unpublish a document"
  sources={{
    light: '/img/assets/content-manager/content-manager_unpublish.png',
    dark: '/img/assets/content-manager/content-manager_unpublish_DARK.png',
  }}
/>

### Discarding changes

**Path:** <Icon name="feather" /> Content Manager, edit view of your content type

To discard all changes made to a draft, click on <Icon name="dots-three-outline" /> in the _Entry_ box on the right side of the interface and choose <Icon name="x-circle" /> **Discard changes**.

Discarding changes reverts the draft to match the published version. If your draft has relations to unpublished entries, a warning will appear in the confirmation dialog, informing you that these relations will be removed since unpublished entries are not part of the published version.

:::tip Content History
If you need to restore a previous draft version instead of reverting to the published version, you can use the [Content History](/cms/features/content-history) feature to browse and restore earlier saved states.
:::

### Bulk actions

**Path:** <Icon name="feather" /> Content Manager, list view of your content type

Selecting multiple entries from the [Content Manager's list view](/cms/features/content-manager#overview) will display additional buttons to publish or unpublish several entries simultaneously. This is what is called "bulk publishing/unpublishing".

:::caution
If the [Internationalization feature](/cms/features/internationalization) is installed, the bulk publish/unpublish actions only apply to the currently selected locale.
:::

<ThemedImage
  alt="Unpublish a document"
  sources={{
    light: '/img/assets/content-manager/bulk-publish.png',
    dark: '/img/assets/content-manager/bulk-publish_DARK.png',
  }}
/>

#### Bulk publishing drafts

To publish several entries at the same time:

1. From the list view of the Content Manager, select your entries to publish by ticking the box on the left side of the entries' record.
2. Click on the **Publish** button located above the header of the table.
3. In the _Publish entries_ dialog, check the list of selected entries and their status:
   - <Icon name="check-circle" color="rgb(58,115,66)"/> Ready to publish: the entry can be published
   - <Icon name="x-circle" color="rgb(190,51,33)" /> "[field name] is required", "[field name] is too short" or "[field name] is too long": the entry cannot be published because of the issue stated in the red warning message.
4. (optional) If some of your entries have a <Icon name="x-circle" color="rgb(190,51,33)" /> status, click the <Icon name="pencil-simple" /> edit buttons to fix the issues until all entries have the <Icon name="check-circle" color="rgb(58,115,66)"/> Ready to publish status. Note that you will have to click on the **Refresh** button to update the _Publish entries_ dialog as you fix the various entries issues.
5. Click the **Publish** button.
6. In the confirmation dialog box, confirm your choice by clicking again on the **Publish** button.

#### Bulk unpublishing content

To unpublish several entries at the same time:

1. From the list view of the Content Manager, select your entries to unpublish by ticking the box on the left side of the entries' record.
2. Click on the **Unpublish** button located above the header of the table.
3. In the confirmation dialog box, confirm your choice by clicking again on the **Unpublish** button.

### Usage with APIs

Draft or published content can be requested, created, updated, and deleted using the `status` parameter through the various front-end APIs accessible from [Strapi's Content API](/cms/api/content-api). To query documents by the relationship between their draft and published versions, such as never-published or modified documents, use the `publicationFilter` parameter (REST and GraphQL) or the equivalent Document Service API option.

<CustomDocCardsWrapper>
<CustomDocCard icon="cube" title="REST API" description="Learn how to use the status parameter with the REST API." link="/cms/api/rest/status"/>
<CustomDocCard icon="cube" title="REST API: publicationFilter" description="Query never-published, modified, and other publication-related groups of documents." link="/cms/api/rest/publication-filter"/>
<CustomDocCard icon="cube" title="GraphQL API" description="Learn how to use the status parameter with GraphQL API." link="/cms/api/graphql#status"/>
<CustomDocCard icon="cube" title="GraphQL API: publicationFilter" description="Query never-published, modified, and more with the PublicationFilter enum." link="/cms/api/graphql#publication-filter"/>
</CustomDocCardsWrapper>

On the back-end server of Strapi, the Document Service API can also query and manage draft and published content:

<CustomDocCardsWrapper>
<CustomDocCard icon="cube" title="Document Service API" description="Learn how to use the status parameter with the Document Service API." link="/cms/api/document-service/status"/>
<CustomDocCard icon="cube" title="Document Service API: publicationFilter" description="Query never-published, modified, and more from server-side code." link="/cms/api/document-service/publication-filter"/>
</CustomDocCardsWrapper>

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), an entry has one publication status, whatever space reads the entry: publishing a central entry publishes the entry for every space.

When a field is set to unique, Strapi checks the field value on publish within the space of the entry, so 2 spaces can each publish an entry with the same unique value.

In the Control center, the bulk publish window of a per-space content-type shows the space of each selected entry.

<ThemedImage
  alt="Bulk publish window with the Space column"
  sources={{
    light: '/img/assets/spaces/cm-bulk-publish-space.png',
    dark: '/img/assets/spaces/cm-bulk-publish-space_DARK.png',
  }}
/>
