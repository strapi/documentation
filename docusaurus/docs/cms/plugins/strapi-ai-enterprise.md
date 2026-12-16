---
title: Strapi AI Enterprise plugin
displayed_sidebar: cmsSidebar
description: Run Strapi AI on your own model, with the AI provider, API key, and models of your choice.
tags:
- plugins
- Enterprise feature
- AI
- Strapi AI Enterprise
---

# Strapi AI Enterprise plugin
<EnterpriseBadge tooltip="This plugin is available with an Enterprise plan."/> <AddonBadge name="ai" tooltip="Strapi AI Enterprise is a paid add-on on the Enterprise plan."/> <VersionBadge version="5.59.0" />

<Tldr>
Strapi AI Enterprise runs Strapi AI on your own model, for AI Translations and AI-powered metadata generation. You set it up with the AI Enterprise plugin, and requests go to the AI provider of your choice instead of Strapi-managed infrastructure.
</Tldr>

With the AI Enterprise plugin, Strapi AI sends the requests of AI Translations and AI-powered metadata generation in the Media Library to the provider of your choice. You set the API key and pick the model for each feature. The [Content-Type Builder AI assistant](/cms/features/content-type-builder#strapi-ai) is not included: it is only available with Strapi AI Growth.

<IdentityCard isPlugin>
  <IdentityCardItem icon="credit-card" title="Plan">CMS Enterprise plan, with Strapi AI Enterprise as a paid add-on</IdentityCardItem>
  <IdentityCardItem icon="navigation-arrow" title="Location">Configured in `/config/plugins`. Used through the Strapi AI features of the admin panel.</IdentityCardItem>
  <IdentityCardItem icon="package" title="Package name">`@strapi-enterprise/plugin-byok`</IdentityCardItem>
  <IdentityCardItem icon="plus-square" title="Additional resources">[Installing Enterprise plugins](/cms/plugins/installing-enterprise-plugins)</IdentityCardItem>
</IdentityCard>

:::prerequisites
- A license for the CMS Enterprise plan that includes the Strapi AI Enterprise add-on.
- Strapi 5.59.0 or later.
- The Strapi AI Enterprise <ExternalLink to="https://strapi.io/contact-sales" text="paid add-on"/>.
- An API key for a provider with an OpenAI-compatible API.
- For AI Translations, the [Internationalization](/cms/features/internationalization) feature.
:::

## Installation

The plugin installs from the Strapi package registry. The `strapi enterprise install` command does the setup for you, or you can do it manually.

### With the command

From the root folder of your Strapi application, run:

<Tabs groupId="yarn-npm">
<TabItem value="yarn" label="Yarn">

```bash
yarn strapi enterprise install plugin-byok
```

</TabItem>
<TabItem value="npm" label="NPM">

```bash
npm run strapi enterprise install plugin-byok
```

</TabItem>
<TabItem value="pnpm" label="pnpm">

```bash
pnpm strapi enterprise install plugin-byok
```

</TabItem>
</Tabs>

The command finds your license, sets up access to the registry, and installs a version that supports the Strapi version of your application. See [Installing Enterprise plugins](/cms/plugins/installing-enterprise-plugins) for details.

### Manually

1. Set up access to the registry, as described in [Setting up access manually](/cms/plugins/installing-enterprise-plugins#setting-up-access-manually).
2. From the root folder of your Strapi application, install the package, saving the exact version:

  <Tabs groupId="yarn-npm">
  <TabItem value="yarn" label="Yarn">

  ```bash
  yarn add --exact @strapi-enterprise/plugin-byok
  ```

  </TabItem>
  <TabItem value="npm" label="NPM">

  ```bash
  npm install --save-exact @strapi-enterprise/plugin-byok
  ```

  </TabItem>
  <TabItem value="pnpm" label="pnpm">

  ```bash
  pnpm add --save-exact @strapi-enterprise/plugin-byok
  ```

  </TabItem>
  </Tabs>

:::caution
Once installed, the plugin is enabled, and Strapi does not start until the plugin is configured. See [Configuration](#configuration).
:::

## Configuration

The plugin is configured in the plugins configuration file, with environment variables for the provider connection and the models.

1. Add the plugin to the plugins configuration file:

  <Tabs groupId="js-ts">
  <TabItem value="js" label="JavaScript">

  ```js title="/config/plugins.js"
  module.exports = ({ env }) => ({
    // …
    byok: {
      enabled: env.bool('STRAPI_BYOK_ENABLED', false),
      config: {
        connection: {
          baseURL: env('STRAPI_BYOK_PROVIDER_BASE_URL'),
          apiKey: env('STRAPI_BYOK_PROVIDER_API_KEY'),
        },
        models: {
          translations: env('STRAPI_BYOK_TRANSLATIONS_MODEL'),
          mediaMetadata: env('STRAPI_BYOK_MEDIA_METADATA_MODEL'),
        },
      },
    },
  });
  ```

  </TabItem>
  <TabItem value="ts" label="TypeScript">

  ```ts title="/config/plugins.ts"
  export default ({ env }) => ({
    // …
    byok: {
      enabled: env.bool('STRAPI_BYOK_ENABLED', false),
      config: {
        connection: {
          baseURL: env('STRAPI_BYOK_PROVIDER_BASE_URL'),
          apiKey: env('STRAPI_BYOK_PROVIDER_API_KEY'),
        },
        models: {
          translations: env('STRAPI_BYOK_TRANSLATIONS_MODEL'),
          mediaMetadata: env('STRAPI_BYOK_MEDIA_METADATA_MODEL'),
        },
      },
    },
  });
  ```

  </TabItem>
  </Tabs>

2. Set the environment variables in the `.env` file. See [Configuration options](#configuration-options) for the expected value of each one:

  ```bash title="/.env"
  STRAPI_BYOK_ENABLED=true
  STRAPI_BYOK_PROVIDER_BASE_URL=
  STRAPI_BYOK_PROVIDER_API_KEY=
  STRAPI_BYOK_TRANSLATIONS_MODEL=
  STRAPI_BYOK_MEDIA_METADATA_MODEL=
  ```

3. Restart Strapi.

### Configuration options

If a required option is missing while the plugin is enabled, Strapi does not start and logs the first missing option.

| Option | Type | Required | Description |
|---|---|---|---|
| `enabled` | Boolean | No | Turns the plugin on or off without uninstalling it. With the configuration above, the plugin stays off unless `STRAPI_BYOK_ENABLED` is `true`. |
| `connection.baseURL` | String | Yes | Root URL of your provider's OpenAI-compatible API, with its version prefix. For instance, `https://api.openai.com/v1` for OpenAI, or `https://api.anthropic.com/v1` for Anthropic. |
| `connection.apiKey` | String | Yes | API key for your provider. Keep it in the server environment only. |
| `models.translations` | String | Yes | Model used for AI Translations, for instance `gpt-4o` (OpenAI) or `claude-haiku-4-5` (Anthropic). |
| `models.mediaMetadata` | String | Yes | Model used to generate alternative text and captions in the Media Library. The model must accept image input, for instance `gpt-4o` (OpenAI) or `claude-sonnet-5-5` (Anthropic). |

:::tip
Use `STRAPI_BYOK_ENABLED` to keep the plugin off in an environment without an API key, such as a staging environment.
:::

### Tested providers and models

The plugin works with providers that offer an OpenAI-compatible API. Strapi tested the following models. For the `connection.baseURL` value, see the documentation of your provider: [Anthropic](https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk), [OpenAI](https://developers.openai.com/api/reference/overview), [Google Gemini](https://ai.google.dev/gemini-api/docs/openai), [OpenRouter](https://openrouter.ai/docs/quickstart), or [LiteLLM](https://docs.litellm.ai/docs/proxy/user_keys).

| Provider and model family | AI Translations (`models.translations`) | AI-powered metadata generation (`models.mediaMetadata`) |
|---|---|---|
| Anthropic Claude Haiku | `>=claude-haiku-4-5` | `>=claude-haiku-4-5` |
| Anthropic Claude Sonnet | `>=claude-sonnet-4-5` | `>=claude-sonnet-4-5` |
| Anthropic Claude Opus | `>=claude-opus-4-5` | `>=claude-opus-4-8` |
| Anthropic Claude Fable | `>=claude-fable-5` | `>=claude-fable-5` |
| OpenAI GPT | `>=gpt-4` | `>=gpt-4o` |
| OpenAI GPT mini | `>=gpt-5.4-mini` | `>=gpt-4o-mini` |
| OpenAI o-series | `>=o3` | `>=o3` |
| Google Gemini | `>=gemini-3` | `>=gemini-3` |
| OpenRouter | Same as above, with OpenRouter IDs (e.g., `anthropic/claude-haiku-4.5`) | Same as above, with OpenRouter IDs |
| LiteLLM | Same as above, with your LiteLLM model names | Same as above, with your LiteLLM model names |

:::note
Strapi only tested the models above, but in theory any other OpenAI-compatible API should work. For AI-powered metadata generation, ensure that you use a model that accepts image input.

AI models don't always reply the same way to the same request, so even a tested model can fail now and then. If that happens, retry the request.
:::

## Usage

Once the plugin is configured, each AI feature works as described in its own documentation, including how to turn it on. Its requests go to your provider:

- [AI Translations](/cms/features/internationalization#enabling-ai-powered-internationalization) (AI-powered internationalization)
- [AI-powered metadata generation](/cms/features/media-library#ai-powered-metadata-generation), including [generating metadata in bulk](/cms/features/media-library#bulk-metadata)

To turn off all Strapi AI features, including the ones the plugin powers, set [`ai.enabled`](/cms/configurations/admin-panel#strapi-ai) to `false`.

### Checking that the plugin is active

When Strapi starts, the server logs list the features that use your provider, for instance:

```
BYOK is ready for AI Translation, AI Media Library. Requests go to your configured provider.
```

## Troubleshooting

| Symptom | What to do |
|---|---|
| Strapi does not start and logs an option that `is required` | Set that option. See [Configuration options](#configuration-options). |
| A warning says your Strapi license does not include the feature | Check your license. Until it includes the feature, Strapi AI features stay off. |
| A warning says the i18n plugin is not installed | AI Translations stays off until the [Internationalization](/cms/features/internationalization) feature is enabled. The Media Library feature still uses your provider. |
| No `BYOK is ready` line in the logs at startup | Check that `STRAPI_BYOK_ENABLED` is `true` and that [`ai.enabled`](/cms/configurations/admin-panel#strapi-ai) is not `false`. |
| `The AI provider rejected the request (HTTP 401)` or `(HTTP 403)` | Check `connection.apiKey`. |
| `The AI provider rejected the request (HTTP 404)` | Check that `connection.baseURL` includes the API version path, such as `/v1`, and that your provider still offers the model you set. Some providers also return a 404 error when your account cannot use the model. |
| `The AI provider did not return valid JSON` | Retry. If the error happens often, try a more recent model from [Tested providers and models](#tested-providers-and-models). With a server that runs models on your own infrastructure, such as Ollama, try a larger model. |

## Uninstallation

1. Stop Strapi.
2. Remove the `byok` entry from the plugins configuration file.
3. Remove the package:

  <Tabs groupId="yarn-npm">
  <TabItem value="yarn" label="Yarn">

  ```bash
  yarn remove @strapi-enterprise/plugin-byok
  ```

  </TabItem>
  <TabItem value="npm" label="NPM">

  ```bash
  npm uninstall @strapi-enterprise/plugin-byok
  ```

  </TabItem>
  <TabItem value="pnpm" label="pnpm">

  ```bash
  pnpm remove @strapi-enterprise/plugin-byok
  ```

  </TabItem>
  </Tabs>

4. Remove the `STRAPI_BYOK_ENABLED`, `STRAPI_BYOK_PROVIDER_BASE_URL`, `STRAPI_BYOK_PROVIDER_API_KEY`, `STRAPI_BYOK_TRANSLATIONS_MODEL` and `STRAPI_BYOK_MEDIA_METADATA_MODEL` variables from the `.env` file.
5. Start Strapi again.
