---
title: Spaces and the Content API
displayed_sidebar: cmsSidebar
description: How REST and GraphQL requests read and write content when the Spaces plugin is installed, with Space tokens, Project-wide tokens, and the space parameter.
tags:
- plugins
- Enterprise feature
- Spaces
- REST API
- GraphQL API
- API tokens
---

# Spaces and the Content API
<EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> <BetaBadge />

<Tldr>
With the Spaces plugin, each REST or GraphQL request runs in one space or in every space. A Space token always runs in its space. A Project-wide token, a public request, or a logged-in end user reads every space, or one space with the `space` parameter.
</Tldr>

The [Spaces plugin](/cms/plugins/spaces) applies its rules to the [REST API](/cms/api/rest) and the [GraphQL API](/cms/api/graphql) in the same way. Each request resolves its space first, then reads and writes only what that space can reach.

## Resolving the space of a request

The space of a Content API request comes from, in this order:

1. The API token: a Space token always runs in its space.
2. The `space` query parameter, for requests made with a Project-wide token, with no token, or by a logged-in end user.
3. Otherwise, the request reads every space.

| Request | Reads |
|---|---|
| Space token of a given space | The entries of the space and the central entries |
| Project-wide token, public request, or end user, with `?space=space-slug` (e.g., `?space=france`) | The entries of the space and the central entries |
| Project-wide token, public request, or end user, with no `space` parameter | The entries of every space and the central entries |

A request never reads unassigned entries, that is the entries of a per-space type that have no space. Only the Control center of the admin panel lists them.

The `space` parameter is the same on REST and GraphQL and its value should match the space's `slug`:

<Tabs groupId="rest-graphql">
<TabItem value="rest" label="REST">

<!-- I know graphql is not the proper langage declaration for request examples on this page, but at least it gives proper syntax coloring; docusaurus does not seem to support http, it currently returns an error even if added to themeConfig.prism.additionalLanguages in docusaurus.config.js -->
```graphql
GET /api/articles?space=france
```

</TabItem>
<TabItem value="graphql" label="GraphQL">

```graphql
POST /graphql?space=france
```

</TabItem>
</Tabs>

A per-space type only exists in the spaces listed in its `availableIn`. In another space, a list of its entries is empty, and a request on one entry by its `documentId` answers 404.

:::note
Admin requests use other rules: the admin panel sends the space of each browser tab in a header. Admin tokens, and the [Strapi MCP server](/cms/features/strapi-mcp-server) that uses them, always run in the Control center and see every space.
:::

## Reading content

Without the `space` parameter, sorting and pagination run on the entries of every space as one list. Each entry keeps its locale: `space` and `locale` are independent parameters, and a request with no `locale` returns the default locale of the project.

```graphql
GET /api/articles?space=france&locale=fr
```

### Identifying the space of an entry

Each entry in a REST or GraphQL response has a read-only `strapiSpace` key: the slug of its space, or `null` for a central entry. Populated relations have it too.

```json
{
  "data": [
    {
      "documentId": "a1b2c3d4e5f6g7h8i9j0klm",
      "title": "Spring collection",
      "strapiSpace": "france"
    },
    {
      "documentId": "znrlzntu9ei5onjvwfaalu2v",
      "title": "Terms and conditions",
      "strapiSpace": null
    }
  ]
}
```

In GraphQL, query `strapiSpace` like any other field of the content type:

```graphql
{
  articles {
    title
    strapiSpace
  }
}
```

`strapiSpace` cannot be filtered, sorted, populated, or written: these answer 400. To read one space, use the `space` parameter.

### Populating relations

Relations follow the same rules as the entries. A populated relation only returns the entries that the request can read: an entry of another space is left out, and is never returned as an id.

## Writing content

A create runs in the space of the request, and every other write runs in the space of the entry. A write can only link the entries that the space can reach.

### Creating entries

- A Space token creates in its space. Creating an entry of a per-space type that is not available in that space answers 403.
- A Project-wide token, a public request, or an end user creates an entry of a per-space type only with the `space` parameter. Without it, the request answers 400.
- Central entries do not need the `space` parameter. A Space token cannot create central entries: the request answers 403.

```graphql
POST /api/articles?space=france
```

### Updating, publishing, and deleting entries

An update, a publish, or a delete needs no `space` parameter: it runs in the space of the entry.

A Space token cannot change a central entry; this will return a 403 error. An entry of another space answers 404, as if it did not exist, so that a token cannot tell whether an entry exists in another space.

On GraphQL, the same refusals come back in the `errors` list of a response with HTTP status 200, as other GraphQL errors do. An update of an entry that the request cannot read returns `null` instead of an error.

### Linking entries

An entry of a space can link to the entries of its own space and to central entries. A central entry can only link to central entries and central files. A write that sets another link answers 400.

## Securing public and authenticated requests {#public-and-authenticated-requests}

The Public and Authenticated roles of the [Users & Permissions feature](/cms/features/users-permissions) belong to the whole project. A public request, or a request from a logged-in end user, reads every space by default, like a Project-wide token.

:::caution
An end user who signs up on the website of one space gets the rights of the Authenticated role in every space. Do not give the Authenticated role access to content that must stay private to one website. Read that content on your server with a Space token instead.
:::

A Space token can read the roles, permissions, and end users of Users & Permissions, but cannot change any of these: a change could open every space. Send sign-up, login, and password reset requests with no token, or with a Project-wide token, and use a Project-wide token for the other writes. The same rule applies to review workflows and their stages.

## Handling errors

The location of the error code in the response depends on the API:

- In REST, the error code is in `error.details.code`.
- In GraphQL, the error code is in `errors[].extensions.code` when the token or the `space` parameter is refused, and in `errors[].extensions.error.details.code` when a write is refused.

Some links to entries that the space cannot reach are refused with a 400 error that has no Spaces code: Strapi answers as if the linked entry did not exist.

| Error code | Status | Request |
|---|---|---|
| `SPACES_UNKNOWN_SPACE` | 400 | `space` names an unknown slug, a reserved slug such as `control` or `*`, an empty value, or is sent more than once |
| `SPACES_SPACE_BEING_DELETED` | 400 | `space` names a space that is being deleted |
| `SPACES_TOKEN_OF_ANOTHER_SPACE` | 403 | A Space token sends `space` with another slug |
| `SPACES_TOKEN_SPACE_DELETED` | 401 | A Space token of a space that is being deleted |
| `SPACES_TOKEN_WITHOUT_SPACE` | 403 | A token with no Spaces kind |
| `SPACES_CONTENT_API_CREATE_NEEDS_SPACE` | 400 | A create of a per-space entry with no space |
| `SPACES_TYPE_NOT_IN_SPACE` | 403 | A create of a per-space type in a space it is not available in |
| `SPACES_RELATION_NOT_FOUND` | 400 | A write that links an entry the space cannot reach |
| `SPACES_RELEASE_ENTRY_OUTSIDE_SPACE` | 400 | In the admin panel only: a space adds to a release a central entry, an entry of another space, or an entry that does not exist |
| `SPACES_PROJECT_WIDE_WRITE_FROM_SPACE_TOKEN` | 403 | A Space token writes Users & Permissions roles, permissions, or end users, or review workflows and their stages |
