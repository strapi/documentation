---
title: Spaces configuration
displayed_sidebar: cmsSidebar
description: Reference for the space files, the spaces options of content types, and what each start of Strapi applies, from mode changes to space deletion.
tags:
- plugins
- Enterprise feature
- Spaces
- configuration
- pluginOptions
pagination_prev: cms/plugins/spaces
pagination_next: cms/plugins/spaces/custom-code
---

# Spaces configuration
<EnterpriseBadge tooltip="Spaces is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> <BetaBadge />

<Tldr>
Spaces are declared in code: one JSON file per space in `/src/spaces`, and a `pluginOptions.spaces` object in the schema of each content type. Strapi checks both at each start and applies the changes to the existing data before it serves requests.
</Tldr>

The [Spaces plugin](/cms/plugins/spaces) follows the same idea as content types: the code says which spaces exist and which content types they hold, and each start applies it the same way in every environment. This page lists the properties of each file, the checks Strapi runs, and what happens to existing content when the configuration changes.

:::caution
Every server of a project must use the same space files and the same schemas. During a rolling deploy or a rollback, a server that starts with an older configuration applies it: it can delete a space, or the entries of a space, that a newer server still uses.
:::

## Configuration files

The configuration of Spaces is split between 2 kinds of files: one file per space in `/src/spaces`, and the spaces options in the schema of each content type.

### Space files

Each space has one file in `/src/spaces`, named after its slug, as in the following example:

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

Each `/src/spaces/[space-name].json` configuration file can include the following properties:

| Property | Type | Description | Required |
|---|---|---|---|
| `slug` | String | Identity of the space, used in the admin panel URLs, in the `?space=` parameter, and in the schemas. Must equal the file name: `spain.json` holds `"slug": "spain"`. Cannot change. | Yes |
| `name` | String | Display name of the space, up to 255 characters. Can change at any time. | Yes |
| `description` | String | Description of the space. Can change at any time. | No |
| `initials` | String | 1 or 2 letters or digits shown in the space switcher. Built from the name by default. | No |
| `color` | String | Color of the space in the admin panel. One of `slate` (default), `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `violet`, `purple`, `fuchsia`, `pink`, `rose`. | No |
| `tintNavigation` | Boolean | Tints the main navigation with the color of the space. Default: `false`. | No |

<!-- TODO: document turning plugins off in a space once available. -->

A slug uses lowercase letters and digits, with single hyphens between groups, such as `emea` or `north-america`. The following slugs are reserved and cannot name a space: `control`, `*`, `all`, `none`, `new`, `admin`, `api`, `project-wide`, `control-center`, `central`, `unassigned`.

Strapi ignores unknown properties, dotfiles, and files that do not end in `.json`. A subfolder in `/src/spaces`, or an extension in another letter case such as `spain.JSON`, stops the start.

A wrong branding value (`initials`, `color`, `tintNavigation`) does not stop the start: Strapi logs a warning and uses the default value.

### Spaces options of content types

A content type sets its spaces options under `pluginOptions.spaces` in its `schema.json` file, as in the following example:

```json title="/src/api/article/content-types/article/schema.json"
{
  "pluginOptions": {
    "spaces": {
      "mode": "per-space",
      "availableIn": ["france", "spain"],
      "moveEntriesTo": "france"
    }
  }
}
```

The `spaces` object can accept the following properties:

| Property | Type | Description | Required |
|---|---|---|---|
| `mode` | String | `"per-space"` or `"central"`. A type with no `mode` is central. A single type that belongs to one space uses `"per-space"`. | No |
| `availableIn` | String or array of strings | The spaces that hold entries of the type: `"*"` for every space, including spaces added later, or a list of slugs. A per-space single type lists exactly one space. Ignored on a central type, with a warning. | For per-space types |
| `moveEntriesTo` | String | Per-space collection types only. The space that receives, at each start, the entries of the type that have no space. Must be listed in `availableIn`, or `availableIn` must be `"*"`. With another value, Strapi still starts, logs an error, and moves no entry. | No |

Only the content types of your application (`api::` content types) can be per-space. Plugin content types, such as the Users & Permissions User type, are always central.

A component has no spaces options: its data belongs to the entry that holds it.

#### Unique values in per-space content types

In a per-space content type, a unique field is unique within each space: for instance, the `france` and `spain` spaces can each hold an article with the slug `contact`. Strapi checks unique values when an entry is published, against the published entries of its space.

Spaces also adds the space as the first column of each unique index declared in the `indexes` of an `api::` content type. Rebuilding existing indexes needs `database.settings.forceMigration` on, for the first start after the install and for the first start without the plugin.

## Startup behavior

At each start, before serving requests, Strapi checks the configuration files, then applies the files to the existing data: entries are moved or deleted when a content type changes mode, and the spaces whose file is gone are deleted.

### Checking the configuration

At each start, before Strapi writes to the database, Strapi checks every space file and the spaces options of every content type. If a check fails, Strapi does not start, and the error lists every problem. The same checks run in development when the Content-type Builder saves a content type: a save that would stop the start is refused with a 400 error, and no schema file is written.

Strapi does not start when:

- a space file is not valid JSON, misses `slug` or `name`, or holds an invalid or reserved slug,
- the `slug` of a file does not match its file name,
- a content type lists in `availableIn` a slug with no space file, also on a central type,
- a per-space type has no `availableIn`, an empty list, or a value that is neither `"*"` nor a list of slugs,
- a per-space single type lists `"*"`, no space, or more than one space,
- `mode` has an unknown value, or a non-`api::` content type sets `"mode": "per-space"`,
- a type has no `mode` but some of its entries are in a space,
- the database has spaces but the project has no `/src/spaces` folder,
- a file of `/src/spaces` is missing from the build: build the project again,
- a content type has an attribute named `strapiSpace`, or an attribute stored in a `space_id` column, such as `spaceId`: rename the attribute.

A project with more space files than its license allows still starts, but creating is disabled in the whole project (see [License and number of spaces](/cms/plugins/spaces#license-and-number-of-spaces)).

An invalid space file also makes `strapi report` and `strapi ts:generate-types` exit with code 1.

:::tip
To delete every space, keep an empty `/src/spaces` folder. A missing folder stops the start, so that a lost folder never deletes every space.
:::

### Changing the mode of a content type

At each start, Strapi makes the existing entries of each content type fit its spaces options, before it serves requests. These changes write to the database directly: they send no webhooks, no document events, and no audit log entries.

#### From central to per-space

When a central collection type becomes per-space, choose the space that receives the existing entries:

- In development mode, the _Assign existing documents to_ field of the Content-type Builder lets you pick the space, and the Content-type Builder writes `moveEntriesTo` in the schema for you.
- In the code, set `moveEntriesTo` in the `spaces` options of the schema.

`moveEntriesTo` is part of the schema file, so the choice applies in every environment where you deploy the schema. Each start moves the entries with no space to the chosen space, in every locale and status, and logs the count:

```
[spaces] Put 12 documents of api::article.article with no space in france
```

When an entry gets a space, Strapi deletes the links of the entry to entries and files that the new space cannot reach, and keeps the links to the same space and to central content.

Without `moveEntriesTo`, the existing entries stay with no space. Entries with no space are *unassigned*: no space and no API token can read unassigned entries, and only the Control center lists unassigned entries. Each start logs a warning while unassigned entries remain.

An entry also stays unassigned when the target space already holds one of its unique values. The log names the entry, the field, the value, and the entry that holds the value. Change the value, and the next start moves the entry.

#### From per-space to central

A per-space collection type that becomes central removes the space of every entry, and each entry becomes visible read-only in every space. The change cannot be undone.

The log lists each unique value now held by more than one entry. Publishing these entries fails until you change the values. In development, the Content-type Builder refuses the change while 2 spaces hold the same unique value.

#### From central to one space

A central single type can be moved to one space:

- In development mode, choose _One space_ in the _Content availability_ setting of the Content-type Builder, then pick the space.
- In the code, set `mode` to `"per-space"` and list exactly one space in `availableIn`.

The next start moves the entry to that space, and deletes the links that the space cannot reach. Single types do not need `moveEntriesTo`. Changing the space listed in `availableIn` later moves the entry to the other space in the same way.

#### From one space to central

A single type that goes from one space back to central loses its space at the next start, and the entry becomes visible read-only in every space. The change cannot be undone.

#### Removing a space from a content type

Removing a space from the `availableIn` list of a per-space collection type deletes the entries of the type in that space, at the next start, in every environment:

```
[spaces] Deleted 12 documents of api::article.article in spain: spain is no longer in its availableIn
```

The entries are hidden as soon as the new schema starts, and the deletion runs in the background. In development, the Content-type Builder warns you about the deletion, and applies the removal when you click **Finish** and save.

### Deleting a space

To delete a space, remove its file from `/src/spaces`, or delete the space from *Settings > Spaces* in the admin panel while in development mode (see [deleting a space](/cms/plugins/spaces#deleting-a-space)). The next start takes the space out of the list of spaces and logs:

```
[spaces] Deleting space spain: its file is gone
```

Strapi then deletes the space in the background, while the application serves requests, in this order:

1. The Space tokens of the space. They are refused from the start that marks the space for deletion.
2. The releases of the space.
3. Its entries, in every locale and status. The usual events and webhooks of each entry fire.
4. Its media files and folders, including the stored files.
5. Its content history.
6. Its roles and users: users left with no role in any place are deleted, and roles left with no place are deleted. Super admins are never deleted.
7. The space itself.

If a server stops during the deletion, the next start continues the deletion.

Every content type must stop listing the slug of the space before the space file is removed. If a content type still lists the slug in its `availableIn`, Strapi does not start, and nothing is deleted:

- When you delete the space from *Settings > Spaces*, Strapi removes the slug from the schemas for you, and deletes the content types that were only available in that space.
- When you remove the space file by hand, first remove the slug from the `availableIn` and `moveEntriesTo` options of every content type.

The deletion only runs in a server that Strapi starts (`strapi start`, `strapi develop`, or `strapi console`), not in commands such as `strapi export`, `strapi import`, or `strapi transfer`.

:::caution
`strapi build` does not clean the `dist` folder, so a removed space file can stay in `dist/src/spaces`, and the space is not deleted. Strapi logs a warning at start: delete the `dist` folder, then build again.
:::

## Troubleshooting

The following situations come from a configuration change:

- **Entries are listed as unassigned in the Control center.** A type became per-space without `moveEntriesTo`, the entries came from an import, or Strapi started once without the plugin. Set `moveEntriesTo` in the schema of the type: the next start moves them. For entries that keep no space because of a unique value, change the value.
- **Strapi stops with `These content types have no mode, but some of their documents are in a space`.** A `mode` property was removed from a per-space type. Add `"mode": "per-space"` back, or set `"mode": "central"` to remove the spaces.
- **A deleted space is still there after a deploy.** Its file is still in `dist/src/spaces`. Delete the `dist` folder, then build again.
- **Strapi stops when the database has spaces but `/src/spaces` is missing.** Restore the folder. To delete every space, keep the folder empty.
