---
title: Internationalization
description: Learn how to use the Internationalization (i18n) feature that enables content managers to translate the content
toc_max_heading_level: 5
tags:
- admin panel
- internationalization
- i18n
- translation
- locale
- features
---

import StrapiAiCredits from '/docs/snippets/strapi-ai-credits.md'

# Internationalization (i18n)

<Tldr>
Internationalization manages content in multiple locales directly from the admin panel. This documentation explains how to add locales, translate entries, and control locale-specific permissions.
</Tldr>

The Internationalization feature allows you to manage content in different languages, called "locales".

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">Free feature</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">None</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Available but disabled by default</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

<!-- <Guideflow lightId="zkj5431ser" darkId="vkm9nn0t3p"/> -->

<InteractiveDemo id="internationalization" />

## Configuration

Before being usable in the Content Manager, the Internationalization feature must be configured from <Icon name="gear-six" /> *Settings*, and it should be enabled on your content types from the <Icon name="layout" /> _Content-type Builder_.

### Content-type Builder

**Path to configure the feature:** <Icon name="layout" /> _Content-type Builder_

For your content types to be translatable with Internationalization in the Content Manager, the feature must be enabled through the Content-type Builder. Internationalization can be configured for each content type and/or field.

1. Either edit the already created content type/field of your choice, or create a new content type/field.
2. Go to the **Advanced settings** tab.
3. Tick the option named "Internationalization" at content-type level, and "Enable localization for this field" at field level.

<ThemedImage
  alt="Content-type Builder's advanced settings"
  sources={{
    light: '/img/assets/content-type-builder/advanced-settings.png',
    dark: '/img/assets/content-type-builder/advanced-settings_DARK.png',
  }}
/>

### Settings

**Path to configure the feature:** <Icon name="gear-six" /> *Settings > Global Settings > Internationalization*

The *Internationalization* interface displays a table listing all locales available for the Strapi application. By default, only the English locale is configured and set as the default locale. 

For each locale, the table displays the default ISO code of the locale, its optional display name and indicates if the locale is set as the default one. From the table, administrators can also:

- Click on the edit button <Icon name="pencil-simple" /> to edit a locale
- Click on the delete button <Icon name="trash" /> to delete a locale

:::warning
Deleting a locale also deletes all the content saved in that locale, for every content-type. This cannot be undone: export your content or back up your database before deleting a locale.
:::

#### Adding a new locale

Administrators can add and manage as many locales as they want. There can however only be one locale set as the default one for the whole Strapi application.

:::note
It is not possible to create custom locales. Locales can only be created based on <ExternalLink to="https://github.com/strapi/strapi/blob/main/packages/plugins/i18n/server/src/constants/iso-locales.json" text="the 500+ pre-created list of locales"/> set by Strapi.
:::

1. Click on the **Add new locale** button.
2. In the locale addition window, choose your new locale among the *Locales* drop-down list. The latter lists alphabetically all locales, displayed as their ISO code, that can be added to your Strapi application.
3. (optional) In the *Locale display name* textbox, write a new display name for your new locale.
4. (optional) In the Advanced settings tab, tick the *Set as default locale* setting to make your new locale the default one for your Strapi application.
5. Click on the **Save** button to confirm the addition of your new locale.

<ThemedImage
  alt="Adding new locale with i18n"
  sources={{
    light: '/img/assets/settings/new-locale-i18n.png',
    dark: '/img/assets/settings/new-locale-i18n_DARK.png',
  }}
/>

#### Enabling AI-powered internationalization
<GrowthBadge /> <AddonBadge name="ai" />

AI-Powered Internationalization enables automatic translations for all the locales in a project when the content in the default locale is updated. This enables content editors to have their content translated into multiple languages within a few seconds.

AI-powered Internationalization is disabled by default. To enable it, go to <Icon name="gear-six" /> *Settings > Global Settings > Internationalization* and set <Icon name="sparkle" /> _AI Translations_ to _Enabled_.

<ThemedImage
  alt="Internationalization settings"
  sources={{
    light: '/img/assets/settings/i18n-with-ai.png',
    dark: '/img/assets/settings/i18n-with-ai_DARK.png',
  }}
/>

### Code-based configuration

A `STRAPI_PLUGIN_I18N_INIT_LOCALE_CODE` [environment variable](/cms/configurations/environment#strapi) can be configured to set the default locale for your environment. The value used for this variable should be an ISO country code from <ExternalLink to="https://github.com/strapi/strapi/blob/main/packages/plugins/i18n/server/src/constants/iso-locales.json" text="the 500+ pre-created list of locales"/>.

## Usage

**Path to use the feature:** <Icon name="feather" /> Content Manager, edit view of your content type

In the [Content Manager](/cms/features/content-manager), when the Internationalization feature is enabled for the content-type, a locale drop-down list is added to the top right of the edit view and allows you to switch locales.

:::info
The selected locale persists when navigating between content types. For instance, if you select the Spanish locale while editing a content-type, switching to another content type will keep the Spanish locale selected, even if that content type does not have Internationalization enabled. This makes it easier to work in a specific locale across your content.
:::

The Internationalization feature also allows dynamic zones and components to differ from one locale to another. Depending on the locale, dynamic zones can indeed have different structures depending on the locale, and repeatable components can have different entries and be organized differently as well.

:::caution
Content can only be managed one locale at the time. It is not possible to edit or publish content for several locales at the same time (e.g. Clicking on the **Publish** button will only publish the content for the locale you are currently working on).
:::

To translate content in another locale:

1. On the top right of the edit view, click on the locale drop-down list.
2. Choose the locale in which you want to translate your content.
3. Translate your content by filling up your content-type's fields. 

<ThemedImage
  alt="Managing locales with i18n"
  sources={{
    light: '/img/assets/content-manager/locale-i18n.png',
    dark: '/img/assets/content-manager/locale-i18n_DARK.png',
  }}
/>

:::tip
Click on the <Icon name="globe-hemisphere-west" /> *Fill in from another locale* button, in the top right corner, for all fields (including relations) to be filled up with the values of another chosen locale. It can be useful if you do not remember what was the exact content in another locale. This button is not visible if you've enabled [AI-powered internationalization](#ai-powered-internationalization) since translations are automatically handled by Strapi AI. The latest version of the source document is retrieved by this feature.

<VersionBadge version="5.42.1+" tooltip="Preserving relations is available since Strapi 5.42.1."/> For localizable relations, Strapi automatically fetch the corresponding entry in the target locale if it exists. If the target locale does not exist for that relation, it will not be filled in. For non-localizable relations, the exact same entry is used.
:::

### Editing shared fields
<VersionBadge version="5.62.0" />

Fields without [localization enabled](#content-type-builder) are shared fields: they have one value common to all locales.

When you edit a locale other than the default locale, and the entry already exists in the default locale, shared fields are locked:

- Shared fields are disabled. Shared components and dynamic zones are read-only, including all their nested fields.
- A <Icon name="lock" /> icon next to the field label indicates that the value is common to all locales and should be edited in the default locale.

Shared fields are not locked if the entry does not exist in the default locale, for instance when the entry was created directly in another locale.

To edit shared fields from a locale other than the default locale:

1. In the _Draft_ tab of the edit view, click on the <Icon name="lock" /> *Edit shared fields* button in the top right corner.
2. In the *Edit fields common to all locales?* dialog, click on the **Yes, edit shared fields** button.
3. Edit the shared fields.
4. Click on the **Save** button.

:::caution
Saving shared fields updates their value in the default locale and in all other locales of the entry.
:::

To lock shared fields again without saving them, click on the <Icon name="lock" /> *Keep shared fields locked* button. Unsaved changes to shared fields are discarded, while changes to localized fields are kept. Shared fields are also locked again when you switch to another locale or entry.

:::note
The *Edit shared fields* button is only displayed to users who have the permission to update content in the default locale.
:::

### AI-powered internationalization
<GrowthBadge /> <AddonBadge name="ai" />

[When enabled](#enabling-ai-powered-internationalization), AI-powered internationalization enables automatic translations for all the locales in a project when the source content is updated. This enables content editors to have their content translated into multiple languages within a few seconds. The idea behind the feature is to ensure users only manually fill in content in the default locale, and Strapi AI translates it for all other existing locales.

Once enabled, whenever you edit a content-type in the default locale and click **Save**, all other locales for the content-type should be translated automatically, which will be confirmed by an _All locales have been translated_ notification. With Strapi AI Growth, using this feature consumes AI credits.

On the <EnterpriseBadge /> plan, this feature requires [Strapi AI Enterprise](/cms/plugins/strapi-ai-enterprise), a paid add-on, and translations use your own AI provider.

<ThemedImage
  alt="Managing locales with AI-powered i18n"
  sources={{
    light: '/img/assets/content-manager/locale-i18n-with-ai.png',
    dark: '/img/assets/content-manager/locale-i18n-with-ai_DARK.png',
  }}
/>

:::caution
AI-powered internationalization only works one way, keeping the default locale content as the unique source of truth. Consequently, once the feature is enabled:
- Editing and saving content for any locale other than the default one will not trigger automatic translations.
- When editing the content for the default locale, the manual modifications made to other locales will be overwritten.
:::

:::note AI credits
<StrapiAiCredits />
:::

### Usage with APIs

Localized content can be requested, created, updated, and deleted for a given locale through the various front-end APIs accessible from [Strapi's Content API](/cms/api/content-api):

<CustomDocCardsWrapper>
<CustomDocCard icon="cube" title="REST API" description="Learn how to use the locale parameter with the REST API." link="/cms/api/rest/locale"/>
<CustomDocCard icon="cube" title="GraphQL API" description="Learn how to use the locale parameter with GraphQL API." link="/cms/api/graphql#locale"/>
</CustomDocCardsWrapper>

On the back-end server of Strapi, the Document Service API can also be used to interact with localized content:

<CustomDocCardsWrapper>
<CustomDocCard icon="cube" title="Document Service API" description="Learn how to use the locale parameter with the Document Service API." link="/cms/api/document-service/locale"/>
</CustomDocCardsWrapper>

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), locales are project-wide: every space has every locale of the project, and the locales are managed from the Control center. All the locales of an entry belong to the same space.

In a per-space content-type, a unique field is unique within each space and each locale.

To limit a team to some locales, use the locale permissions of its roles.
