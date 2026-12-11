---
title: Sort and Pagination
description: Use Strapi's REST API to sort or paginate your data.
sidebar_label: Sort & Pagination
sidebarDepth: 3
displayed_sidebar: cmsSidebar
tags:
- API
- Content API
- interactive query builder
- pagination
- pagination by page
- pagination by offset
- REST API
- sort
- qs library
---

import QsIntroFull from '/docs/snippets/qs-intro-full.md'
import QsForQueryTitle from '/docs/snippets/qs-for-query-title.md'
import QsForQueryBody from '/docs/snippets/qs-for-query-body.md'

# REST API: Sort & Pagination

<Tldr>

Sort REST API results on one or multiple fields with `:asc` or `:desc` syntax, and paginate using either page-based or offset-based parameters.

</Tldr>


Entries that are returned by queries to the [REST API](/cms/api/rest) can be sorted and paginated.

:::tip

<QsIntroFull />

:::

## Sorting

Queries can accept a `sort` parameter that allows sorting on one or multiple fields with the following syntaxes:

- `GET /api/:pluralApiId?sort=value` to sort on 1 field
- `GET /api/:pluralApiId?sort[0]=value1&sort[1]=value2` to sort on multiple fields (e.g. on 2 fields)

The sorting order can be defined with:

- `:asc` for ascending order (default order, can be omitted)
- or `:desc` for descending order.


### Example: Sort using 2 fields

You can sort by multiple fields by passing fields in a `sort` array.

<Endpoint
  id="sort-using-2-fields"
  method="GET"
  path="/api/restaurants?sort[0]=Description&sort[1]=Name"
  title="Sort using 2 fields"
  description="Sort results by Description and Name fields.">

<Tabs>
<TabItem value="curl" label="cURL">

```bash
curl 'http://localhost:1337/api/restaurants?sort[0]=Description&sort[1]=Name' \
  -H 'Authorization: Bearer <token>'
```

</TabItem>
<TabItem value="js" label="JavaScript">

```js
const qs = require('qs');
const query = qs.stringify({
  sort: ['Description', 'Name'],
}, {
  encodeValuesOnly: true, // prettify URL
});

await request(`/api/restaurants?${query}`);
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "data": [
    {
      "id": 9,
      "documentId": "hgv1vny5cebq2l3czil1rpb3",
      "Name": "BMK Paris Bamako",
      "Description": [
        {
          "type": "paragraph",
          "children": [
            {
              "type": "text",
              "text": "A very short description goes here."
            }
          ]
        }
      ]
      // …
    },
    {
      "id": 8,
      "documentId": "flzc8qrarj19ee0luix8knxn",
      "Name": "Restaurant D",
      "Description": [
        {
          "type": "paragraph",
          "children": [
            {
              "type": "text",
              "text": "A very short description goes here."
            }
          ]
        }
      ]
      // …
    }
    // …
  ],
  "meta": {
    // …
  }
}
```

</ResponseTab>
</Responses>

</Endpoint>

### Example: Sort using 2 fields and set the order

Using the `sort` parameter and defining `:asc` or  `:desc` on sorted fields, you can get results sorted in a particular order.

<Endpoint
  id="sort-using-2-fields-and-set-the-order"
  method="GET"
  path="/api/restaurants?sort[0]=Description:asc&sort[1]=Name:desc"
  title="Sort using 2 fields and set the order"
  description="Sort results by Description ascending and Name descending.">

<Tabs>
<TabItem value="curl" label="cURL">

```bash
curl 'http://localhost:1337/api/restaurants?sort[0]=Description:asc&sort[1]=Name:desc' \
  -H 'Authorization: Bearer <token>'
```

</TabItem>
<TabItem value="js" label="JavaScript">

```js
const qs = require('qs');
const query = qs.stringify({
  sort: ['Description:asc', 'Name:desc'],
}, {
  encodeValuesOnly: true, // prettify URL
});

await request(`/api/restaurants?${query}`);
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "data": [
    {
      "id": 8,
      "documentId": "flzc8qrarj19ee0luix8knxn",
      "Name": "Restaurant D",
      "Description": [
        {
          "type": "paragraph",
          "children": [
            {
              "type": "text",
              "text": "A very short description goes here."
            }
          ]
        }
      ]
      // …
    },
    {
      "id": 9,
      "documentId": "hgv1vny5cebq2l3czil1rpb3",
      "Name": "BMK Paris Bamako",
      "Description": [
        {
          "type": "paragraph",
          "children": [
            {
              "type": "text",
              "text": "A very short description goes here."
            }
          ]
        }
      ]
      // …
    }
    // …
  ],
  "meta": {
    // …
  }
}
```

</ResponseTab>
</Responses>

</Endpoint>

## Pagination

Queries can accept `pagination` parameters. Results can be paginated:

- either by [page](#pagination-by-page) (i.e., specifying a page number and the number of entries per page)
- or by [offset](#pagination-by-offset) (i.e., specifying how many entries to skip and to return)

:::note
Pagination methods can not be mixed. Always use either `page` with `pageSize` **or** `start` with `limit`.
:::

:::note
Pagination parameters sent as query string values are automatically converted: `pagination[page]`, `pagination[pageSize]`, `pagination[start]`, and `pagination[limit]` accept integer strings (e.g. `?pagination[page]=2`), and `pagination[withCount]` accepts `true`, `t`, or `1` for `true`, and `false`, `f`, or `0` for `false`.

An empty value, such as `?pagination[page]=` or `?pagination[page]` with no value, is treated as if the parameter was not sent, and its default applies. For example, `?pagination[page]=2` alone returns page 2 using the default page size, and `?pagination[limit]=-1` returns every entry (or up to `api.rest.maxLimit` when it is set).

A value below its valid range is clamped to the closest valid value: `pagination[page]` and `pagination[pageSize]` below `1` become `1`, and `pagination[start]` below `0` becomes `0`.
:::

### Pagination by page

To paginate results by page, use the following parameters:

| Parameter               | Type    | Description                                                               | Default |
| ----------------------- | ------- | ------------------------------------------------------------------------- | ------- |
| `pagination[page]`      | Integer | Page number                                                               | 1       |
| `pagination[pageSize]`  | Integer | Page size, capped by `api.rest.maxLimit` when it is set                   | 25      |
| `pagination[withCount]` | Boolean | Adds the total numbers of entries and the number of pages to the response | True    |

<Endpoint
  method="GET"
  path="/api/articles?pagination[page]=1&pagination[pageSize]=10"
  title="Pagination by page"
  description="Return only 10 entries on page 1.">

<Tabs>
<TabItem value="curl" label="cURL">

```bash
curl 'http://localhost:1337/api/articles?pagination[page]=1&pagination[pageSize]=10' \
  -H 'Authorization: Bearer <token>'
```

</TabItem>
<TabItem value="js" label="JavaScript">

```js
const qs = require('qs');
const query = qs.stringify({
  pagination: {
    page: 1,
    pageSize: 10,
  },
}, {
  encodeValuesOnly: true, // prettify URL
});

await request(`/api/articles?${query}`);
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "data": [
    // ...
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 10,
      "pageCount": 5,
      "total": 48
    }
  }
}
```

</ResponseTab>
</Responses>

</Endpoint>

### Pagination by offset

To paginate results by offset, use the following parameters:

| Parameter               | Type    | Description                                                                                                                | Default |
| ----------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- | ------- |
| `pagination[start]`     | Integer | Start value (i.e. first entry to return)                                                                                   | 0       |
| `pagination[limit]`     | Integer | Number of entries to return, capped by `api.rest.maxLimit` when it is set. Use `-1` to return all entries, up to that cap. | 25      |
| `pagination[withCount]` | Boolean | Toggles displaying the total number of entries to the response                                                             | `true`  |

:::tip
The default and maximum values for `pagination[limit]` can be [configured in the `./config/api.js`](/cms/configurations/api) file with the `api.rest.defaultLimit` and `api.rest.maxLimit` keys.
:::

<Endpoint
  method="GET"
  path="/api/articles?pagination[start]=0&pagination[limit]=10"
  title="Pagination by offset"
  description="Return only the first 10 entries using offset.">

<Tabs>
<TabItem value="curl" label="cURL">

```bash
curl 'http://localhost:1337/api/articles?pagination[start]=0&pagination[limit]=10' \
  -H 'Authorization: Bearer <token>'
```

</TabItem>
<TabItem value="js" label="JavaScript">

```js
const qs = require('qs');
const query = qs.stringify({
  pagination: {
    start: 0,
    limit: 10,
  },
}, {
  encodeValuesOnly: true, // prettify URL
});

await request(`/api/articles?${query}`);
```

</TabItem>
</Tabs>

<Responses>
<ResponseTab status={200} statusText="OK">

```json
{
  "data": [
    // ...
  ],
  "meta": {
    "pagination": {
      "start": 0,
      "limit": 10,
      "total": 42
    }
  }
}
```

</ResponseTab>
</Responses>

</Endpoint>
