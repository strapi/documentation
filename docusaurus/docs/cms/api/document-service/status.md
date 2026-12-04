---
title: Using Draft & Publish with the Document Service API
description: Use Strapi's Document Service API to return either the draft or the published version of a document
displayed_sidebar: cmsSidebar
sidebar_label: Status
tags:
- API
- Content API
- count()
- Document Service API
- Draft & Publish
- findOne()
- findMany()
- findFirst()
- published version
- status

---

# Document Service API: Usage with Draft & Publish

<Tldr>

Use the `status` parameter with the Document Service API to retrieve published or draft versions of documents, count documents by status, directly publish documents during creation or updates, and discard a draft.

</Tldr>


By default the [Document Service API](/cms/api/document-service) returns the draft version of a document when the [Draft & Publish](/cms/features/draft-and-publish) feature is enabled. This page describes how to use the `status` parameter to:

- return the published version of a document,
- return the draft or published version of populated relations,
- count documents depending on their status,
- directly publish a document while creating it or updating it,
- and discard a draft, as long as the document has a published version.

:::note
Passing `{ status: 'draft' }` to a Document Service API query returns the same results as not passing any `status` parameter.
:::

:::note
The Document Service API defaults to `draft`, but the [REST API](/cms/api/rest/status) defaults to `published`. A `POST` or `PUT` request sent to the REST API without a `status` parameter therefore publishes immediately, which is the opposite of the behavior described on this page.
:::

To select documents by how their draft and published versions relate (never-published, modified, and others), see [Document Service API: `publicationFilter`](/cms/api/document-service/publication-filter).

## Get the published version with `findOne()` {#find-one}

<Endpoint
  kind="js"
  path="strapi.documents().findOne()"
  title="findOne() with status: 'published'"
  description="Return the published version of a specific document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').findOne({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
  status: 'published'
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
  publishedAt: "2024-03-14T15:40:45.330Z",
  locale: "en", // default locale
  // …
}
```

</ResponseTab>
</Responses>

</Endpoint>

## Get the published version with `findFirst()` {#find-first}

<Endpoint
  kind="js"
  path="strapi.documents().findFirst()"
  title="findFirst() with status: 'published'"
  description="Return the published version of the first matching document.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const document = await strapi.documents("api::restaurant.restaurant").findFirst({
  status: 'published',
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
  publishedAt: "2024-03-14T15:40:45.330Z",
  locale: "en", // default locale
  // …
}
```

</ResponseTab>
</Responses>

</Endpoint>

## Get the published version with `findMany()` {#find-many}

<Endpoint
  kind="js"
  path="strapi.documents().findMany()"
  title="findMany() with status: 'published'"
  description="Return the published versions of all matching documents.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::restaurant.restaurant").findMany({
  status: 'published'
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    documentId: "a1b2c3d4e5f6g7h8i9j0klm",
    name: "Biscotte Restaurant",
    publishedAt: "2024-03-14T15:40:45.330Z",
    locale: "en", // default locale
    // …
  }
  // …
]
```

</ResponseTab>
</Responses>

</Endpoint>

## Populate draft or published relations {#populate}

The `status` parameter also applies to [populated](/cms/api/document-service/populate) relations. Populated relations return the same version as the queried documents when their content-type has Draft & Publish enabled.

:::caution
`status` is only accepted at the root of the query. Adding it inside a `populate` object, such as `populate: { categories: { status: 'draft' } }`, throws a `ValidationError` with a message such as `Invalid key status at categories`.
:::

The [`publicationFilter`](/cms/api/document-service/publication-filter) parameter follows the same rules. It is only accepted at the root of the query, and Strapi filters populated relations with the same value.

The following example returns the published versions of restaurants and of their categories:

<Endpoint
  kind="js"
  path="strapi.documents().findMany()"
  title="findMany() with status: 'published' and populate"
  description="Return the published versions of all matching documents and of their populated relations.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
const documents = await strapi.documents("api::restaurant.restaurant").findMany({
  status: 'published',
  populate: ['categories'],
});
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
[
  {
    documentId: "a1b2c3d4e5f6g7h8i9j0klm",
    name: "Biscotte Restaurant",
    publishedAt: "2024-03-14T15:40:45.330Z",
    locale: "en", // default locale
    categories: [
      {
        documentId: "z0y2x4w6v8u1t3s5r7q9onm",
        name: "French cuisine",
        publishedAt: "2024-03-14T15:38:12.004Z",
        // …
      }
    ],
    // …
  }
  // …
]
```

</ResponseTab>
</Responses>

</Endpoint>

## `count()` only draft or published versions {#count}

To take into account only draft or published versions of documents while [counting documents](/cms/api/document-service#count) with the Document Service API, pass the corresponding `status` parameter:

```js
// Count draft documents (also actually includes published documents)
const draftsCount = await strapi.documents("api::restaurant.restaurant").count({
  status: 'draft'
});
```

```js
// Count only published documents
const publishedCount = await strapi.documents("api::restaurant.restaurant").count({
  status: 'published'
});
```

:::note
Since published documents necessarily also have a draft counterpart, a published document is still counted as having a draft version.

This means that counting with the `status: 'draft'` parameter still returns the total number of documents matching other parameters, even if some documents have already been published and are not displayed as "draft" or "modified" in the Content Manager anymore. To count only never-published drafts, [pass a `publicationFilter` value](/cms/api/document-service/publication-filter) such as `'never-published'` or `'never-published-document'`.
:::

## Create a draft and publish it {#create}

<Endpoint
  kind="js"
  path="strapi.documents().create()"
  title="create() with status: 'published'"
  description="Create a new document and immediately publish it.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').create({
  data: {
    name: "New Restaurant",
  },
  status: 'published',
})
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  documentId: "d41r46wac4xix5vpba7561at",
  name: "New Restaurant",
  publishedAt: "2024-03-14T17:29:03.399Z",
  locale: "en" // default locale
  // …
}
```

</ResponseTab>
</Responses>

</Endpoint>

## Update a draft and publish it {#update}

<Endpoint
  kind="js"
  path="strapi.documents().update()"
  title="update() with status: 'published'"
  description="Update an existing document and immediately publish it.">

<Tabs>
<TabItem value="javascript" label="JavaScript">

```js
await strapi.documents('api::restaurant.restaurant').update({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klm',
  data: {
    name: "Biscotte Restaurant (closed)",
  },
  status: 'published',
})
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  documentId: "a1b2c3d4e5f6g7h8i9j0klm",
  name: "Biscotte Restaurant (closed)",
  publishedAt: "2024-03-14T17:29:03.399Z",
  locale: "en" // default locale
  // …
}
```

</ResponseTab>
</Responses>

</Endpoint>

## Discard a draft that has no published version {#discard-draft}

<!-- source: packages/core/core/src/services/document-service/repository.ts#L824-L920 -->
[`discardDraft()`](/cms/api/document-service#discarddraft) rebuilds the draft version of a document from its published version. A document that has no published version has nothing to rebuild from, so `discardDraft()` refuses to discard it: it throws a `ValidationError` and leaves the draft as it is.

```js
// This document was created but never published
await strapi.documents('api::restaurant.restaurant').create({
  data: { name: 'New restaurant' },
});

// Throws a ValidationError: "Cannot discard the draft: the document has no published version to restore"
await strapi.documents('api::restaurant.restaurant').discardDraft({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klmn',
});
```

On a [localized](/cms/api/document-service/locale#discard-draft) content-type, passing `locale: '*'` or a list of locales rebuilds only the locales that have a published version. The draft-only locales are left as they are, and `entries` only lists the rebuilt locales:

```js
// The 'en' locale was published, the 'fr' locale is draft-only
const { entries } = await strapi.documents('api::restaurant.restaurant').discardDraft({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klmn',
  locale: '*',
});

// entries only contains the rebuilt 'en' version, the 'fr' draft is untouched
```

If none of the requested locales has a published version, `discardDraft()` throws a `ValidationError` that names the draft-only locales:

```js
// Both 'en' and 'fr' are draft-only
// Throws a ValidationError: "Cannot discard the draft: the document has no published version to restore in en, fr"
await strapi.documents('api::restaurant.restaurant').discardDraft({
  documentId: 'a1b2c3d4e5f6g7h8i9j0klmn',
  locale: '*',
});
```

:::note
A call that matches no document or no locale at all still returns an empty `entries` array and does not throw.
:::
