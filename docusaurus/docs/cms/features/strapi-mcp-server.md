---
title: MCP server
displayed_sidebar: cmsSidebar
description: Expose content management tools to AI clients through a built-in MCP server.
tags:
  - features
  - ai
  - MCP
  - audit logs
  - content history
  - content management
toc_max_heading_level: 4
---

# MCP server
<VersionBadge version="5.47.0"/>

<Tldr>

Strapi includes a built-in [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server. Once enabled, it lets AI clients create, read, update, delete, publish, and unpublish content directly through Strapi's Content Manager. All operations are gated by Admin token permissions.

</Tldr>

The MCP server exposes a set of content management tools to AI clients such as Claude Desktop, Claude Code, Codex, Cursor, or any MCP-compatible tool. An AI client connected to the MCP server can, for example, create a blog article, list recent entries, or publish a page. Which tools are available depends on the permissions granted to the Admin token used for authentication.

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">Free feature</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">Admin (token creator)</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Server configuration</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

## Configuration

Before first use, the Strapi MCP server must be:
- enabled through the server configuration file and authenticated with Admin tokens created in the admin panel
- connected to your AI client.

### Strapi code-based configuration

Enable the MCP server by adding the `mcp` object to the server configuration file:

<Tabs groupId="js-ts">
<TabItem value="javascript" label="JavaScript">

```js title="config/server.js"
module.exports = ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
  // highlight-start
  mcp: {
    enabled: true,
  },
  // highlight-end
});
```

</TabItem>
<TabItem value="typescript" label="TypeScript">

```ts title="config/server.ts"
import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS'),
  },
  // highlight-start
  mcp: {
    enabled: true,
  },
  // highlight-end
});
export default config;
```

</TabItem>
</Tabs>

Once the setting is in place, restart Strapi. The MCP endpoint becomes available at `/mcp` on your Strapi server (e.g., `http://localhost:1337/mcp`).

#### Advanced options

The following optional keys can be added to the `mcp` configuration object:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enabled` | Boolean | `false` | Enable or disable the MCP server. |
| `connectTimeoutMs` | Number | `5000` | Maximum time (in ms) for the internal MCP transport to connect before the request is aborted. |
| `requestTimeoutMs` | Number | `60000` | Maximum time (in ms) for a single MCP request to complete before it times out. |

```js title="config/server.js"
mcp: {
  enabled: true,
  connectTimeoutMs: 10000, // 10 seconds
  requestTimeoutMs: 120000, // 2 minutes
},
```


### Strapi admin panel configuration

The MCP server authenticates requests using Admin tokens. Each MCP session is scoped to the permissions of the token used to connect:

1. Create a new Admin token (see [Creating an Admin token](/cms/features/admin-tokens#creating-a-new-admin-token) on the Admin tokens feature page).
2. Copy the token value. You will need it when configuring the AI client.

The token's permissions determine which MCP tools are exposed to the AI client. For instance, if the token only grants `read` on an `Article` content-type, the AI client will only see listing and reading tools for articles.

### AI client configuration

Once you have enabled the MCP server through the server configuration file and created an Admin token in the admin panel, connect your AI client to the Strapi MCP server.

:::note
`http://localhost:1337/` is used in configuration examples on this page. If your Strapi server is hosted on another URL or port, please update the code accordingly.
:::

#### Connecting Claude Desktop

Open Claude Desktop's configuration file. The location varies depending on your system:

| OS | File location |
|----|---------------|
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |

:::tip
You can also open the configuration file for Claude Desktop from Claude's settings: go to Settings > Desktop app > Developer, then click on the **Edit config** button.
:::

Add the Strapi MCP server to Claude's configuration file, as in the following example, replacing `YOUR_ADMIN_TOKEN` with the Admin token value copied from the [Strapi admin panel configuration](#strapi-admin-panel-configuration):

```json title="claude_desktop_config.json"
{
  "mcpServers": {
    "strapi-mcp": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "http://localhost:1337/mcp",
        "--header",
        "Authorization: Bearer YOUR_ADMIN_TOKEN"
      ]
    }
  }
}
```

Restart Claude Desktop for the changes to take effect.

#### Connecting Claude Code

Run the following command, replacing `YOUR_ADMIN_TOKEN` with the Admin token value copied from the [Strapi admin panel configuration](#strapi-admin-panel-configuration):

```bash
claude mcp add strapi-mcp --transport http http://localhost:1337/mcp -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

#### Connecting Codex

Run the following command, replacing `YOUR_ADMIN_TOKEN` with the name of the environment variable holding the Admin token value copied from the [Strapi admin panel configuration](#strapi-admin-panel-configuration):

```bash
codex mcp add strapi-mcp --url http://localhost:1337/mcp --bearer-token-env-var YOUR_ADMIN_TOKEN
```

Then, set the environment variable before launching `codex` or add it to your shell.
Run `/mcp` to confirm `strapi-mcp` reports as connected.

#### Connecting Cursor

Add the server to your `.cursor/mcp.json` file:

```json title=".cursor/mcp.json"
{
  "mcpServers": {
    "strapi-mcp": {
      "type": "streamable-http",
      "url": "http://localhost:1337/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_ADMIN_TOKEN"
      }
    }
  }
}
```

#### Connecting Windsurf

Add the server to your `~/.codeium/windsurf/mcp_config.json` file:

```json title="~/.codeium/windsurf/mcp_config.json"
{
  "mcpServers": {
    "strapi-mcp": {
      "serverUrl": "http://localhost:1337/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_ADMIN_TOKEN"
      }
    }
  }
}
```

#### Connecting other MCP clients

Any client that supports the MCP Streamable HTTP transport can connect. The generic configuration is as follows:

| Setting | Value |
|---------|-------|
| Transport type | `streamable-http` |
| URL | `http://localhost:1337/mcp` (adjust host and port to your Strapi instance) |
| Authorization header | `Bearer YOUR_ADMIN_TOKEN` |

## Usage

The MCP server uses the Streamable HTTP transport protocol. Any MCP-compatible client can connect by pointing to the `/mcp` endpoint with a `Bearer` token in the `Authorization` header. Once connected, the AI client can interact with your Strapi content using natural language prompts.

### Available tools

The MCP server exposes 3 categories of tools: content management tools generated from your schema, Media Library tools, and built-in utility tools.

#### Content management tools

The tools generated differ depending on whether the content type is a collection type or a single type.

Each tool name combines an operation with a slug derived from the content type's UID, in lowercase:

- For content types created in your application (`api::` UIDs), the slug is the content type name. If the API name differs from the content type name, the slug is the API name and the content type name joined by an underscore.
- For content types provided by plugins (`plugin::` UIDs), the slug is `plugin-`, followed by the plugin name, an underscore, and the content type name.

The following table gives examples for collection types:

| Content type UID | Slug | Example tool names |
|------------------|------|--------------------|
| `api::article.article` | `article` | `list_article`, `create_article`, `discard_article_draft` |
| `api::writer.editor` | `writer_editor` | `list_writer_editor`, `create_writer_editor`, `discard_writer_editor_draft` |
| `plugin::users-permissions.user` | `plugin-users-permissions_user` | `list_plugin-users-permissions_user`, `create_plugin-users-permissions_user` |

In the following tables, `<slug>` stands for the slug of the content type.

**Collection types** generate up to 8 tools: 5 for CRUD operations and 3 for [Draft & Publish](/cms/features/draft-and-publish) actions:

| Tool | Action | Permission required | Description |
|------|--------|-------------------|-------------|
| `list_<slug>` | Read | `read` | List entries with pagination, sorting, and filtering |
| `get_<slug>` | Read | `read` | Get a single entry by document ID |
| `create_<slug>` | Create | `create` | Create a new entry (created as draft if Draft & Publish is enabled) |
| `update_<slug>` | Update | `update` | Update an existing entry by document ID |
| `delete_<slug>` | Delete | `delete` | Delete an entry by document ID |
| `publish_<slug>` | Publish | `publish` | Publish a draft entry |
| `unpublish_<slug>` | Unpublish | `publish` | Unpublish a published entry |
| `discard_<slug>_draft` | Discard draft | `update` | Discard draft changes and revert to the published version |

**Single types** generate up to 6 tools. Because a single type always represents exactly one document, there is no `list_<slug>` tool and create/update are merged into a single `write_<slug>` tool:

| Tool | Action | Permission required | Description |
|------|--------|-------------------|-------------|
| `get_<slug>` | Read | `read` | Get the single-type document |
| `write_<slug>` | Create or update | `create` and/or `update` | Create the document if none exists; update the existing draft otherwise |
| `delete_<slug>` | Delete | `delete` | Delete the single-type document |
| `publish_<slug>` | Publish | `publish` | Publish the document |
| `unpublish_<slug>` | Unpublish | `publish` | Unpublish the published document |
| `discard_<slug>_draft` | Discard draft | `update` | Discard draft changes and revert to the published version |

The `publish_<slug>`, `unpublish_<slug>`, and `discard_<slug>_draft` tools are only generated when [Draft & Publish](/cms/features/draft-and-publish) is enabled on the content type.

Some tools accept the following optional parameters in addition to `documentId`, `data`, and `locale`:

| Parameter | Tools | Description |
|-----------|-------|-------------|
| `status` | `list_<slug>`, `get_<slug>` | Document version to return, `draft` or `published`. Defaults to `draft` when Draft & Publish is enabled. |
| `discardDraft` | `unpublish_<slug>` | When `true`, also discards the draft while unpublishing. Requires the `update` permission in addition to `publish`. |

#### Media Library tools {#media-library-tools}

<VersionBadge version="5.54.0" />

Strapi registers 10 tools for the [Media Library](/cms/features/media-library): 3 for reading and 7 for writing. Unlike content management tools they are not generated from your schema, so the same set is always registered. Each tool is exposed only if the Admin token grants the permission listed below: a tool the token cannot use does not appear in `tools/list`, and calling it returns a permission error.

| Tool | Permission required | Description |
|------|--------------------|-------------|
| `media_list_assets` | `plugin::upload.read` | Lists assets, with pagination and optional filters |
| `media_get_asset` | `plugin::upload.read` | Returns a single asset by its numeric `id` |
| `media_list_folders` | `plugin::upload.read` | Returns the complete folder tree as a nested structure |
| `media_update_asset` | `plugin::upload.assets.update` | Updates `name`, `alternativeText` or `caption` |
| `media_move_assets` | `plugin::upload.assets.update` | Moves assets into another folder, in bulk |
| `media_delete_assets` | `plugin::upload.assets.update` | Permanently deletes assets, in bulk |
| `media_create_folder` | `plugin::upload.assets.create` | Creates a folder, optionally inside a parent folder |
| `media_rename_folder` | `plugin::upload.assets.update` | Renames a folder |
| `media_move_folder` | `plugin::upload.assets.update` | Moves a folder into another parent folder |
| `media_delete_folder` | `plugin::upload.assets.update` | Deletes folders and everything they contain |

Tool responses include a fixed allowlist of fields: `id`, `name`, `alternativeText`, `caption`, `url`, `mime`, `size`, `width`, `height`, `ext`, `folder`, and timestamps. Fields that could expose storage provider credentials or internal paths (`provider`, `provider_metadata`, `hash`, `formats`, `folderPath`) are never returned, even if the content type is extended later.

Assets and folders are identified by numeric ids rather than document IDs, and the two are independent sequences: the same number can name both an asset and a folder. Take asset ids from `media_list_assets` or `media_get_asset`, and folder ids from `media_list_folders`.

**Reading.** The `media_list_assets` tool accepts the following optional parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | Number | Page number, 1-indexed (default: 1). |
| `pageSize` | Number | Number of assets per page (default: 25, max: 100). |
| `folderId` | Number or null | Numeric folder ID to list assets from a specific folder, or `null` for root-level assets only. Omit to list all assets regardless of folder. |
| `mime` | String | MIME type filter. A value without a slash is matched as a prefix (`"image"` matches every `image/*` type), a full type is matched exactly and case-insensitively (`"image/png"`). |
| `name` | String | Partial asset name filter (case-insensitive substring match). |
| `sort` | String | Sort order (default: `createdAt:DESC`). Only 6 values are accepted: `createdAt:ASC`, `createdAt:DESC`, `name:ASC`, `name:DESC`, `updatedAt:ASC`, and `updatedAt:DESC`. The direction is uppercase and any other value is rejected. |

The `media_get_asset` tool requires 1 parameter: `id`, the numeric asset ID. Document ID strings are not accepted. The `media_list_folders` tool accepts no parameters and returns the full folder hierarchy.

**Writing.** `media_update_asset` writes metadata only. The file itself, its URL, its MIME type and its size belong to the [upload provider](/cms/configurations/media-library-providers) and cannot be changed over MCP. Use `media_move_assets` to change which folder an asset sits in, and `media_rename_folder` rather than `media_move_folder` to change a folder name.

`media_move_assets`, `media_delete_assets`, and `media_delete_folder` take an `ids` array of 1 to 100 numeric ids.

`media_move_assets` and `media_move_folder` both accept `null` as the destination, meaning the Media Library root. A folder cannot be moved into itself or into one of its own descendants. `media_create_folder` creates the folder at the Media Library root when its `parent` parameter is omitted or `null`.

:::warning Deletions are permanent
`media_delete_assets` and `media_delete_folder` remove files from the database and from the storage provider, together with every generated thumbnail and size variant. There is no trash and no undo, and deleting a folder cascades to every subfolder and file inside it. Neither tool can tell whether an asset is referenced by an entry, so a successful deletion is not evidence that nothing was using it.

Both accept a `dryRun` parameter, which reports what would be removed without removing anything. `dryRun` defaults to `true`: nothing is deleted unless the call passes `dryRun: false`. They differ on partial failure: `media_delete_assets` keeps the deletions that succeeded and reports the rest, while `media_delete_folder` rejects the whole call if any id does not resolve to a folder.
:::

#### Built-in utility tools

In addition to content management tools, Strapi registers the following built-in tools:

| Tool | Availability | Description |
|------|-------------|-------------|
| `log` | Development mode only | Logs a message to the Strapi server console at a specified level (`info`, `warn`, `error`, `http`, `log`). Useful for debugging MCP interactions. |

Built-in utility tools are only available in development mode (when `autoReload` is enabled) and do not require specific admin permissions.

### Content management through prompts

Once connected, you can interact with your Strapi content using natural language:

| Prompt | What happens |
|--------|-------------|
| "Create a new article titled 'Hello World' with body 'First post'." | Creates a draft article entry |
| "List the 5 most recent articles." | Returns paginated list, newest first |
| "Show me article with ID abc123." | Returns the full entry |
| "Update article abc123, change the title to 'Hello Strapi'." | Updates the title, other fields untouched |
| "Publish article abc123." | Changes the entry status to published |
| "Delete article abc123." | Removes the entry |
| "Create an article in French with the title 'Bonjour le monde'." | Creates a draft article with `locale` set to `fr` |


#### Internationalization (i18n)

When [Internationalization (i18n)](/cms/features/internationalization) is enabled on a content type, MCP tools accept an optional `locale` parameter (e.g., `"en"`, `"fr"`). If omitted, the default locale is used.

The AI client sees which locales are available in each tool's schema, so you can ask it to create or update content in a specific language. For example, asking "Create an article in French titled 'Bonjour'" passes `locale: "fr"` to the `create_article` tool. Which locales are available depends on the Admin token's permissions (see [Permission boundaries](#permission-boundaries)).

Strapi reads the list of locales once, when it starts, and lists them in the tool schemas as the accepted `locale` values. A locale added afterwards in the admin panel does not appear in the tool schemas until Strapi restarts.

:::tip
When working with localized content, explicitly mention the target language in your prompt so the AI client passes the correct `locale` value. For instance, prefer "Create an article **in French**" over "Create an article titled 'Bonjour'" to avoid ambiguity.
:::

#### Sorting

The `list_<slug>` tool accepts a `sort` parameter that supports 4 notations:

| Notation | Example |
|----------|---------|
| String | `"title:asc"` |
| Array of strings | `["title:asc", "createdAt:desc"]` |
| Object | `{ "title": "asc" }` |
| Array of objects | `[{ "title": "asc" }, { "createdAt": "desc" }]` |

Sort field names are constrained to the content type's scalar attributes (text, number, boolean, date and time, and enumeration types). Relation, component, dynamic zone, media, JSON, and blocks fields cannot be sorted on, nor can private fields or fields the Admin token cannot read.

#### Filtering

The `list_<slug>` tool accepts a `filters` parameter using Strapi's filter syntax:

- **Field operators**: `$eq`, `$ne`, `$in`, `$notIn`, `$lt`, `$lte`, `$gt`, `$gte`, `$between`, `$contains`, `$notContains`, `$startsWith`, `$endsWith`, `$null`, `$notNull`, and their case-insensitive variants (`$eqi`, `$nei`, `$containsi`, `$notContainsi`, `$startsWithi`, `$endsWithi`).
- **Logical operators**: `$and`, `$or` (accept arrays of filter objects), `$not` (wraps a single filter object).
- **Implicit equality**: Passing a value directly (e.g., `{ "title": "Hello" }`) is equivalent to `{ "title": { "$eq": "Hello" } }`.

Like sort fields, filter fields are constrained to scalar attributes only.

#### Pagination

The `list_<slug>` tool also accepts `page` (1-indexed, default: 1) and `pageSize` (default: 25, max: 100) parameters.

#### Relations

Relation fields support both a shorthand document ID string and a full relation object.

**To-one relations** (`oneToOne`, `manyToOne`) accept:
- A document ID string: `"z7v8zma53x01r6oceimv922b"`
- A relation object: `{ "documentId": "z7v8zma53x01r6oceimv922b", "locale": "en", "status": "draft" }` (`locale` and `status` are optional)
- `null` to clear the relation

**To-many relations** (`oneToMany`, `manyToMany`) accept a relation object with one or more of the following keys:

| Key | Description |
|-----|-------------|
| `connect` | Add relations. Accepts an array of document ID strings or `{ documentId, locale?, status?, position? }` objects. The optional `position` key supports `{ before?, after?, start?, end? }` ordering hints (default: `{ end: true }`). |
| `disconnect` | Remove relations. Accepts an array of document ID strings or `{ documentId, locale?, status? }` objects. |
| `set` | Replace all existing relations with the provided array. Pass `null` to clear all relations. Mutually exclusive with `connect`/`disconnect`. |

### Permission boundaries

The MCP server enforces the same permission model as the Strapi admin panel. Permissions are checked at multiple levels:

1. **Tool visibility**: When an AI client connects, Strapi checks the Admin token's permissions and only exposes tools the token has access to. If the token does not grant `delete` on `Article`, the AI client will not see the `delete_article` tool at all.

2. **Field filtering**: Even within an exposed tool, input and output schemas are narrowed to the fields the token can access. If the token grants `read` on `Article` but excludes the `body` field, the AI client will not see or receive `body` content. Field restrictions are applied independently per action. Write schemas (`create`, `update`) only include fields permitted for the corresponding action.

3. **Locale filtering**: When the [Internationalization (i18n)](/cms/features/internationalization) feature is enabled and locale-level permissions are configured, the `locale` parameter is narrowed per action. For example, a token might allow reading content in `en` and `fr` but only creating content in `en`. If the default locale is permitted for a given action, that locale is applied as the Zod schema default, so the AI client does not need to specify a locale explicitly.

4. **Runtime enforcement**: Beyond schema-level narrowing, each handler calls Strapi's permission checker at runtime to verify access on the specific document being read, written, or published. Condition-based permissions (e.g., "only update entries you own") are enforced at this level.

This means you can create tokens with fine-grained access:

- A "read-only" token that only exposes listing and reading tools
- A token scoped to specific content types (e.g., articles but not categories)
- A token restricted to specific fields or locales
- A token with condition-based permissions (e.g., only update entries you own)

:::tip
Create dedicated Admin tokens for each AI client or use case. Use the most restrictive permissions that still allow the AI to accomplish its task.
:::

### Audit logs

<EnterpriseBadge /> <VersionBadge version="5.52.0" />

Entry actions performed through the MCP server are recorded in the [Audit Logs](/cms/features/audit-logs). Each log payload carries an `origin` key set to `mcp`, which distinguishes actions triggered by an AI client from actions performed in the admin panel. Operations that only read content are not recorded.

### Content History

<GrowthBadge /> <EnterpriseBadge /> <VersionBadge version="5.65.0" />

Document writes performed through the MCP server are recorded in [Content History](/cms/features/content-history). Each version is attributed to the admin who owns the Admin token, not to the token itself. Operations that only read content are not recorded.

### Stateless architecture

The MCP server uses a stateless architecture. Each POST request to the `/mcp` endpoint creates a fresh, ephemeral MCP server instance scoped to the authenticated token's permissions. There is no session persistence between requests: every request is independently authenticated and authorized. Because there is no session state, the AI client does not need to manage session IDs, and permission changes (such as revoking a token or updating its permissions) take effect on the next request.

GET, DELETE, PUT, and PATCH HTTP methods on the `/mcp` endpoint return a `405 Method Not Allowed` JSON-RPC error, as the MCP server only accepts POST requests.

### Known limitations

The MCP server has the following limitations:

- **Dynamic zones**: Dynamic zone fields are passed as untyped arrays in tool schemas. The internal structure of each component within a dynamic zone is not described.
- **Nested population parameters**: The `list_<slug>` and `get_<slug>` tools do not support nested population parameters for relations.
- **Media upload**: Media fields accept existing media asset references but the MCP server cannot upload new files. Use Strapi's media library or upload API to add files first, then reference them in MCP tool calls.
- **Custom fields**: Custom fields registered via plugins are mapped to their underlying Strapi type. If the custom field registry is not populated when MCP tools are registered, the custom field falls back to an `unknown` type.
- **Circular component references**: Components that reference themselves (directly or indirectly) fall back to an open `record<string, unknown>` schema at the point of the cycle, rather than an infinite recursive structure.

### Compatibility and schema changes

<VersionBadge version="5.53.0+" noTooltip />

Starting with the version noted above, the built-in MCP server uses MCP TypeScript SDK v2. This brings two changes that affect clients and capability authors.

#### JSON Schema 2020-12

Tool `inputSchema` and `outputSchema` documents are now serialized as JSON Schema 2020-12 instead of the draft-07 dialect used in earlier versions. The key formatting differences are:

- Positional tuples use `prefixItems` instead of the draft-07 `items` array form.
- Recursive schemas (including the `list_*` filter parameters for content types) reference shared definitions via `$defs` instead of `definitions`.

A strict MCP client that validates advertised schemas against JSON Schema 2020-12 now retains every tool Strapi advertises. Before this change, those clients rejected the draft-07 schemas and silently dropped tools from the usable list, which appeared as a missing-permissions problem with no server-side error logged. This is the failure described in [strapi/strapi#27395](https://github.com/strapi/strapi/issues/27395). Clients that do not validate the schema dialect at all are not affected.

#### Handler context and capability result types

Capability handlers still receive `{ args, extra }`. The `extra` value is now a Strapi-owned, all-optional handler context. The field names you already use in capability handlers are unchanged: cancellation, request and session identity, token information, request metadata, and originating HTTP request details.

Tool, prompt, and resource results are Strapi-owned types exported from `@strapi/types` (`McpToolResult`, `McpPromptResult`, `McpResourceReadResult`, `McpResourceListingMetadata`, `McpContentBlock`). Existing constructions remain valid, including all five content variants, resource text and blob contents, and extension fields. `@strapi/types` no longer depends on the MCP SDK directly; core retains the SDK dependency for transport only.

Empty capability categories now enumerate as an empty list instead of returning an unknown-method error.

### Plugin API

Strapi plugins can register additional MCP tools through the `strapi.ai.mcp` service, so AI clients can trigger plugin-specific actions. Click on the card below to read more details:

<CustomDocCardsWrapper>
<CustomDocCard icon="puzzle-piece" title="Extending the MCP server" description="Register custom MCP tools from a Strapi plugin through the strapi.ai.mcp service." link="/cms/plugins-development/extend-mcp-server" />
</CustomDocCardsWrapper>

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), the MCP server works with admin tokens, so MCP requests always run in the Control center and can reach the content of every space.

The MCP server cannot create entries of per-space collection types yet. Only the entries of central content-types and of single types that belong to one space can be created through the MCP server.
