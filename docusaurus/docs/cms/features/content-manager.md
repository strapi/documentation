---
title: Content Manager
description: Learn to use the Content Manager.
toc_max_heading_level: 5
tags:
- admin panel
- content manager
- list view
- edit view
- component
- dynamic zone
- relational field
---

import ScreenshotNumberReference from '/src/components/ScreenshotNumberReference.jsx';

# Content Manager

<Tldr>
The Content Manager is Strapi’s interface for browsing and editing entries. This documentation gives an overview of the Content Manager and explains the views and how to write content in fields, components, dynamic zones and relational fields.
</Tldr>

From the <Icon name="feather" /> Content Manager, accessible via the main navigation of the admin panel, users can write and manage their content.

<IdentityCard>
  <IdentityCardItem icon="user" title="Role & permission">Minimum "Configure view" permissions in Roles > Plugins - Content Manager.</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment.</IdentityCardItem>
</IdentityCard>

## Overview

<!--
<ThemedImage
alt="Content Manager"
sources={{
    light: '/img/assets/content-manager-guideflow2.gif',
    dark: '/img/assets/content-manager-guideflow2.gif',
  }}
/>
-->

<!-- TODO: create dark mode version and replace the darkId value -->
<!-- <Guideflow lightId="zpen5g4t8p" darkId="9r22q12szr" /> -->

<InteractiveDemo id="content-manager" />

The <Icon name="feather" /> Content Manager contains the available collection and single content-types which were created beforehand using the [Content-type Builder](/cms/features/content-type-builder).

Content can be created, managed and published from the 2 categories displayed in the sub navigation of the <Icon name="feather" /> Content Manager:

- *Collection types*, which lists available content-types managing several entries. For each available collection type, multiple entries can be created, which is why each collection type is divided into 2 interfaces:
  - the list view, which displays a table with all entries created for that collection type.
  - the edit view, which focuses on a chosen entry of your collection type, and from where you can actually manage the content.

- *Single types*, which lists available content-types with only one entry. Unlike collection types, which have multiple entries, single types are not created for multiple uses. In other words, there can only be one default entry per available single type. There is therefore no list view in the Single types category.

:::note Content-Type Folders
If content-types have been organized into folders from the [Content-type Builder](/cms/features/content-type-builder#organizing-content-types-with-folders), both categories display these folders.

Click on a folder to open or close it. Folders are read-only from the <Icon name="feather" /> Content Manager, and each administrator keeps their own folders open or closed from one visit to another.

Only the folders that contain at least one content-type the administrator is allowed to see are displayed.

A folder is not displayed if it is empty, or if all the content-types it contains are hidden by [permissions](/cms/features/rbac).
:::

:::tip
Click the search icons <Icon name="magnifying-glass" classes="ph-bold" /> to use a text search and find one of your content-types and/or entries more quickly!

Specifically for your collection types' entries, you can also use the <Icon name="funnel-simple" classes="ph-bold" /> **Filters** button to set condition-based filters, which add to one another (i.e., if you set several conditions, only the entries that match all the conditions will be displayed).
:::

When [Draft & Publish](/cms/features/draft-and-publish) is enabled for the content type, the **Filters** menu includes a **Status** field. You can filter entries by:

- *Draft (never published)* (entries that have never been published),
- *Published (all)* (all published entries),
- *Published (modified)* (published entries with draft changes not yet published),
- or *Published (unmodified)* (published entries with no draft changes).

When [Draft & Publish](/cms/features/draft-and-publish) is enabled, you can also sort entries by publication status. Click the **Status** column header to sort from draft to published, or click it again to reverse the order.

:::note
- The **Status** column sort is disabled when a status filter is active, since filtered results already share the same publication status.
- Filtering on a date or date-time field lets you pick a date and, optionally, a time: picking a date only matches the entire day, while picking a date and a time matches that specific minute. Editing a filter that was set with a time keeps showing that time, and a link using an older time format is still read, matching that minute.
:::

<!-- TO INTEGRATE IN THE PAGE? USE A GUIDEFLOW?

From the list view, it is possible to:

- create a new entry <ScreenshotNumberReference number="1" />,
- make a textual search <ScreenshotNumberReference number="2" /> or set filters <ScreenshotNumberReference number="3" /> to find specific entries,
- if [Internationalization (i18n)](/cms/features/internationalization) is enabled, filter by locale to display only the entries [translated](/cms/features/internationalization) in a chosen locale <ScreenshotNumberReference number="4" />,
- configure the fields displayed in the table of the list view <ScreenshotNumberReference number="5" />,
- if [Draft & Publish](/cms/features/draft-and-publish) is enabled, see the status of each entry <ScreenshotNumberReference number="6" />,
- perform actions on a specific entry by clicking on <Icon name="dots-three-outline" /> <ScreenshotNumberReference number="7" /> at the end of the row:
  - edit <Icon name="pencil-simple" /> (see [Writing content](/cms/features/content-manager/writing-content.md)), duplicate <Icon name="copy" />, or delete <Icon name="trash"/> (see [Deleting content](#deleting-content)) the entry,
  - if [Draft & Publish](/cms/features/draft-and-publish) is enabled, <Icon name="x-circle" /> unpublish the entry, <Icon name="x-circle" /> or discard its changes,
  - if [Internationalization (i18n)](/cms/features/internationalization) is enabled, ![Delete locale icon](/img/assets/icons/v5/delete-locale.svg) delete a given locale,
- select multiple entries to simultaneously [publish, unpublish](/cms/features/draft-and-publish#bulk-actions), or [delete](#deleting-content).

:::tip
Sorting can be enabled for most fields displayed in the list view table (see <ExternalLink to="../content-manager/configuring-view-of-content-type.md" text="Configuring the views of a content-type"/>). Click on a field name, in the header of the table, to sort on that field.
:::
-->

<!-- WON'T BE INTEGRATED - TO BE VALIDATED

#### Filtering entries {#filtering-entries}

Right above the list view table, on the left side of the interface, a <Icon name="funnel-simple" classes="ph-bold" /> **Filters** button is displayed. It allows you to set one or more condition-based filters, which add to one another (i.e. if you set several conditions, only the entries that match all the conditions will be displayed).

<ThemedImage
  alt="Filters in the Content Manager"
  sources={{
    light: '/img/assets/content-manager/content-manager_filters2.png',
    dark: '/img/assets/content-manager/content-manager_filters2_DARK.png',
  }}
/>

To set a new filter:

1. Click on the <Icon name="funnel-simple" classes="ph-bold" /> **Filters** button.
2. Click on the 1st drop-down list to choose the field on which the condition will be applied.
3. Click on the 2nd drop-down list to choose the type of condition to apply.
4. Enter the value(s) of the condition in the remaining textbox.
5. Click on the **Add filter** button.

:::note
When active, filters are displayed next to the <Icon name="funnel-simple" classes="ph-bold" /> **Filters** button. They can be removed by clicking on the delete icon <Icon name="x" />.
:::
-->

## Configuration

Both the list view and the edit view can be configured.

### Configuring the list view {#list-view-settings}

The list view table can be configured in 2 ways: with a quick configuration directly from the list view, or with a permanent and advanced configuration for more options. Both configurations persist and are specific to each content type.

#### Quick configuration

The list view can be configured on the fly to choose which fields to display in the table. These display preferences are saved in the browser and persist across page refreshes and navigation.

1. Click on the settings button <Icon name="gear-six" />.
2. Tick the boxes associated with the field you want to be displayed in the table.
3. Untick the boxes associated with the fields you do not want to be displayed in the table.

<!-- MAY BE REMOVED - NOT SURE ABOUT RELEVANCE

:::tip
Relational fields can also be displayed in the list view. Please refer to <ExternalLink to="../content-manager/configuring-view-of-content-type.md" text="Configuring the views of a content-type"/> for more information on their specificities.
:::
-->

<ThemedImage
  alt="Displayed fields in the settings of a list view in the Content Manager"
  sources={{
    light: '/img/assets/content-manager/content-manager_displayed-fields.png',
    dark: '/img/assets/content-manager/content-manager_displayed-fields_DARK.png',
  }}
/>

:::tip
Tick the `documentId` field if you want handy access to this value for each entry directly from the List view.
:::

#### Permanent & advanced configuration

For more advanced list view options (e.g., enablement/disablement of search, filters and bulk actions, reordering of the list view table's fields etc.), use the full configuration interface.

:::note
The configurations only apply to the list view of the collection type from which the settings are accessed (i.e., disabling the filters or search options for a collection type will not automatically also disable these same options for all other collection types).
:::

<ThemedImage
  alt="Settings of a list view in the Content Manager"
  sources={{
    light: '/img/assets/content-manager/content-manager_settings-list-view.png',
    dark: '/img/assets/content-manager/content-manager_settings-list-view_DARK.png',
  }}
/>

<Tabs groupId="ListViewConfig">

<TabItem value="ListViewSettings" label="Settings">

1. In the list view of your collection type, click on the settings button <Icon name="gear-six" /> then <Icon name="list-plus" classes="ph-bold" /> **Configure the view** to be redirected to the list view configuration interface.
2. In the Settings area, define your chosen new settings:

| Setting name           | Instructions                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------- |
| Enable search          | Click on **TRUE** or **FALSE** to able or disable the search.                                          |
| Enable filters         | Click on **TRUE** or **FALSE** to able or disable filters.                                             |
| Enable bulk actions    | Click on **TRUE** or **FALSE** to able or disable the multiple selection boxes in the list view table. |
| Entries per page       | Choose among the drop-down list the number of entries per page.                                    |
| Default sort attribute | Choose the sorting field that will be used by default.                                             |
| Default sort order     | Choose the sorting type that will be applied by default.                                           |

3. Click on the **Save** button.

</TabItem>

<TabItem value="ListViewDisplay" label="View">

1. In the list view of your collection type, click on the settings button <Icon name="gear-six" /> then <Icon name="list-plus" classes="ph-bold" /> **Configure the view** to be redirected to the list view configuration interface.
2. In the View area, define what fields to display in the list view table, and in what order:
   - Click the add button <Icon name="plus" classes="ph-bold" /> to add a new field.
   - Click the delete button <Icon name="x" /> to remove a field.
   - Click the reorder button <Icon name="dots-six-vertical" classes="ph-bold" /> and drag and drop it to the place you want it to be displayed among the other fields.
3. Click the edit button <Icon name="pencil-simple" /> to access its available own settings:

| Setting name              | Instructions                                                              |
| ------------------------- | ------------------------------------------------------------------------- |
| Label                     | Write the label to be used for the field in the list view table.          |
| Enable sort on this field | Click on **TRUE** or **FALSE** to able or disable the sort on the field.  |

4. Click on the **Save** button.

:::note
Relational fields can also be displayed in the list view. There are however some specificities to keep in mind:

- Only one field can be displayed per relational field.
- Only first-level fields can be displayed (i.e. fields from the relation of a relation can't be displayed).
- If the displayed field contains more than one value, not all its values will be displayed, but a counter indicating the number of values. You can hover this counter to see a tooltip indicating the first 10 values of the relational field.

Note also that relational fields have a couple limitations when it comes to sorting options:

- Sorting cannot be enabled for relational fields which display several fields.
- Relational fields cannot be set as default sort.
:::

</TabItem>

</Tabs>

### Configuring the edit view {#edit-view-settings}

<ThemedImage
  alt="Configuring the edit view of the Content Manager"
  sources={{
    light: '/img/assets/content-manager/edit-view-config2.png',
    dark: '/img/assets/content-manager/edit-view-config2_DARK.png',
  }}
/>

<Tabs groupId="EditViewConfig">

<TabItem value="EditViewSettings" label="Settings">

1. In the edit view of your content-type, click on the <Icon name="dots-three-outline" /> button then <Icon name="list-plus" classes="ph-bold" /> **Configure the view**.
2. In the Settings area, define your chosen new settings:

| Setting name    | Instructions                                                                          |
| --------------- | ------------------------------------------------------------------------------------- |
| Entry title     | Choose among the drop-down list the field that should be used as title for the entry. |
| Relation open behavior     | Choose how relation entries open when clicked. **Modal (default)** opens the entry in an overlay modal. **Navigate to page** navigates to the entry's full edit page. **Open in new tab** opens it in a new browser tab.  |

3. Click on the **Save** button.

</TabItem>

<TabItem value="EditViewDisplay" label="View">

1. In the edit view of your content-type, click on the <Icon name="dots-three-outline" /> button then <Icon name="list-plus" classes="ph-bold" /> **Configure the view**.
2. In the View area, define what fields (including relational fields) to display in the list view table, in what order and what size:
   - Click the <Icon name="plus" classes="ph-bold" /> **Insert another field** button to add a new field.
   - Click the delete button <Icon name="x" /> to remove a field.
   - Click the reorder button <Icon name="dots-six-vertical" classes="ph-bold" /> and drag and drop it to the place you want it to be displayed among the other fields.
3. Click the edit button <Icon name="pencil-simple" /> of a field to access its available settings:

| Setting name    | Instructions                                                                              |
| --------------- | ----------------------------------------------------------------------------------------- |
| Label           | Write the label that should be used for the field.                                        |
| Description     | Write a description for the field, to help other administrators fill it properly.         |
| Placeholder     | Write the placeholder that should be displayed by default in the field.                   |
| Editable field  | Click on **TRUE** or **FALSE** to able or disable the edition of the field by administrators. |
| Size            | Select the size in which the field should be displayed in the Content Manager. Note that this setting is neither available for JSON and Rich Text fields, nor dynamic zones and components. |
| Entry title     | *(relational fields only)* Write the entry title that should be used for the relational field. It is recommended to choose well the entry title of relational fields as the more comprehensive it is, the easier it will be for administrators to manage the content of relational fields from the edit view. |

4. Click on the **Save** button.

:::caution
The settings and display of a component's fields cannot be managed and reordered through the entry's edit view configuration page. Click on the **Set the component's layout** button of a component to access the component's own configuration page. You will find the exact same settings and display options as for the entry, but that will specifically apply to your component.

Note also that the settings are defined for the component itself, which means that the settings will automatically be applied for every other content-type where the component is used.
:::

</TabItem>

</Tabs>

## Usage

<br/>

### Creating & Writing content

In Strapi, writing content consists in filling up fields, which are meant to contain specific content (e.g. text, numbers, media, etc.). These fields were configured for the collection or single type beforehand, through the [Content-type Builder](/cms/features/content-type-builder).

<ThemedImage
  alt="Edit view to write content"
  sources={{
    light: '/img/assets/content-manager/edit-view3.png',
    dark: '/img/assets/content-manager/edit-view3_DARK.png',
  }}
/>

To write or edit content:

1. In the <Icon name="feather" /> Content Manager:
    - Either click on the **Create new entry** button in the top right corner of the collection type of your choice to create a new entry,
    - Or access the edit view of your already created collection type's entry or single type.
2. Write your content, following the available field schema. You can refer to the table below for more information and instructions on how to fill up each field type.

:::note
New entries are only considered created once some of their content has been written and saved once. Only then will the new entry be listed in the list view.
:::

:::tip
While in the Edit view, click the <Icon name="dots-three-outline"/> in the top right corner of the page to view the published, updated, and created dates for the entry. Use the <Icon name="copy"/>&nbsp;**Copy document ID** button to copy the value to your clipboard. This is only available for collection type entries.
:::

<!-- MAY BE REMOVED - NOT SURE ABOUT RELEVANCE

:::info
If Draft & Publish is enabled for your content-type (it's enabled by default), the fields work the same way whether you are editing the draft or published version.
:::
-->

| Field name  | Instructions                                                                                                                                                                                                                                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text        | Write your content in the textbox.                                                                                                                                                                                                                                                                                                                                        |
| Rich text (Markdown) | Write your textual content in the editor, in Markdown. Some basic formatting options (titles, bold, italics, underline) are available in the top bar of the editor to apply to selected text. A **Preview mode/Markdown mode** button to switch between modes is also available. <br /><br /> 💡 The box can be expanded by clicking on **Expand** in the bottom bar. It displays side by side, at the same time, the textbox that you can edit and the preview. |
| Rich text (Blocks) | Write and manage your content in the editor, which automatically renders live all additions/updates. In the Blocks editor, paragraphs behave as blocks of text: hovering on a paragraph will display an icon <Icon name="dots-six-vertical" classes="ph-bold"/> on which to click to reorder the content. Options to format or enrich the content are also accessible from the top bar of the editor (basic formatting options, code, links, image etc.). Links can be absolute URLs, relative paths (e.g. `/about`), or fragment-only links (e.g. `#anchor`). <!-- <br /><br /> 💡 Type `/` in the editor to have access to the list of all available options and select one. --> <br /><br /> 💡 You can use text formatting keyboard shortcuts in the Blocks editor (e.g. bold, italics, underline, and pasting link). |
| Number      | Write your number in the textbox. Up and down arrows, displayed on the right of the box, allow you to increase or decrease the current number indicated in the textbox.                                                                                                                                                                                                       |
| Date        | 1. Click the date and/or time box. <br /> 2. Type the date and time or choose a date using the calendar and/or a time from the list. The calendar view fully supports keyboard-based navigation. |
| Media       | Click **Add asset**, on the right of the field label, then choose **Browse library**, **Upload from device** or **Upload from URL**. <br /><br /> 💡 It is possible to drag and drop files from your computer in the media area. See [media fields](#media-fields) for more information. |
| Relation    | Choose an entry from the drop-down list. See [relational fields](#relational-fields) for more information.                                                                                                                                                                                                          |
| Boolean     | Click on **TRUE** or **FALSE**.                                                                                                                                                                                                                                                                                                                                               |
| JSON        | Write your content, in JSON format, in the code textbox.                                                                                                                                                                                                                                                                                                                  |
| Email       | Write a complete and valid email address.                                                                                                                                                                                                                                                                                                                                 |
| Password    | Write a password. <br /><br /> 💡 Click the <Icon name="eye" /> icon, displayed on the right of the box, to show the password.                                                                                                                                                                                                                                                                |
| Enumeration | 1. Click the drop-down list. <br /> 2. Choose an entry from the list.                                                                                                                                                                                                                                                                                                       |
| UID         | Write a unique identifier in the textbox. A "Regenerate" button, displayed on the right of the box, allows automatically generating a UID based on the content type name.                                                                                                                                                                                                |

:::note
Filling out a [custom field](/cms/features/content-type-builder#custom-fields) depends on the type of content handled by the field. Please refer to the dedicated documentation for each custom field hosted on the <ExternalLink to="https://community.strapi.io/marketplace" text="Marketplace"/>.
:::

#### Components

Components are a combination of several fields, which are grouped together in the edit view. Writing their content works exactly like for independent fields, but there are some specificities to components.

There are 2 types of components: non-repeatable and repeatable components.

<Tabs groupId="Components">

<TabItem value="NonRepeatable" label="Non-repeatable components">

<ThemedImage
  alt="Non-repeatable component - No entry yet"
  width="80%"
  sources={{
    light: '/img/assets/content-manager/edit-view_component3.png',
    dark: '/img/assets/content-manager/edit-view_component3_DARK.png',
  }}
/>
<ThemedImage
  alt="Non-repeatable component - With entries"
  width="80%"
  sources={{
    light: '/img/assets/content-manager/edit-view_component2.png',
    dark: '/img/assets/content-manager/edit-view_component2_DARK.png',
  }}
/>

A non-repeatable component groups several fields, and an entry holds a single instance of it.

When the component has not been added yet, the edit view does not display its fields. The component area only displays a <Icon name="plus-circle" /> _No entry yet. Click to add one._ message. To add the component:

1. Click on the _No entry yet. Click to add one._ message.
2. If you're editing a collection type, choose <Icon name="plus"/>&nbsp;**Empty entry** to start with blank fields, or <Icon name="copy"/>&nbsp;**Use existing content…** to [copy the component from an existing entry](#reusing-existing-component-content).<br/>If you're editing a single type, the component is added directly with blank fields.
3. Fill in the fields of the component.

To remove the component and its content from the entry, click on the delete button <Icon name="trash"/>, displayed on the right of the component name.

When editing collection types, once the component is added, another button, displayed on the right of the component name just before the delete button, copies content from an existing entry into the component. Its label depends on the content of the component:
  - <Icon name="copy"/>&nbsp;**Use existing content…** while all the fields of the component are empty or still hold their default values.
  - <Icon name="copy"/>&nbsp;**Replace content…** as soon as a field holds another value, since copying then overwrites the current content.

  <ThemedImage
    alt="Replace content button of a non-repeatable component"
    width="80%"
    sources={{
      light: '/img/assets/content-manager/edit-view_component-copy-button.png',
      dark: '/img/assets/content-manager/edit-view_component-copy-button_DARK.png',
    }}
  />

</TabItem>

<TabItem value="Repeatable" label="Repeatable components">

<ThemedImage
  alt="Repeatable component"
  width="80%"
  sources={{
    light: '/img/assets/content-manager/edit-view_component4.png',
    dark: '/img/assets/content-manager/edit-view_component4_DARK.png',
  }}
/>

Repeatable components are also a combination of fields, but they allow the creation of multiple component entries, all following the same combination of fields.

To add a new entry and display its combination of fields:

1. Click on the add button <Icon name="plus-circle" /> to add the component.
2. If you're editing a collection type, choose <Icon name="plus"/>&nbsp;**Empty entry** to start with blank fields, or <Icon name="copy"/>&nbsp;**Use existing content…** to [copy the component's content from an existing entry](#reusing-existing-component-content).<br/>If you're editing a single type, the component is added directly with blank fields.
3. Fill in the fields of the component.
4. (optional) Click on the <Icon name="plus"/>&nbsp;**Add an entry** button to add another entry. In collection types, the same <Icon name="plus"/>&nbsp;**Empty entry** and <Icon name="copy"/>&nbsp;**Use existing content…** choices are displayed.

The repeatable component entries can be reordered or deleted directly in the edit view, using buttons displayed on the right of the entry area.

- Use the drag & drop button <Icon name="dots-six-vertical" classes="ph-bold" /> to reorder entries of your repeatable component.
- Use the delete button <Icon name="trash"/> to delete an entry from your repeatable component.

:::note
Unlike regular fields, the order of the entries of a repeatable component is important. It should correspond exactly to how end users will read/see the content.
:::

</TabItem>

</Tabs>

##### Reusing existing component content {#reusing-existing-component-content}

In collection types, the content of a component can be copied from an existing entry instead of being filled in again by hand. The source entry must belong to the same content-type and locale, and can be the current entry.
This applies to non-repeatable components, repeatable components and the components of dynamic zones.

<ThemedImage
  alt="Copy modal for an existing component"
  sources={{
    light: '/img/assets/content-manager/edit-view_copy-component-modal.png',
    dark: '/img/assets/content-manager/edit-view_copy-component-modal_DARK.png',
  }}
/>

1. Click on <Icon name="copy"/>&nbsp;**Use existing content…** (or <Icon name="copy"/>&nbsp;**Replace content…** for a filled non-repeatable component) from the [component](#components) or [dynamic zone](#dynamic-zones) field.
2. In the left pane of the window, pick an entry from the _Recently updated entries_ list, or use the _Search all entries_ field to find one.
3. In the right pane, review the content to copy:
   - For repeatable components and dynamic zones, tick the box of each component to copy, or tick **Select all**.
   - For non-repeatable components, review the read-only preview. If the entry holds several matching components, for instance when the component is nested in a repeatable component, pick one of them.
4. Click on the confirmation button. Its label depends on the selection: **Use content**, **Use content from [number] items** or **Replace content**. **Replace content** overwrites the current content of the non-repeatable component, and a warning in the window reminds you of it.

The copied content is added to the field and displays a _Copied_ badge until the entry is saved.
The copied content is independent from the source entry: editing it does not change the original entry.

The following rules apply when copying content:

- The content is copied from the same field only: a component used in another field of the source entry is not offered.
- Entries that do not hold the component are disabled in the list. For a component nested in another component, the check only runs once the entry is picked.
- The current entry is listed first, with a _This entry_ badge, and copies from its last saved version. The current entry is disabled in the list while it has unsaved changes.
- If [Draft & Publish](/cms/features/draft-and-publish) is enabled, the content is copied from the draft version of the source entry, which can differ from its published version.
- The values of `uid` fields and of fields set as unique are not copied. These fields are left empty, so they can be filled in with new values.
- Relations of the copied components are copied too. A warning is displayed if some relations could not be loaded.
- The selection cannot exceed the number of components the field can still hold. The limit comes from the maximum set in the Content-type Builder (_Maximum components_ for [repeatable components](/cms/features/content-type-builder#components), _Maximum value_ for [dynamic zones](/cms/features/content-type-builder#dynamiczones)). If too many components are selected, the confirmation button is disabled and the window indicates how many components to unselect.


#### Dynamic zones

Dynamic zones are a combination of components, which themselves are composed of several fields. Writing the content of a dynamic zone requires additional steps in order to access the fields.

<ThemedImage
  alt="Writing content for a dynamic zone"
  sources={{
    light: '/img/assets/content-manager/edit-view_dynamic-zone-1.png',
    dark: '/img/assets/content-manager/edit-view_dynamic-zone-1_DARK.png',
  }}
/>

<ThemedImage
  alt="Writing content for a dynamic zone"
  sources={{
    light: '/img/assets/content-manager/edit-view_dynamic-zone-2.png',
    dark: '/img/assets/content-manager/edit-view_dynamic-zone-2_DARK.png',
  }}
/>

In the component picker, each component displays an icon.
A component whose schema defines a preview image displays that image as a thumbnail instead, and hovering over it shows an enlarged version.
Developers set this image in the [component schema](/cms/backend-customization/models#component-preview-images).

1. Click on the <Icon name="plus-circle" /> **Add a component to [dynamic zone name]** button.
2. Choose a component available for the dynamic zone.
3. If you're editing a collection type, choose <Icon name="plus"/>&nbsp;**Empty component** to start with blank fields, or <Icon name="copy"/>&nbsp;**Use existing content…** to [copy components from an existing entry](#reusing-existing-component-content). If you're editing a single type, the component is added directly with blank fields.
4. Fill in the fields of the component.

Dynamic zones' components can also be reordered or deleted directly in the edit view, using buttons displayed in the top right corner of the component area.

- Use the drag & drop button <Icon name="dots-six-vertical" classes="ph-bold" /> to reorder components in your dynamic zone.
- Use the delete button <Icon name="trash"/> to delete a component from your dynamic zone.

:::tip
You can also use the keyboard to reorder components: focus the component using Tab, press Space on the drag & drop button <Icon name="dots-six-vertical" classes="ph-bold" /> and use the arrow keys to then re-order, pressing Space again to drop the item.
:::

:::note
Unlike regular fields, the order of the fields and components inside a dynamic field is important. It should correspond exactly to how end users will read/see the content.
:::

#### Media fields {#media-fields}

Media fields hold one or several assets of the [Media Library](/cms/features/media-library), depending on whether the field was created as _Single media_ or _Multiple media_ in the [Content-type Builder](/cms/features/content-type-builder):

- A single media field displays its asset on one row, with the asset thumbnail, its name, and buttons to copy the asset link, edit the asset or remove it from the field.
- A multiple media field displays its assets as cards, followed by a drop zone. Arrows page through the cards when they do not all fit. The <Icon name="dots-three" classes="ph-bold" /> button of each card gives access to **Copy link**, **Edit** and **Remove**.

To add assets to a media field:

1. Click **Add asset**, on the right of the field label.
2. Choose one of the following options:
   - **Browse library** to pick assets already uploaded in the Media Library (see [asset picker](#asset-picker)),
   - **Upload from device** to upload files from your computer,
   - **Upload from URL** to upload files from their URLs.

You can also drag and drop files from your computer in the media area.

Files uploaded from a media field are added at the root of the Media Library. Each file displays its upload progress in the field, and a failed upload stays in the field until you retry or remove it.

:::note
**Browse library** requires the _Access the Media Library_ permission of the Upload plugin. Both upload options require its _Create_ permission (see [Users & Permissions](/cms/features/users-permissions)). An option is hidden when your role does not have the corresponding permission.
:::

##### Picking assets from the Media Library {#asset-picker}

**Browse library** opens the asset picker, with 2 tabs:

- **Browse assets** displays the Media Library list, with its folders, search, filters, sort order and views (see [finding assets](/cms/features/media-library#finding-assets)). Assets of a type the field does not accept are displayed but cannot be selected.
- **Selected assets** displays the assets currently selected, as a grid. For a multiple media field, drag and drop the assets to reorder them: the field keeps this order.

The asset picker opens with the assets the field already holds selected. For a single media field, selecting an asset replaces the previous one. Click **Confirm** to update the field: the button is enabled once the selection differs from the field content.

:::note
With the `useLegacyMediaLibrary` property set to `true` in the [`config/features` file](/cms/configurations/features), media fields keep the previous interface.
:::

#### Relational fields

Relation-type fields added to a content-type allow establishing a relation with another collection type. These fields are called "relational fields". 

The content of relational fields is written from the edit view of the content-type they belong to. However, relational fields can point to one or several entries of the other collection type, this is why in the Content Manager it is possible to manage a content-type's relational fields to choose which entries are relevant.

<details>
<summary>Example of relational fields</summary>

In my Strapi admin panel I have created 2 collection types:

- Restaurant, where each entry is a restaurant
- Category, where each entry is a type of restaurant

I want to assign a category to each of my restaurants, therefore I have established a relation between my 2 collection types: restaurants can have one category.

In the Content Manager, from the edit view of my Restaurant entries, I can manage the Category relational field, and choose which entry of Category is relevant for my restaurant.
<br/>

</details>

<!-- MAY BE REMOVED - FEELS LIKE REPETITION

The relational fields of a content-type are displayed among regular fields. For each relational field is displayed a drop-down list containing all available entry titles. It allows to choose which entry the relational fields should point to. You can either choose one or several entries depending on the type of relation that was established.-->

<ThemedImage
  alt="Relational fields in the edit view"
  sources={{
    light: '/img/assets/content-manager/edit-view_relational-fields2.png',
    dark: '/img/assets/content-manager/edit-view_relational-fields2_DARK.png',
  }}
/>

<Tabs groupId="RelationalFields">

<TabItem value="OneChoice" label="One-choice relational fields">

Many-to-one, one-to-one, and one-way types of relation only allow you to choose one entry per relational field.

<ThemedImage
  alt="One-choice relational fields"
  width="40%"
  sources={{
    light: '/img/assets/content-manager/RF_one-choice2.png',
    dark: '/img/assets/content-manager/RF_one-choice2_DARK.png',
  }}
/>

To select the only relevant relational field's entry:

1. In the content-type's edit view, click on the drop-down list of the relational field.
2. Among the list of entries, choose one.

To remove the entry selected in the drop-down list, click on the delete button <Icon name="x" />.

</TabItem>

<TabItem value="MultipleChoice" label="Multiple-choice relational fields">

Many-to-many, one-to-many, and many-ways types of relation allow you to choose several entries per relational field.

<ThemedImage
  alt="Multiple choices relational fields"
  width="40%"
  sources={{
    light: '/img/assets/content-manager/RF_multiple-choices2.png',
    dark: '/img/assets/content-manager/RF_multiple-choices2_DARK.png',
  }}
/>

To select the relevant relational field's entries:

1. In the content-type's edit view, click on the drop-down list of the relational field.
2. Among the list of entries, choose one.
3. Repeat step 2 until all relevant entries have been chosen.

To remove an entry, click on the cross button <Icon name="x" classes="ph-bold" /> in the selected entries list.

Entries from multiple-choice relational fields can be reordered, indicated by a drag button <Icon name="dots-six-vertical" classes="ph-bold" />. To move an entry, click and hold it, drag it to the desired position, then release it.

</TabItem>

</Tabs>

:::tip
- Not all entries are listed by default: more can be displayed by clicking on the **Load more** button. Also, instead of choosing an entry by scrolling the list, you can click any relational field drop-down list and type to search a specific entry.

- Click on the name of an entry to open it. The behavior depends on the **Relation open behavior** setting configured in the edit view: the entry opens in a modal (default), navigates to its full edit page, or opens in a new browser tab. See [Configuring the edit view](#edit-view-settings) to change this setting.
:::

:::note
- If the [Draft & Publish feature](/cms/features/draft-and-publish) is activated for the content-type the relational field belongs to, you will notice blue or green dots next to the entries names in the drop-down list. They indicate the status of the entry, respectively draft or published content.
- If the [Internationalization (i18n) feature](/cms/features/internationalization) is enabled for the content-type, the list of entries may be limited or differ from one locale to another. Only relevant entries that can possibly be chosen for a relational field will be listed.
:::

<!-- Add a section "Managing entries" here with the explanations of the list view interface? Or before "Creating & Writing content"? Or maybe have 1. "Creating & managing entries" 2. "Writing content"? Or just use a Guideflow? -->

### Deleting content

You can delete content by deleting any entry of a collection type, or the default entry of a single type.

1. In the edit view of the entry, click on <Icon name="dots-three-outline" /> at the top right of the interface, and click the **Delete document** button.<br/>If Internationalization is enabled for the content-type, you can also choose to delete only the currently selected locale by clicking on the **Delete locale** button.
2. In the window that pops up, click on the **Confirm** button to confirm the deletion.

<ThemedImage
  alt="Deleting entries"
  sources={{
    light: '/img/assets/content-manager/deleting-entries.png',
    dark: '/img/assets/content-manager/deleting-entries_DARK.png',
  }}
/>

:::tip
You can delete entries from the list view of a collection type, by clicking on <Icon name="dots-three-outline" />  on the right side of the entry's record in the table, then choosing the <Icon name="trash"/> **Delete document** button.<br/>If [Internationalization](/cms/features/internationalization) is enabled for the content-type, **Delete document** deletes all locales while **Delete locale** only deletes the currently listed locale.
:::

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), the Content Manager shows the content of the current place:

- In a space, the lists show the entries of that space and the central entries. Per-space content-types that are not available in the space do not appear in the navigation.
- In the Control center, the lists show the entries of every space and the central entries.

In the Control center, the list view of a per-space collection type adds a **Space** column and a space filter. The **Space** column shows the space of each entry, or **Not assigned** for an entry with no space (see [From central to per-space](/cms/plugins/spaces/configuration#from-central-to-per-space)). The space filter offers **All spaces**, **Not assigned**, and each space where the content-type is available.

<ThemedImage
  alt="List view of a per-space collection type in the Control center, with the Space column and the space filter"
  sources={{
    light: '/img/assets/spaces/cm-control-center-list.png',
    dark: '/img/assets/spaces/cm-control-center-list_DARK.png',
  }}
/>

When you create an entry of a per-space content-type from the Control center, choose its space in the **Belongs to** field of the *Space* panel before you save the entry. The **Belongs to** list only offers the spaces where the content-type is available. When the content-type is available in only one space, the **Belongs to** field is prefilled with that space. Relations and media can then only point to the entries and files of that space and to central content.

Before the first save, choosing a space removes the relations and media that this space cannot reach. Relations and media that point to central content stay, and a notice below the **Belongs to** field gives the number of removed relations and the names of the removed media files. Once the entry is saved, the *Space* panel only shows the space of the entry.

<ThemedImage
  alt="Space panel in the edit view of an entry created from the Control center"
  sources={{
    light: '/img/assets/spaces/cm-entry-space-panel.png',
    dark: '/img/assets/spaces/cm-entry-space-panel_DARK.png',
  }}
/>

In a space, new entries always belong to the current space, and the *Space* panel is not displayed.

In the Control center, when the selected entries of a per-space content-type belong to more than one space, the selection count next to the bulk actions also gives the number of spaces, for example "2 entries selected in 2 spaces". The bulk publish window shows the space of each selected entry.

<ThemedImage
  alt="Bulk publish window with the Space column"
  sources={{
    light: '/img/assets/spaces/cm-bulk-publish-space.png',
    dark: '/img/assets/spaces/cm-bulk-publish-space_DARK.png',
  }}
/>

A space can read central entries but cannot create, edit, publish, or delete them: the server refuses these actions, and central entries are managed from the Control center. In a space, the edit view of a central entry, of a collection type or a single type, is read-only. The *Space* panel of a central entry shows **Central** and explains that the content-type is managed in the Control center and shared as read-only with the current space.

<ThemedImage
  alt="Read-only edit view of a central entry in a space, with the Space panel"
  sources={{
    light: '/img/assets/spaces/cm-central-entry-in-space.png',
    dark: '/img/assets/spaces/cm-central-entry-in-space_DARK.png',
  }}
/>

In a per-space content-type, unique fields are unique within each space: 2 spaces can each hold an entry with the same unique value.

The [permanent configuration](#permanent--advanced-configuration) of the list view of a content-type, set with **Configure the view**, is the same in every space and in the Control center.

<!-- TODO: document moving entries to another space, one by one or in bulk, once available. -->
