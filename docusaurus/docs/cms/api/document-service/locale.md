---
title: Using the locale parameter with the Document Service API
description: Use Strapi's Document Service API to work with locale versions with your queries.
displayed_sidebar: cmsSidebar
sidebar_label: Locale
tags:
- API
- Content API
- create()
- count()
- deleting content
- Document Service API
- discardDraft()
- findOne()
- findMany()
- findFirst()
- locale
- publish()
- update()
- unpublishing content
---

# Document Service API: Using the `locale` parameter

<Tldr>

The `locale` parameter in the Document Service API lets you query, create, update, delete, publish, and unpublish documents for specific language versions using methods like `findOne()`, `findMany()`, `update()`, and `delete()`.

</Tldr>


By default the [Document Service API](/cms/api/document-service) returns the default locale version of documents (which is 'en', i.e. the English version, unless another default locale has been set for the application, see [Internationalization (i18n) feature](/cms/features/internationalization)). This page describes how to use the `locale` parameter to get or manipulate data only for specific locales.

## Get a locale version with `findOne()` {#find-one}

<Endpoint
  kind="js"
  path="strapi.documents().findOne()"
  title="Get a locale version with findOne()"
  description="Pass a locale to findOne() to get the version of the document for that locale.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').findOne({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
  locale: 'fr',
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  documentId: "a1b2c3d4e5f6g7h8i9j0klm",
  name: "Biscotte Restaurant",
  publishedAt: null, // draft version (default)
  locale: "fr", // as asked from the parameters
  // …
}
```

</ResponseTab>
</Responses>

</Endpoint>

If no `status` parameter is passed, the `draft` version is returned by default.

## Get a locale version with `findFirst()` {#find-first}

<Endpoint
  kind="js"
  path="strapi.documents().findFirst()"
  title="Get a locale version with findFirst()"
  description="Pass a locale to findFirst() to return documents matching that locale.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const document = await strapi.documents('api::article.article').findFirst({
  locale: 'fr',
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "documentId": "cjld2cjxh0000qzrmn831i7rn",
  "title": "Test Article"
  // …
}
```

</ResponseTab>
</Responses>

</Endpoint>

If no `status` parameter is passed, the `draft` version is returned by default.

## Get locale versions with `findMany()` {#find-many}

If no `status` parameter is passed, the `draft` versions are returned by default.

<Endpoint
  kind="js"
  path="strapi.documents().findMany()"
  title="Get locale versions with findMany()"
  description="Pass a locale to findMany() to return all documents that have this locale available.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
// Defaults to status: draft
await strapi.documents('api::restaurant.restaurant').findMany({ locale: 'fr' });
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
    name: 'Restaurant Biscotte',
    publishedAt: null,
    locale: 'fr',
    // …
  },
  // …
]
```

</ResponseTab>
</Responses>

</Endpoint>

<details>
<summary>Explanation:</summary>

Given the following 4 documents that have various locales:

- Document A:
  - en
  - `fr`
  - it
- Document B:
  - en
  - it
- Document C:
  - `fr`
- Document D:
  - `fr`
  - it

`findMany({ locale: 'fr' })` would only return the draft version of the documents that have a `'fr'` locale version, that is documents A, C, and D.

</details>

## `create()` a document for a locale {#create}

<Endpoint
  kind="js"
  path="strapi.documents().create()"
  title="Create a document for a locale"
  description="Pass a locale to create() to create the document for that specific locale.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').create({
  locale: 'es' // if not passed, the draft is created for the default locale
  data: { name: 'Restaurante B' }
})
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  documentId: "pw2s0nh5ub1zmnk0d80vgqrh",
  name: "Restaurante B",
  publishedAt: null,
  locale: "es"
  // …
}
```

</ResponseTab>
</Responses>

</Endpoint>

## `update()` a locale version {#update}

<Endpoint
  kind="js"
  path="strapi.documents().update()"
  title="Update a locale version"
  description="Pass a locale to update() to update only that specific locale version of a document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').update({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
  locale: 'es',
  data: { name: 'Nuevo nombre del restaurante' },
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  documentId: "a1b2c3d4e5f6g7h8i9j0klm",
  name: "Nuevo nombre del restaurante",
  locale: "es",
  publishedAt: null,
  // …
}
```

</ResponseTab>
</Responses>

</Endpoint>

## `delete()` locale versions {#delete}

Use the `locale` parameter with the [`delete()` method](/cms/api/document-service#delete) of the Document Service API to delete only some locales. This always deletes both the draft and published versions of the targeted locales. The `status` parameter cannot limit the deletion to drafts: on a content-type with Draft & Publish enabled, `status: 'draft'` throws a `ValidationError` and deletes nothing.

### Delete a locale version

<Endpoint
  id="delete-locale"
  kind="js"
  path="strapi.documents().delete()"
  title="Delete a locale version"
  description="Pass a locale to delete() to delete only that specific locale version of a document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').delete({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm', // documentId,
  locale: 'es',
});
```

</TabItem>
</Tabs>

</Endpoint>

### Delete all locale versions

<Endpoint
  id="delete-all-locales"
  kind="js"
  path="strapi.documents().delete()"
  title="Delete all locale versions"
  description="Use the * wildcard with the locale parameter to delete all locale versions of a document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').delete({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm', // documentId,
  locale: '*',
}); // for all existing locales
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "documentId": "a1b2c3d4e5f6g7h8i9j0klm",
  // All of the deleted locale versions are returned
  "versions": [
    {
      "title": "Test Article"
    }
  ]
}
```

</ResponseTab>
</Responses>

</Endpoint>

## `publish()` locale versions {#publish}

To publish only specific locale versions of a document with the [`publish()` method](/cms/api/document-service#publish) of the Document Service API, pass `locale` as a parameter:

### Publish a locale version

<Endpoint
  id="publish-locale"
  kind="js"
  path="strapi.documents().publish()"
  title="Publish a locale version"
  description="Pass a locale to publish() to publish only that specific locale version of a document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').publish({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
  locale: 'fr',
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  versions: [
    {
      documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
      name: 'Restaurant Biscotte',
      publishedAt: '2024-03-14T18:38:05.674Z',
      locale: 'fr',
      // …
    },
  ]
}
```

</ResponseTab>
</Responses>

</Endpoint>

### Publish all locale versions

<Endpoint
  id="publish-all-locales"
  kind="js"
  path="strapi.documents().publish()"
  title="Publish all locale versions"
  description="Use the * wildcard with the locale parameter to publish all locale versions of a document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi
  .documents('api::restaurant.restaurant')
  .publish({ documentId: 'a1b2c3d4e5f6g7h8i9j0klm', locale: '*' });
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "versions": [
    {
      "documentId": "a1b2c3d4e5f6g7h8i9j0klm",
      "publishedAt": "2024-03-14T18:45:21.857Z",
      "locale": "en"
      // …
    },
    {
      "documentId": "a1b2c3d4e5f6g7h8i9j0klm",
      "publishedAt": "2024-03-14T18:45:21.857Z",
      "locale": "es"
      // …
    },
    {
      "documentId": "a1b2c3d4e5f6g7h8i9j0klm",
      "publishedAt": "2024-03-14T18:45:21.857Z",
      "locale": "fr"
      // …
    }
  ]
}
```

</ResponseTab>
</Responses>

</Endpoint>

## `unpublish()` locale versions {#unpublish}

To publish only specific locale versions of a document with the [`unpublish()` method](/cms/api/document-service#unpublish) of the Document Service API, pass `locale` as a parameter:

### Unpublish a locale version

<Endpoint
  id="unpublish-locale"
  kind="js"
  path="strapi.documents().unpublish()"
  title="Unpublish a locale version"
  description="Pass a locale to unpublish() to unpublish only that specific locale version of a document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi
  .documents('api::restaurant.restaurant')
  .unpublish({ documentId: 'a1b2c3d4e5f6g7h8i9j0klm', locale: 'fr' });
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  versions: 1
}
```

</ResponseTab>
</Responses>

</Endpoint>

### Unpublish all locale versions

<Endpoint
  id="unpublish-all-locales"
  kind="js"
  path="strapi.documents().unpublish()"
  title="Unpublish all locale versions"
  description="Use the * wildcard with the locale parameter to unpublish all locale versions of a document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi
  .documents('api::restaurant.restaurant')
  .unpublish({ documentId: 'a1b2c3d4e5f6g7h8i9j0klm', locale: '*' });
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  versions: 3
}
```

</ResponseTab>
</Responses>

</Endpoint>

<Endpoint
  id="unpublish-with-fields"
  kind="js"
  path="strapi.documents().unpublish()"
  title="Unpublish with fields selection"
  description="Unpublish a document while selecting specific fields to return.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const document = await strapi.documents('api::article.article').unpublish({
  documentId: 'cjld2cjxh0000qzrmn831i7rn',
  fields: ['title'],
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "documentId": "cjld2cjxh0000qzrmn831i7rn",
  // All of the unpublished locale versions are returned
  "versions": [
    {
      "title": "Test Article"
    }
  ]
}
```

</ResponseTab>
</Responses>

</Endpoint>

## `discardDraft()` for locale versions {#discard-draft}

To discard draft data only for some locales versions of a document with the [`discardDraft()` method](/cms/api/document-service#discarddraft) of the Document Service API, pass `locale` as a parameter.

A locale without a published version keeps its draft. With `locale: '*'` or a list of locales, only the locales that have a published version are rebuilt and listed in `entries`. The draft-only locales keep their localized content, but still receive the non-localized fields of the rebuilt draft, as after any update to one locale.

If none of the requested locales has a published version, for example a single locale that was never published, `discardDraft()` throws a `ValidationError` and changes nothing. The error message ends with the requested locales that have a draft, which `details.locales` also lists:

```js
// The 'en' locale was published, the 'fr' locale is draft-only
const { entries } = await strapi.documents('api::restaurant.restaurant').discardDraft({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
  locale: '*',
});
// entries only lists the rebuilt 'en' locale, the 'fr' draft is not rebuilt

// Throws a ValidationError: "Cannot discard the draft: the document has no published version to restore in fr"
// error.details.locales is ['fr']
await strapi.documents('api::restaurant.restaurant').discardDraft({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
  locale: 'fr',
});
```

### Discard draft for a locale version

<Endpoint
  id="discard-draft-locale"
  kind="js"
  path="strapi.documents().discardDraft()"
  title="Discard draft for a locale version"
  description="Pass a locale to discardDraft() to discard draft data for that specific locale version.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi
  .documents('api::restaurant.restaurant')
  .discardDraft({ documentId: 'a1b2c3d4e5f6g7h8i9j0klm', locale: 'fr' });
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  versions: [
    {
      documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
      name: 'Restaurant Biscotte',
      publishedAt: null,
      locale: 'fr',
      // …
    },
  ]
}
```

</ResponseTab>
</Responses>

</Endpoint>

### Discard drafts for all locale versions

<Endpoint
  id="discard-draft-all-locales"
  kind="js"
  path="strapi.documents().discardDraft()"
  title="Discard drafts for all locale versions"
  description="Use the * wildcard with the locale parameter to discard drafts for all locale versions of a document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi
  .documents('api::restaurant.restaurant')
  .discardDraft({ documentId: 'a1b2c3d4e5f6g7h8i9j0klm', locale: '*' });
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  versions: [
    {
      documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
      name: 'Biscotte Restaurant',
      publishedAt: null,
      locale: 'en',
      // …
    },
    {
      documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
      name: 'Restaurant Biscotte',
      publishedAt: null,
      locale: 'fr',
      // …
    },
    {
      documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
      name: 'Biscotte Restaurante',
      publishedAt: null,
      locale: 'es',
      // …
    },
  ]
}
```

</ResponseTab>
</Responses>

</Endpoint>

## `count()` documents for a locale {#count}

To count documents for a specific locale, pass the `locale` along with other parameters to the [`count()` method](/cms/api/document-service#count) of the Document Service API.

If no `status` parameter is passed, draft documents are counted (which is the total of available documents for the locale since even published documents are counted as having a draft version):

```js
// Count number of published documents in French
strapi.documents('api::restaurant.restaurant').count({ locale: 'fr' });
```
