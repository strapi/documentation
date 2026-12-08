---
title: Using Populate with the Document Service API
description: Use Strapi's Document Service API to populate or select some fields.
displayed_sidebar: cmsSidebar
sidebar_label: Populate
tags:
- Components
- Content API
- Document Service API
- dynamic zones
- populate
- Populating with create()
- Populating with publish()
- Populating with update()
---

# Document Service API: Populating fields

<Tldr>

Use the `populate` parameter with the Document Service API to explicitly load relations, media fields, components, and dynamic zones at one or multiple levels deep, and within `create()`, `update()`, `publish()`, and `delete()` operations.

</Tldr>


By default the [Document Service API](/cms/api/document-service) does not populate any relations, media fields, components, or dynamic zones. This page describes how to use the `populate` parameter to populate specific fields.

:::tip
You can also use the `fields` parameter to return only specific fields with the query results (see the [`fields` parameter](/cms/api/document-service/fields) documentation).
:::

:::caution
If the Users & Permissions feature is enabled, the `find` permission must be enabled for the content-types that are being populated. If a role doesn't have access to a content-type it will not be populated.
:::

:::info
The `status`, `publicationFilter`, and `hasPublishedVersion` parameters are root-level only and apply to the entire query. They cannot be used inside nested `populate` objects and will return a validation error if attempted.
:::

<!-- TODO: add link to populate guides (even if REST API, the same logic still applies) -->

## Relations and media fields

Queries can accept a `populate` parameter to explicitly define which fields to populate, with the following syntax option examples. This includes all relation types: one-to-many, many-to-one, many-to-many, and polymorphic relations (morphToOne, morphToMany).

### Populate 1 level for all relations

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").findMany()'
  title="Populate 1 level for all relations"
  description="Populate one-level deep for all relations using the wildcard."
  id="populate-1-level-all">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::article.article").findMany({
  populate: "*",
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    "id": "cjld2cjxh0000qzrmn831i7rn",
    "title": "Test Article",
    "slug": "test-article",
    "body": "Test 1",
    // ...
    "headerImage": {
      "id": 1,
      "name": "17520.jpg",
      "alternativeText": "17520.jpg",
      "formats": {
        // ...
      }
      // ...
    },
    "author": {
      // ...
    },
    "categories": {
      // ...
    }
  }
  // ...
]
```

</ResponseTab>
</Responses>

</Endpoint>

### Populate 1 level for specific relations

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").findMany()'
  title="Populate 1 level for specific relations"
  description="Populate specific relations one-level deep using an array."
  id="populate-1-level-specific">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::article.article").findMany({
  populate: ["headerImage"],
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    "id": "cjld2cjxh0000qzrmn831i7rn",
    "title": "Test Article",
    "slug": "test-article",
    "body": "Test 1",
    // ...
    "headerImage": {
      "id": 2,
      "name": "17520.jpg"
      // ...
    }
  }
  // ...
]
```

</ResponseTab>
</Responses>

</Endpoint>

### Populate several levels deep for specific relations

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").findMany()'
  title="Populate several levels deep for specific relations"
  description="Populate specific relations several levels deep using nested populate."
  id="populate-several-levels-deep">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::article.article").findMany({
  populate: {
    categories: {
      populate: ["articles"],
    },
  },
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    "id": "cjld2cjxh0000qzrmn831i7rn",
    "title": "Test Article",
    "slug": "test-article",
    "body": "Test 1",
    // ...
    "categories": {
      "id": 1,
      "name": "Test Category",
      "slug": "test-category",
      "description": "Test 1"
      // ...
      "articles": [
        {
          "id": 1,
          "title": "Test Article",
          "slug": "test-article",
          "body": "Test 1",
          // ...
        }
        // ...
      ]
    }
  }
  // ...
]
```

</ResponseTab>
</Responses>

</Endpoint>

### Select the attributes of a media field

A media field points to files stored in the [Media Library](/cms/features/media-library). Each file is an entry of the `plugin::upload.file` content-type. Populating a media field without `fields` returns every attribute of the file, including `url`. To return only some attributes, pass the `fields` parameter in the populate object of the media field. The response always includes `id` and `documentId`.

The main attributes of a file are listed in the following table. You can pass any of them to `fields`. Required attributes have a value on every file:

| Attribute | Type | Required |
| --- | --- | --- |
| `name` | `string` | Yes |
| `alternativeText` | `text` | No |
| `caption` | `text` | No |
| `width` | `integer` | No |
| `height` | `integer` | No |
| `formats` | `json` | No |
| `hash` | `string` | Yes |
| `ext` | `string` | No |
| `mime` | `string` | Yes |
| `size` | `decimal` | Yes |
| `url` | `text` | Yes |
| `previewUrl` | `text` | No |
| `provider` | `string` | Yes |
| `provider_metadata` | `json` | No |
| `focalPoint` | `json` | No |

Files also have the `createdAt`, `updatedAt`, and `publishedAt` timestamps. `formats` holds the URLs and dimensions of the resized versions of an image (see [responsive images](/cms/features/media-library#responsive-images)), for example `thumbnail`, `small`, `medium`, and `large`.

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").findMany()'
  title="Select the attributes of a media field"
  description="Return only the URL, alternative text, and dimensions of the file in a media field."
  id="populate-media-fields">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::article.article").findMany({
  populate: {
    headerImage: {
      fields: ["url", "alternativeText", "width", "height"],
    },
  },
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    "id": 1,
    "documentId": "cjld2cjxh0000qzrmn831i7rn",
    "title": "Test Article",
    "slug": "test-article",
    "body": "Test 1",
    // ...
    "headerImage": {
      "id": 1,
      "documentId": "sj15t85iiib8cmb63lm8hnh8",
      "url": "/uploads/17520_73c601c014.jpg",
      "alternativeText": "17520.jpg",
      "width": 1200,
      "height": 707
    }
  }
  // ...
]
```

</ResponseTab>
</Responses>

</Endpoint>

:::tip Check the attributes in your project
Run the query without `fields` and log the result: the populated media field contains every attribute the file returns. In a TypeScript project, you can also read the [generated types](/cms/typescript/development#generate-typings-for-content-types-schemas). In `types/generated/contentTypes.d.ts`, the `'plugin::upload.file'` key maps to the `PluginUploadFile` interface. This interface declares each attribute with its type, for example `url: Schema.Attribute.Text & Schema.Attribute.Required`.
:::

A media field inside a dynamic zone component is not populated by `populate: '*'`. To populate it and select its attributes, see [Populate media fields in dynamic zones](#populate-media-fields-in-dynamic-zones).

### Sort populated relations

Use the `sort` parameter inside a `populate` object to order related entries by an attribute. For many-to-many and other join-table relations, an explicit `sort` takes precedence over the default connect order.

<!-- source: strapi/strapi#26361 packages/core/database/src/query/helpers/populate/apply.ts -->

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").findMany()'
  title="Sort populated relations"
  description="Order related entries by an attribute using the sort parameter inside a populate object."
  id="populate-sort-relations">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::article.article").findMany({
  populate: {
    categories: {
      sort: 'name:asc',
    },
  },
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    "id": "cjld2cjxh0000qzrmn831i7rn",
    "title": "Test Article",
    // ...
    "categories": [
      {
        "id": 1,
        "name": "Architecture"
        // ...
      },
      {
        "id": 3,
        "name": "Technology"
        // ...
      }
    ]
  }
  // ...
]
```

</ResponseTab>
</Responses>

</Endpoint>

:::note
Omit `sort` from a `populate` object to preserve the default connect order (the order in which entries were associated).
:::

## Components & Dynamic Zones

:::note
When populated, empty `morphMany` relations (including `type: 'media', multiple: true` fields such as a gallery) return `[]` instead of `null`, consistent with `oneToMany` and `manyToMany`. See the [morphMany serialization breaking change](/cms/migration/v4-to-v5/breaking-changes/morph-many-serialization) for migration guidance.
:::

Components are populated the same way as relations:

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").findMany()'
  title="Populate components"
  description="Populate components using the same syntax as relations."
  id="populate-components">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::article.article").findMany({
  populate: ["testComp"],
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    "id": "cjld2cjxh0000qzrmn831i7rn",
    "title": "Test Article",
    "slug": "test-article",
    "body": "Test 1",
    // ...
    "testComp": {
      "id": 1,
      "name": "Test Component"
      // ...
    }
  }
  // ...
]
```

</ResponseTab>
</Responses>

</Endpoint>

Dynamic zones are highly dynamic content structures by essence. Standard populate queries (like `populate: '*'` or `populate: ['testDZ']`) will only retrieve the default, non-relational scalar fields (e.g., strings, numbers) of components within a dynamic zone. They will **not** automatically fetch nested relations, media fields, or nested components.

To populate component-specific nested relations, media fields, or components within a dynamic zone, you must define per-component populate queries using the `on` property (fragment population syntax).

Each key passed to `on` is a component UID, written as `<category>.<component-name>`. Strapi builds it from the location of the component file: `src/components/test/test-compo.json` gets the `test.test-compo` UID. The same UID appears in 3 places:

| Where | What to look for | Example |
| --- | --- | --- |
| Component file | `src/components/<category>/<component-name>.json` | `src/components/test/test-compo.json` |
| Content-type schema | The `components` array of the dynamic zone attribute, in `src/api/<api-name>/content-types/<content-type-name>/schema.json` | `"components": ["test.test-compo"]` |
| API response | The `__component` property of each dynamic zone item | `"__component": "test.test-compo"` |

The content-type schema to open matches the UID passed to `strapi.documents()`. For `api::article.article`, the `testDZ` dynamic zone is defined in `src/api/article/content-types/article/schema.json`, which lists the components it accepts:

```json title="src/api/article/content-types/article/schema.json"
{
  "attributes": {
    "testDZ": {
      "type": "dynamiczone",
      "components": ["test.test-compo"]
    }
  }
}
```

Each entry in `components` matches a component file loaded from `src/components/<category>/<component-name>.json`. In this example, `test.test-compo` corresponds to `src/components/test/test-compo.json`.

For more details on component and dynamic zone schemas, see [Models](/cms/backend-customization/models#components-json).

:::tip Community plugin: shorter dynamic zone populate objects
The populate object can get long when a dynamic zone accepts many components.
<ExternalLink to="https://github.com/notum-cz/strapi-plugin-smart-populate" text="Smart Populate"/> is a community plugin that reads your component schemas when Strapi starts and builds that object for you, so a query can pass the `smart` token instead:

```js
await strapi.documents('api::article.article').findMany({
  populate: { testDZ: 'smart' },
});
```

Relations inside components are populated 1 level deep by default, and can be adjusted per component.
It is not a `populate=deep` plugin, a category the [REST API documentation advises against](/cms/api/rest/populate-select#population): the populate object comes from your schemas and relations are not expanded recursively.
This plugin is not maintained by Strapi.
:::

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").findMany()'
  title="Populate dynamic zones"
  description="Populate dynamic zones using per-component queries with the on property."
  id="populate-dynamic-zones">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::article.article").findMany({
  populate: {
    testDZ: {
      on: {
        "test.test-compo": {
          fields: ["testString"],
          populate: ["testNestedCompo"],
        },
      },
    },
  },
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    "id": "cjld2cjxh0000qzrmn831i7rn",
    "title": "Test Article",
    "slug": "test-article",
    "body": "Test 1",
    // ...
    "testDZ": [
      {
        "id": 3,
        "__component": "test.test-compo",
        "testString": "test1",
        "testNestedCompo": {
          "id": 3,
          "testNestedString": "testNested1"
        }
      }
    ]
  }
  // ...
]
```

</ResponseTab>
</Responses>

</Endpoint>

### Populate media fields in dynamic zones

To populate a media field inside a dynamic zone component, nest a `populate` object for the media field in the component query. To return only some attributes of the file, add `fields`. The available attributes are listed in [Select the attributes of a media field](#select-the-attributes-of-a-media-field).

Unlike the `testDZ` examples above, the following example uses the article content-type of the example data that the [`--example` option of `create-strapi-app`](/cms/installation/cli) adds to a new project. Its `blocks` dynamic zone accepts a `shared.media` component whose `file` attribute is a media field:

```json title="src/components/shared/media.json"
{
  "attributes": {
    "file": {
      "type": "media",
      "multiple": false,
      "allowedTypes": ["images", "files", "videos"]
    }
  }
}
```

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").findMany()'
  title="Populate media fields in dynamic zones"
  description="Return only the URL of the file in a media field of a dynamic zone component."
  id="populate-media-dynamic-zones">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::article.article").findMany({
  populate: {
    blocks: {
      on: {
        "shared.media": {
          populate: {
            file: {
              fields: ["url"],
            },
          },
        },
      },
    },
  },
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    "id": 1,
    "documentId": "udclte96wcbsrjomgu4yit8y",
    "title": "The internet's Own boy",
    // ...
    "blocks": [
      {
        "id": 1,
        "__component": "shared.media",
        "file": {
          "id": 4,
          "documentId": "d65p70jezdkd7w2g5dep84qy",
          "url": "/uploads/coffee_art_01da7394ff.jpeg"
        }
      }
    ]
  }
  // ...
]
```

</ResponseTab>
</Responses>

</Endpoint>

## Populating with `create()`

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").create()'
  title="Populate with create"
  description="Populate relations in the response when creating a document."
  id="populate-with-create">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
strapi.documents("api::article.article").create({
  data: {
    title: "Test Article",
    slug: "test-article",
    body: "Test 1",
    headerImage: 2,
  },
  populate: ["headerImage"],
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "id": "cjld2cjxh0000qzrmn831i7rn",
  "title": "Test Article",
  "slug": "test-article",
  "body": "Test 1",
  "headerImage": {
    "id": 2,
    "name": "17520.jpg"
    // ...
  }
}
```

</ResponseTab>
</Responses>

</Endpoint>

## Populating with `update()`

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").update()'
  title="Populate with update"
  description="Populate relations in the response when updating a document."
  id="populate-with-update">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
strapi.documents("api::article.article").update({
  documentId: "cjld2cjxh0000qzrmn831i7rn",
  data: {
    title: "Test Article Update",
  },
  populate: ["headerImage"],
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "id": "cjld2cjxh0000qzrmn831i7rn",
  "title": "Test Article Update",
  "slug": "test-article",
  "body": "Test 1",
  "headerImage": {
    "id": 2,
    "name": "17520.jpg"
    // ...
  }
}
```

</ResponseTab>
</Responses>

</Endpoint>

## Populating with `publish()`

Same behavior applies with `unpublish()` and `discardDraft()`.

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").publish()'
  title="Populate with publish"
  description="Populate relations in the response when publishing a document."
  id="populate-with-publish">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
strapi.documents("api::article.article").publish({
  documentId: "cjld2cjxh0000qzrmn831i7rn",
  populate: ["headerImage"],
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "id": "cjld2cjxh0000qzrmn831i7rn",
  "versions": [
    {
      "id": "cjld2cjxh0001qzrm1q1i7rn",
      "locale": "en",
      // ...
      "headerImage": {
        "id": 2,
        "name": "17520.jpg"
        // ...
      }
    }
  ]
}
```

</ResponseTab>
</Responses>

</Endpoint>

## Populating with `delete()`

To populate while deleting documents:

<Endpoint
  kind="js"
  path='strapi.documents("api::article.article").delete()'
  title="Populate with delete"
  description="Populate relations in the response when deleting a document."
  id="populate-with-delete">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
strapi.documents("api::article.article").delete({
  documentId: "cjld2cjxh0000qzrmn831i7rn",
  populate: ["headerImage"],
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "documentId": "cjld2cjxh0000qzrmn831i7rn",
  "entries": [
    {
      "id": "cjld2cjxh0000qzrmn831i7rn",
      "title": "Test Article",
      "slug": "test-article",
      "body": "Test 1",
      "headerImage": {
        "id": 2,
        "name": "17520.jpg"
        // ...
      }
      // ...
    }
  ]
}
```

</ResponseTab>
</Responses>

</Endpoint>
