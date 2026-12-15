---
title: Content-type Builder
description: Learn to use the Content-type Builder.
toc_max_heading_level: 5
tags:
- admin panel
- content type builder
- content types
- content type folders
- component
- dynamic zone
- custom field
---

import ScreenshotNumberReference from '/src/components/ScreenshotNumberReference.jsx';
import ConditionalFields from '/docs/snippets/conditional-fields.md'
import StrapiAiCredits from '/docs/snippets/strapi-ai-credits.md'

# Content-type Builder

<Tldr>
The Content-type Builder is a tool for designing content types and components. This documentation gives an overview of the Content-type Builder and covers field options, relations, component usage, and shares data modeling tips.
</Tldr>

From the <Icon name="layout" /> Content-type Builder, accessible via the main navigation of the admin panel, users can create and edit their content types.

<IdentityCard>
  <IdentityCardItem icon="user" title="Role & permission">Minimum "Read" permission in Roles > Plugins - Content Type Builder.</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in Development environment only.</IdentityCardItem>
</IdentityCard>

## Overview

<!-- <Guideflow lightId="lpnm3w1ber" darkId="zklmd4gijr" /> -->

<InteractiveDemo id="content-type-builder" />

The <Icon name="layout" /> Content-type Builder allows the creation and management of content-types, which can be:

- Collection types: content-types that can manage several entries.
- Single types: content-types that can only manage one entry.
- Components: content structure that can be used in multiple collection types and single types. Although they are technically not proper content-types because they cannot exist independently, components are also created and managed through the Content-type Builder, in the same way as collection and single types.

All 3 are displayed as categories in the sub navigation of the <Icon name="layout" /> Content-type Builder. In each category are listed all content-types and components that have already been created.

Collection types and single types can also be [grouped into folders](#organizing-content-types-with-folders), to keep the sub navigation organized as a project grows.

:::tip
Click the search icon <Icon name="magnifying-glass" classes="ph-bold" /> in the <Icon name="layout" /> Content-type Builder sub navigation to find a specific collection type, single type, or component.
:::

In the Content-type Builder's sub navigation is also displayed a centralised **Save** button that applies for all content-types and components. Along with the display of statuses for both content-types/components and fields, this allows you to work on several content-types and components at the same time. The following statuses can be displayed:

- `New` or `N` indicates that a content-type/component or field is new and hasn't been saved yet,
- `Modified` or `M` indicates that a content-type/component or field has been modified since the last save,
- `Deleted` or `D` indicates that a content-type/component or field has been deleted but that it will only be confirmed once saved.

:::note
Clicking on the **...** button next to **Save** gives access to other options, such as **Undo/Redo last change** and **Discard all changes**. These options are also centralised, meaning that they apply to the last action(s) that was/were done on all content-types, components and fields since the last time you saved.
:::

## Configuration

The Content-type Builder requires no configuration to be used. The folders used to organize content-types are however stored in a dedicated file, which can be edited directly.

### Code-based configuration

The folders displayed in the Content-type Builder sub navigation (see [Organizing content-types with folders](#organizing-content-types-with-folders)) are stored in the `src/content-structure/groups.json` file.

The file is versioned with the rest of your project, so the organization defined locally is shared with your team and deployed with your application.

Folder organization therefore travels with your project's code: deploy the file to move it from one environment to another.

:::note
[Data Transfer](/cms/features/data-management) exports, imports and transfers database content and media, not project source files, so it never carries `groups.json`. After a transfer, the destination project keeps the folders defined in its own `groups.json`. To get the same folders on both sides, deploy the file with your code.
:::

Folders are called `groups` in the file, and are listed per section, `collectionTypes` and `singleTypes`. Each group has an identifier, a name, a parent, and a list of children:

```json title="/src/content-structure/groups.json"
{
  "version": 1,
  "sections": {
    "collectionTypes": {
      "groups": [
        {
          "id": "grp_x8k2m4p7q1",
          "name": "Restaurants",
          "parent": null,
          "children": [{ "type": "group", "id": "grp_c3v9n5t2w6" }]
        },
        {
          "id": "grp_c3v9n5t2w6",
          "name": "Menus",
          "parent": "grp_x8k2m4p7q1",
          "children": [{ "type": "contentType", "uid": "api::menu.menu" }]
        }
      ]
    },
    "singleTypes": {
      "groups": []
    }
  }
}
```

The following properties are available:

| Property | Description |
| -------- | ----------- |
| `version` | Version of the file format. The only supported value is `1`. |
| `id` | Identifier of the folder: any non-empty string, unique across both sections. The Content-type Builder generates identifiers prefixed with `grp_`, and hand-written identifiers such as `products` are valid. |
| `name` | Name of the folder, from 1 to 255 characters, without leading or trailing spaces. 2 folders that share the same parent must have different names, whatever their case. |
| `parent` | Identifier of the parent folder, or `null` for a folder at the root of its section. |
| `children` | Ordered list of the content-types and folders the folder contains. A content-type is referenced by its `uid`, a folder by its `id`. |

Folders can be nested up to 3 levels deep, and a content-type can only belong to one folder.

<details>
<summary>Editing the file by hand: what Strapi reads, and what it does with an invalid file</summary>

At build time, the file is compiled to `dist/src/content-structure/groups.json`, and this built version is the one Strapi reads when the server starts.

Edit the source file, never the one in `dist`, which is replaced by the next build. A file edited by hand is taken into account once the application has been rebuilt and restarted.

Entries that cannot be used are repaired or ignored at startup, and a message prefixed with `[content-structure]` is logged. For instance:

- a reference to a content-type that no longer exists is dropped from its folder,
- a folder whose parent is missing is moved back to the root of its section.

If the file itself cannot be read, the server starts without any folder.

Saving from the Content-type Builder is stricter than reading the file at startup: a structure that breaks one of the rules above is rejected instead of being repaired. Make sure a hand-written file follows these rules before building and deploying it.

</details>

:::note
Components are not part of the content structure file, and cannot be organized into folders.
:::

## Usage

<br/>

### Creating content-types

The Content-type Builder allows you to create new content-types: single and collection types, but also components.

#### Creating content-types with Strapi AI <NewBadge /> {#strapi-ai}  
<GrowthBadge />

[When enabled](/cms/configurations/admin-panel#strapi-ai), Strapi AI adds an assistant that helps you create or edit content types with natural language. The assistant is only available with Strapi AI Growth: [Strapi AI Enterprise](/cms/plugins/strapi-ai-enterprise) does not include it.

To use Strapi AI with the Content-Type Builder, click on the <Icon name="sparkle" color="#7B79FF"/> button in the bottom right corner of the admin panel, and describe what you need:

<ThemedImage
  alt="Strapi AI in Content-Type Builder"
  sources={{
    light: '/img/assets/content-manager/strapi-ai-ctb.gif',
    dark: '/img/assets/content-manager/strapi-ai-ctb.gif',
  }}
/>

You can also use the <Icon name="paperclip" classes="ph" /> button at the bottom of the chat window to import code from an existing Strapi or front-end application, import a Figma project, or attach an image to extract the content structure from a design.

:::tip
The more precise your prompts, the more accurate your created schemas are likely to be.

  For example, the following prompt example works well when creating relations: `Could you please generate a collection of dogs then also generate an owner collection and add relationship to dogs? An owner can have multiple dogs, but a dog can only have one owner.`
:::

:::note AI credits
<StrapiAiCredits />
:::

#### Creating content-types manually {#new-content-type}

<ThemedImage
  alt="Content-type creation"
  sources={{
    light: '/img/assets/content-type-builder/content-type-creation.png',
    dark: '/img/assets/content-type-builder/content-type-creation_DARK.png',
  }}
/>

1. Choose whether you want to create a collection type or a single type.
2. In the <Icon name="layout" /> Content-type Builder's category of the content-type you want to create, click on **Create new collection/single type**.
3. In the content-type creation window, write the name of the new content-type in the *Display name* textbox.
4. Check the *API ID* to make sure the automatically pre-filled values are correct. Collection type names are indeed automatically pluralized when displayed in the Content Manager. It is recommended to opt for singular names, but the *API ID* field allows you to fix any pluralization mistake.
5. (optional) In the *Select a folder or enter a value to create a new one* field, select the folder in which the content-type should be displayed, or type a name to create a new folder (see [Organizing content-types with folders](#organizing-content-types-with-folders)).
6. (optional) In the Advanced Settings tab, configure the available settings for the new content-type:
      | Setting name    | Instructions                                                                                                                                     |
      |-----------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
      | Draft & publish | Tick the checkbox to allow entries of the content-type to be managed as draft versions, before they are published (see [Draft & Publish](/cms/features/draft-and-publish)). |
      | Internationalization | Tick the checkbox to allow entries of the content-type to be translated into other locales. |
7. Click on the **Continue** button.
8. Add and configure chosen fields for your content-type (see [Configuring fields for content-types](#configuring-fields-content-type)).
9. Click on the **Save** button.

:::caution
New content-types are only considered created once they have been saved. Saving is only possible if at least one field has been added and properly configured. If these steps have not been done, a content-type cannot be created, listed in its category in the Content-type Builder, and cannot be used in the [Content Manager](/cms/features/content-manager).
:::

#### New component

<ThemedImage
  alt="Component creation"
  sources={{
    light: '/img/assets/content-type-builder/component-creation-1.png',
    dark: '/img/assets/content-type-builder/component-creation-1_DARK.png',
  }}
/>

1. In the Components category of the <Icon name="layout" /> Content-type Builder sub navigation, click on **Create new component**.
2. In the component creation window, configure the basic settings of the new component:
   - Write the name of the component in the *Display name* textbox.
   - Select an available category, or enter in the textbox a new category name to create one.
   - _(optional)_ Choose an icon representing the new component. You can use the search <Icon name="magnifying-glass" classes="ph-bold" /> to find an icon instead of scrolling through the list.
3. Click on the **Continue** button.
4. Add and configure chosen fields for your component (see [Configuring fields for content-types](#configuring-fields-content-type)).
5. Click on the **Save** button.

### Editing content-types

The Content-type Builder allows you to manage all existing content-types. For a chosen content-type or component to edit, the right side of the Content-type Builder interface displays all available editing and management options.

<ThemedImage
  alt="Content-type Builder's edition interface"
  sources={{
    light: '/img/assets/content-type-builder/new_CTB.png',
    dark: '/img/assets/content-type-builder/new_CTB_DARK.png',
  }}
/>

#### Settings

1. Click on the <Icon name="pencil-simple" /> **Edit** button of your content-type to access its settings.
2. Edit the available settings of your choice:

  <Tabs groupId="CTSettings">

  <TabItem value="CTBasicSettings" label="Basic settings">

  <ThemedImage
    alt="Content-type Builder's basic settings"
    sources={{
      light: '/img/assets/content-type-builder/basic-settings.png',
      dark: '/img/assets/content-type-builder/basic-settings_DARK.png',
    }}
  />

  * **Display name**: Name of the content-type or component as it will be displayed in the admin panel.
  * **API ID (singular)**: Name of the content-type or component as it will be used in the API. It is automatically generated from the display name, but can be edited.
  * **API ID (plural)**: Plural name of the content-type or component as it will be used in the API. It is automatically generated from the display name, but can be edited.
  * **Type**: Type of the content-type or component. It can be either a **Collection type** or a **Single type**.

  </TabItem>

  <TabItem value="CTAdvancedSettings" label="Advanced settings">

  <ThemedImage
    alt="Content-type Builder's advanced settings"
    sources={{
      light: '/img/assets/content-type-builder/advanced-settings.png',
      dark: '/img/assets/content-type-builder/advanced-settings_DARK.png',
    }}
  />

  * **Draft & Publish**: Enable the [Draft & Publish](/cms/features/draft-and-publish) feature for the content-type or component. It is disabled by default.
  * **Internationalization**: Enable the [Internationalization](/cms/features/internationalization) feature for the content-type or component. It is disabled by default.

  </TabItem>

  </Tabs>
3. Click the **Finish** button in the dialog.
4. Click the **Save** button in the Content-Type Builder navigation.

#### Fields

From the table that lists the fields of your content-type, you can:
- Click on the <Icon name="pencil-simple" /> button to access a field's basic and advanced settings to edit them
- Click on the **Add another field** buttons to create a new field for the selected content-type
- Click on the <Icon name="dots-six-vertical" classes="ph-bold"/> button and drag and drop any field to reorder the content-type's fields
- Click on the <Icon name="trash" /> button to delete a field

:::note
Since <VersionBadge version="5.57.0" noTooltip />, editing a field allows renaming it without losing its data: when you save your changes, Strapi asks you to confirm the rename and then preserves the field's existing data by renaming the underlying database column instead of recreating it. The same rename can be performed from the command line with [`strapi rename:field`](/cms/cli#strapi-renamefield).
:::

:::caution
Data cannot be preserved when a field is renamed and its type, relation, or component is changed at the same time: the field is recreated empty, as before.

Renaming a content-type or a component, that is, editing its API ID, is not covered yet: as before, this creates a new database table, and the data associated with the former table is not accessible from the admin panel of your application anymore.
:::

### Configuring content-types fields {#configuring-fields-content-type}

Content-types are composed of one or several fields. Each field is designed to contain specific kind of data, filled up in the Content Manager (see [Creating & Writing content](/cms/features/content-manager#creating--writing-content)).

In the <Icon name="layout" /> Content-type Builder, fields can be added at the creation of a new content-type or component, or afterward when a content-type or component is edited or updated.

:::note
Depending on what content-type or component is being created or edited, not all fields -including components and dynamic zones- are always available.
:::

:::info Private fields and search
When you mark a field as **Private field**, newly created private fields are automatically set to be non-searchable (searchable: false). This prevents private content from appearing in query results when using the `_q` search parameter. Existing private fields retain their current searchability settings unless you explicitly change them. If you need a private field to be searchable, you can enable it in the field's advanced settings.
:::

<ThemedImage
  alt="Fields selection"
  sources={{
    light: '/img/assets/content-type-builder/fields-selection.png',
    dark: '/img/assets/content-type-builder/fields-selection_DARK.png',
  }}
/>

#### <img width="28" src="/img/assets/icons/v5/ctb_text.svg" /> Text {#text}

The Text field displays a textbox that can contain small text. This field can be used for titles, descriptions, etc.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name | Instructions                                                                                            |
|--------------|---------------------------------------------------------------------------------------------------------|
| Name         | Write the name of the Text field.                                                                       |
| Type         | Choose between *Short text* (255 characters maximum) and *Long text*, to allow more or less space to fill up the Text field.     |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                  |
|----------------|-------------------------------------------------------------------------------|
| Default value  | Write the default value of the Text field.                                    |
| RegExp pattern | Write a regular expression to make sure the value of the Text field matches a specific format. |
| Private field  | Tick to make the field private and prevent it from being found via the API.   |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.    |
| Unique field   | Tick to prevent another field to be identical to this one.                    |
| Maximum length | Tick to define a maximum number of characters allowed.                        |
| Minimum length | Tick to define a minimum number of characters allowed.                        |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_richtextblocks.svg" /> Rich Text (Blocks) {#rich-text-blocks}

The Rich Text (Blocks) field displays an editor with live rendering and various options to manage rich text. This field can be used for long written content, even including images and code.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name | Instructions                                    |
|--------------|-------------------------------------------------|
| Name         | Write the name of the Rich Text (Blocks) field. |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

:::strapi React renderer
If using the Blocks editor, we recommend that you also use the <ExternalLink to="https://github.com/strapi/blocks-react-renderer" text="Strapi Blocks React Renderer"/> to easily render the content in a React frontend.
:::

#### <img width="28" src="/img/assets/icons/v5/ctb_number.svg" /> Number {#number}

The Number field displays a field for any kind of number: integer, decimal and float.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name  | Instructions                                                    |
|---------------|-----------------------------------------------------------------|
| Name          | Write the name of the Number field.                             |
| Number format | Choose between *integer*, *big integer*, *decimal* and *float*. |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Default value  | Write the default value of the Number field.                                |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Unique field   | Tick to prevent another field to be identical to this one.                  |
| Maximum value  | Tick to define a maximum value allowed.                      |
| Minimum value  | Tick to define a minimum value allowed.                      |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_date.svg" /> Date {#date}

The Date field can display a date (year, month, day), time (hour, minute, second) or datetime (year, month, day, hour, minute, and second) picker.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name  | Instructions                                                    |
|---------------|-----------------------------------------------------------------|
| Name          | Write the name of the Date field.                               |
| Type          | Choose between *date*, *datetime* and *time*                    |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Default value  | Write the default value of the Date field.                                  |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Unique field   | Tick to prevent another field to be identical to this one.                  |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>
 
#### <img width="28" src="/img/assets/icons/v5/ctb_media.svg" /> Media {#media}

The Media field allows you to choose one or more media files (e.g. image, video) from those uploaded in the Media Library of the application.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name  | Instructions                                                    |
|---------------|-----------------------------------------------------------------|
| Name          | Write the name of the Media field.                              |
| Type          | Choose between *Multiple media* to allow multiple media uploads, and *Single media* to only allow one media upload. |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Select allowed types of media  | Click on the drop-down list to untick media types not allowed for this field. |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Unique field   | Tick to prevent another field to be identical to this one.                  |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_relation.svg" /> Relation {#relation}

The Relation field allows you to establish a relation with another content-type, that must be a collection type.

There are 6 different types of relations:

- <img width="25" src="/img/assets/icons/v5/ctb_relation_oneway.svg" /> One way: Content-type A *has one* Content-type B
- <img width="25" src="/img/assets/icons/v5/ctb_relation_1to1.svg" /> One-to-one: Content-type A *has and belong to one* Content-type B
- <img width="25" src="/img/assets/icons/v5/ctb_relation_1tomany.svg" /> One-to-many: Content-type A *belongs to many* Content-type B
- <img width="25" src="/img/assets/icons/v5/ctb_relation_manyto1.svg" /> Many-to-one: Content-type B *has many* Content-type A
- <img width="25" src="/img/assets/icons/v5/ctb_relation_manytomany.svg" /> Many-to-many: Content-type A *has and belongs to many* Content-type B
- <img width="25" src="/img/assets/icons/v5/ctb_relation_manyway.svg" /> Many way: Content-type A *has many* Content-type B

:::info Multi relations and single relations
Relations where at least one side can reference several entries are called multi relations. In the Content-type Builder, this includes one-to-many, many-to-one, many-to-many, and many-way relations. These relations appear as multi-select fields in the Content Manager and return arrays from the REST, GraphQL, and Document Service APIs; while single relations (one-way and one-to-one relations) return a single linked entry (see [Managing relations with API requests](/cms/api/rest/relations) for more information).
:::

<Tabs>

<TabItem value="base" label="Basic settings">

Configuring the basic settings of the Relation field consists in choosing with which existing content-type the relation should be established and the kind of relation. The edition window of the Relation field displays 2 grey boxes, each representing one of the content-types in relation. Between the grey boxes are displayed all possible relation types.

1. Click on the 2nd grey box to define the content-type B. It must be an already created collection type.
2. Click on the icon representing the relation to establish between the content-types.
3. Choose the *Field name* of the content-type A, meaning the name that will be used for the field in the content-type A.
4. (optional if disabled by the relation type) Choose the *Field name* of the content-type B.

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Private field  | Tick to make the field private and prevent it from being found via the API. |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

:::tip Modeling nested page hierarchies
To model a navigable tree of pages:
1. Add a `Page` collection type with a "Slug" (UID) and (optionally) an "Order" (Integer) field to control sibling ordering.
2. Create a Relation field from `Page` to `Page` and choose *Many-to-one* so each page can set its "Parent page". Strapi automatically provides the inverse "Children pages" relation.
3. When reading data, populate `children` recursively to load the tree. Keep the recursion depth small to avoid large responses.

<details>
<summary>Example</summary>
```json title="Populate nested children for a page tree"
{
  populate: {
    children: {
      fields: ['title', 'slug'],
      populate: {
        children: {
          fields: ['title', 'slug'],
        },
      },
    },
  },
}
```
</details>

The same populate pattern works with GraphQL or the Document Service API (see [Understanding populate guide](/cms/api/rest/guides/understanding-populate#populate-several-levels-deep-for-specific-relations)).
:::

#### <img width="28" src="/img/assets/icons/v5/ctb_boolean.svg" /> Boolean {#boolean}

The Boolean field displays a toggle button to manage boolean values (e.g. Yes or No, 1 or 0, True or False).

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name  | Instructions                                                    |
|---------------|-----------------------------------------------------------------|
| Name          | Write the name of the Boolean field.                            |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Default value  | Choose the default value of the Boolean field: *true*, *null* or *false*.   |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Unique field   | Tick to prevent another field to be identical to this one.                  |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_json.svg" /> JSON {#json}

The JSON field allows you to configure data in a JSON format, to store JSON objects or arrays.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name  | Instructions                                                    |
|---------------|-----------------------------------------------------------------|
| Name          | Write the name of the JSON field.                               |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_email.svg" /> Email {#email}

The Email field displays an email address field with format validation to ensure the email address is valid.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name  | Instructions                                                    |
|---------------|-----------------------------------------------------------------|
| Name          | Write the name of the Email field.                              |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Default value  | Write the default value of the Email field.                                 |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Unique field   | Tick to prevent another field to be identical to this one.                  |
| Maximum length | Tick to define a maximum number of characters allowed.                      |
| Minimum length | Tick to define a minimum number of characters allowed.                      |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_password.svg" /> Password {#password}

The Password field displays a password field that is encrypted.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name  | Instructions                                                    |
|---------------|-----------------------------------------------------------------|
| Name          | Write the name of the Password field.                           |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Default value  | Write the default value of the Password field.                              |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Maximum length | Tick to define a maximum number of characters allowed.                      |
| Minimum length | Tick to define a minimum number of characters allowed.                      |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_enum.svg" /> Enumeration {#enum}

The Enumeration field allows you to configure a list of values displayed in a drop-down list.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name  | Instructions                                                    |
|---------------|-----------------------------------------------------------------|
| Name          | Write the name of the Enumeration field.                        |
| Values        | Write the values of the enumeration, one per line.              |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Default value  | Choose the default value of the Enumeration field.                          |
| Name override for GraphQL | Write a custom GraphQL schema type to override the default one for the field. |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

:::caution
Enumeration values should always have an alphabetical character preceding any number as it could otherwise cause the server to crash without notice when the GraphQL plugin is installed.
:::

#### <img width="28" src="/img/assets/icons/v5/ctb_uid.svg" /> UID {#uid}

The UID field displays a field that sets a unique identifier, optionally based on an existing other field from the same content-type.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name   | Instructions                                                    |
|----------------|-----------------------------------------------------------------|
| Name           | Write the name of the UID field. It must not contain special characters or spaces.                     |
| Attached field | Choose what existing field to attach to the UID field. Choose *None* to not attach any specific field. |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Default value  | Write the default value of the UID field.                                   |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Maximum length | Tick to define a maximum number of characters allowed.                      |
| Minimum length | Tick to define a minimum number of characters allowed.                      |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

:::tip
The UID field can be used to create a slug based on the Attached field.
:::

#### <img width="28" src="/img/assets/icons/v5/ctb_richtext.svg" /> Rich Text (Markdown) {#rich-text-markdown}

The Rich Text (Markdown) field displays an editor with basic formatting options to manage rich text written in Markdown. This field can be used for long written content.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name | Instructions                                      |
|--------------|---------------------------------------------------|
| Name         | Write the name of the Rich Text (Markdown) field. |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                |
|----------------|-----------------------------------------------------------------------------|
| Default value  | Write the default value of the Rich Text field.                             |
| Private field  | Tick to make the field private and prevent it from being found via the API. |
| Enable localization for this field | (if [Internationalization plugin](/cms/features/internationalization) is enabled for the content-type) Allow the field to have a different value per locale. |
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.  |
| Maximum length | Tick to define a maximum number of characters allowed.                      |
| Minimum length | Tick to define a minimum number of characters allowed.                      |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_component.svg" /> Components {#components}

Components are a combination of several fields. Components allow you to create reusable sets of fields, that can be quickly added to content-types, dynamic zones but also nested into other components.

When configuring a component through the Content-type Builder, it is possible to either:

- create a new component by clicking on *Create a new component* (see [Creating a new component](#new-component)),
- or use an existing one by clicking on *Use an existing component*.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name       | Instructions                                                    |
|--------------------|-----------------------------------------------------------------|
| Name               | Write the name of the component for the content-type.           |
| Select a component | When using an existing component only - Select from the drop-down list an existing component. |
| Type               | Choose between *Repeatable component* to be able to use several times the component for the content-type, or *Single component* to limit to only one time the use of the component. |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                            |
|----------------|-----------------------------------------------------------------------------------------|
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.              |
| Private field  | Tick to make the field private and prevent it from being found via the API.             |
| Minimum components | For repeatable components only - Tick to define a minimum number of components allowed. |
| Maximum components | For repeatable components only - Tick to define a maximum number of components allowed. |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the component to be translated per available locale. |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

#### <img width="28" src="/img/assets/icons/v5/ctb_dz.svg" /> Dynamic zones {#dynamiczones}

Dynamic zones are a combination of components that can be added to content-types. They allow a flexible content structure as once in the Content Manager, administrators have the choice of composing and rearranging the components of the dynamic zone how they want.

<Tabs>

<TabItem value="base" label="Basic settings">

| Setting name       | Instructions                                                    |
|--------------------|-----------------------------------------------------------------|
| Name               | Write the name of the dynamic zone for the content-type.        |

</TabItem>

<TabItem value="advanced" label="Advanced settings">

| Setting name   | Instructions                                                                            |
|----------------|-----------------------------------------------------------------------------------------|
| Required field | Tick to prevent creating or saving an entry if the field is not filled in.              |
| Maximum value  | Tick to define a maximum number of components allowed.                                  |
| Minimum value  | Tick to define a minimum number of components allowed.                                  |
| Enable localization for this field | (if [Internationalization](/cms/features/internationalization) is enabled for the content-type) Allow the dynamic zone to be translated per available locale. |

</TabItem>

<TabItem value="condition" label="Condition">

<ConditionalFields components={props.components} />

</TabItem>

</Tabs>

After configuring the settings of the dynamic zone, its components must be configured as well. It is possible to either choose an existing component or create a new one.

:::caution
When using dynamic zones, different components cannot have the same field name with different types (or with enumeration fields, different values).
:::

#### Custom fields

[Custom fields](/cms/features/custom-fields) are a way to extend Strapi’s capabilities by adding new types of fields to content-types or components. Once installed (see [Marketplace](/cms/plugins/installing-plugins-via-marketplace) documentation), custom fields are listed in the _Custom_ tab when selecting a field for a content-type.

Each custom field type can have basic and advanced settings. The <ExternalLink to="https://community.strapi.io/marketplace" text="Marketplace"/> lists available custom fields, and hosts dedicated documentation for each custom field, including specific settings.

### Deleting content-types

Content types and components can be deleted through the Content-type Builder. Deleting a content-type automatically deletes all entries from the Content Manager that were based on that content-type. The same goes for the deletion of a component, which is automatically deleted from every content-type or entry where it was used.

1. In the <Icon name="layout" /> Content-type Builder sub navigation, click on the name of the content-type or component to delete.
2. In the edition interface of the chosen content-type or component, click on the <Icon name="pencil-simple" /> **Edit** button on the right side of the content-type's or component's name.
3. In the edition window, click on the **Delete** button.
4. In the confirmation window, confirm the deletion.
5. Click on the **Save** button in the Content-type Builder sub navigation.

:::caution
Deleting a content-type only deletes what was created and available from the Content-type Builder, and by extent from the admin panel of your Strapi application. All the data that was created based on that content-type is however kept in the database. For more information, please refer to the related <ExternalLink to="https://github.com/strapi/strapi/issues/1114" text="GitHub issue"/>.
:::

<ThemedImage
  alt="Deletion of content type in Content-type Builder"
  sources={{
    light: '/img/assets/content-type-builder/new_CTB_deletion.png',
    dark: '/img/assets/content-type-builder/new_CTB_deletion_DARK.png',
  }}
/>

### Organizing content-types with folders <NewBadge /> {#organizing-content-types-with-folders}

Collection types and single types can be grouped into folders, and folders can be nested up to 3 levels deep. Folders are displayed in the <Icon name="layout" /> Content-type Builder sub navigation.

They are also displayed in the [Content Manager](/cms/features/content-manager), where they help content managers find content-types more quickly.

<ThemedImage
  alt="Folders in the Content-type Builder sub navigation"
  width="25%"
  sources={{
    light: '/img/assets/content-type-builder/content-type-folders.png',
    dark: '/img/assets/content-type-builder/content-type-folders_DARK.png',
  }}
/>

Folders are stored in the [content structure file](#code-based-configuration) of your project. As for any other change made in the Content-type Builder, folder changes are applied only after clicking **Save**.

#### Creating folders

1. In the <Icon name="layout" /> Content-type Builder sub navigation, open the creation menu of the *Collection types* or *Single types* category and click on **New folder**.
2. Write the name of the folder and press `Enter`.
3. Click on the **Save** button.

Folders are created at the root of their category, and can then be moved into another folder.

:::note
2 folders that share the same parent folder cannot have the same name.
:::

#### Moving content-types and folders {#moving-content-types-and-folders}

Content-types and folders are moved by drag and drop in the <Icon name="layout" /> Content-type Builder sub navigation.

Drag an item onto a folder to put it inside, drag it out of a folder to take it back to the root of its category, or drag it up and down to reorder it.

A content-type can only belong to one folder at a time, and the nesting of folders is limited to 3 levels.

Once the content-types and folders are organized as you want, click on the **Save** button.

#### Renaming folders

1. In the <Icon name="layout" /> Content-type Builder sub navigation, click on the <Icon name="dots-three" classes="ph-bold" /> button of the folder to rename.
2. Click on <Icon name="pencil-simple" /> **Rename**.
3. Write the new name of the folder and press `Enter`.
4. Click on the **Save** button.

#### Deleting folders

1. In the <Icon name="layout" /> Content-type Builder sub navigation, click on the <Icon name="dots-three" classes="ph-bold" /> button of the folder to delete.
2. Click on one of the following options:
   - <Icon name="trash" /> **Delete folder** to only delete the folder. The content-types and folders it contains are moved to the parent folder, or to the root of the category if the folder was not nested.
   - <Icon name="trash" /> **Delete folder and contents** to delete the folder along with the content-types and folders it contains. This option is only available if the folder is not empty.
3. In the confirmation window, which indicates how many content-types and folders are affected, click on **Yes, delete**.
4. Click on the **Save** button.

**Delete folder** is unavailable when moving the subfolders out of the folder would give 2 folders the same name in their destination, whatever their case.

The confirmation window then lists the conflicting names, and **Yes, delete** stays disabled until one of these folders is renamed.

:::caution
**Delete folder and contents** deletes the folder, its subfolders, and the content-types created for your application, with the same consequences as deleting these content-types one by one (see [Deleting content-types](#deleting-content-types)).

Content-types that the Content-type Builder does not manage, such as the ones coming from plugins, are kept and moved out of the folders, and the confirmation window indicates how many of them are preserved.

To keep all the content-types, use **Delete folder** instead.
:::

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), the *Basic settings* tab of a content-type has a **Content availability** setting:

- **Central**: the entries are managed in the Control center and are read-only in every space. This is the default.
- **Per space**, for collection types: each space creates and owns the entries of that space. In the **Available in** field, choose **All spaces**, which includes the spaces added later, or a list of spaces.
- **One space**, for single types: the entry belongs to a single space and is editable in that space and in the Control center. Choose the space in the **Space** field.

<ThemedImage
  alt="Content availability setting of a content-type"
  sources={{
    light: '/img/assets/spaces/ctb-content-availability.png',
    dark: '/img/assets/spaces/ctb-content-availability_DARK.png',
  }}
/>

The setting is saved in the `pluginOptions.spaces` object of the content-type schema, and like any schema change it is only editable in development. In a space, the Content-type Builder is read-only.

When you edit a saved content-type, the Content-type Builder shows what the change does at the next start:

- A central collection type that becomes per-space shows an **Assign existing documents to** field. The field sets the space that receives the existing entries at the next start, and is prefilled with the first space of the **Available in** field, or with the first space of the project when **All spaces** is chosen. The Content-type Builder saves the choice as `moveEntriesTo`.
- A single type moved to another space shows a warning: the entry moves to the new space at the next start.
- A central content-type that becomes per-space, or a single type moved to another space, shows a warning: links that the new space cannot reach are deleted at the next start.
- A per-space content-type that becomes central shows a warning: the entries of the content-type become central at the next start, and the change cannot be undone.

<ThemedImage
  alt="Assign existing documents to field of a central collection type that becomes per-space"
  sources={{
    light: '/img/assets/spaces/ctb-assign-existing-entries.png',
    dark: '/img/assets/spaces/ctb-assign-existing-entries_DARK.png',
  }}
/>

:::caution
Removing a space from a per-space collection type deletes the entries of that space at the next start of every environment. When you remove a space from the **Available in** field of a saved collection type, the Content-type Builder shows a warning and applies the change only after you click **Remove and delete**. **Cancel** keeps the space. See [Changing the mode of a content type](/cms/plugins/spaces/configuration#changing-the-mode-of-a-content-type) for what happens to existing entries.
:::

<ThemedImage
  alt="Confirmation shown when a space is removed from a per-space collection type"
  sources={{
    light: '/img/assets/spaces/ctb-remove-space-confirm.png',
    dark: '/img/assets/spaces/ctb-remove-space-confirm_DARK.png',
  }}
/>
