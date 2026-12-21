---
title: TypeScript development
description: Learn more about TypeScript usage with Strapi 5
displayed_sidebar: cmsSidebar
tags:
- strapi() factory
- strapi.compile() function
- typescript
- plugins development
---

# TypeScript development with Strapi

<Tldr>
TypeScript development showcases Strapi typings for autocompletion, schema type generation with `ts:generate-types`, and programmatic server starts via `strapi()` or `strapi.compile()`. This documentation addresses plugin builds and managing generated type definitions.
</Tldr>

While developing a [TypeScript](/cms/typescript)-based application with Strapi, you can:

- access [typings for the `Strapi`](#use-strapi-typescript-typings) class with autocompletion,
- [type the application entry file](#type-the-application-entry-file) with `defineApp`,
- [generate typings](#generate-typings-for-content-types-schemas) for your project's content-types,
- [start Strapi programmatically](#start-strapi-programmatically),
- and follow some TypeScript-specific instructions for [plugins development](#develop-a-plugin-using-typescript).

:::strapi Documents and entries
More information and best practices on how to manipulate documents and entries with a TypeScript-based project can be found in the [dedicated guide](/cms/typescript/documents-and-entries).
:::

## Use `Strapi` TypeScript typings

Strapi provides typings on the `Strapi` class to enhance the TypeScript development experience. These typings come with an autocomplete feature that automatically offers suggestions while developing.

To experience TypeScript-based autocomplete while developing Strapi applications, you could try the following:

1. Open the `./src/index.ts` file from your code editor.
2. Import the `Core` types from `@strapi/strapi` and declare the `strapi` argument as type `Core.Strapi` within the global `register` method:

    ```typescript title="./src/index.ts"
    import type { Core } from '@strapi/strapi';

    export default {
      register({ strapi }: { strapi: Core.Strapi }) {
        // ...
      },
    };
    ```

3. Within the body of the `register` method, start typing `strapi.` and use keyboard arrows to browse the available properties.

4. Choose `runLifecyclesFunctions` from the list.

5. When the `strapi.runLifecyclesFunctions` method is added, a list of available lifecycle types (i.e. `register`, `bootstrap` and `destroy`) are returned by the code editor. Use keyboard arrows to choose one of the lifecycles and the code will autocomplete.

## Type the application entry file

<VersionBadge version="5.67.0" />

The `./src/index.ts` file exports the application's [lifecycle functions](/cms/configurations/functions). Wrap the exported object in `defineApp`, exported from `@strapi/strapi`, to type it without annotating each function:

```ts title="./src/index.ts"
import { defineApp } from '@strapi/strapi';

export default defineApp({
  register({ strapi }) {
    // strapi is typed as Core.Strapi
  },
  async bootstrap({ strapi }) {
    strapi.log.info('Bootstrapped');
  },
});
```

`defineApp` returns the object it receives. An exported plain object, with or without the `{ strapi }: { strapi: Core.Strapi }` annotation, keeps working.

The following types describe the application entry file:

| Type | Description |
|------|-------------|
| `Core.AppModule` | The type of the object exported by `./src/index.ts`, with optional `register`, `bootstrap` and `destroy` functions. `defineApp` accepts and returns this type. |
| `Core.AppLifecycle` | The type of each `Core.AppModule` function: `({ strapi }) => unknown`, called with `this` typed as `void`. Using `this` inside a lifecycle function is a type error. |
| `Core.Module` | The type of a loaded plugin server module, with required lifecycle functions, routes, controllers and services. It does not describe the application entry file. |

To type a plain object without `defineApp`, use the `satisfies` operator. Using `this` inside a lifecycle function is a type error in this case too:

```ts title="./src/index.ts"
import type { Core } from '@strapi/strapi';

export default {
  bootstrap({ strapi }) {
    strapi.log.info('Bootstrapped');
  },
} satisfies Core.AppModule;
```

## Generate typings for content-types schemas

To generate typings for your project schemas use the [`ts:generate-types` CLI command](/cms/cli#strapi-tsgenerate-types). The `ts:generate-types` command creates the folder `types`, at the project root, which stores the typings for your project. The optional `--debug` flag returns a detailed table of the generated schemas.

To use `ts:generate-types`run the following code in a terminal at the project root:

<Tabs groupId="yarn-npm">
<TabItem value="npm">

```sh
npm run strapi ts:generate-types -- --debug #optional flag to display additional logging
```

</TabItem>

<TabItem value="yarn">

```sh
yarn strapi ts:generate-types --debug #optional flag to display additional logging
```

</TabItem>
</Tabs>

:::tip Tip: Disable automatic type generation
For JavaScript projects, types are automatically generated when running `strapi develop` unless `autogenerate: false` is set in [the `config/typescript.js` configuration file](/cms/configurations/typescript#strapi-specific-configuration-for-typescript). TypeScript projects always generate types when running `strapi develop`.
:::

:::tip Tip: Using types in your front-end application
To use Strapi types in your front-end application, you can <ExternalLink to="https://github.com/strapi-community/strapi-typed-fronend" text="use a workaround"/> until Strapi implements an official solution. If your project uses [strict types](/cms/typescript/strict-types), share only `contentTypes.d.ts` and `components.d.ts` with the front end: the other generated files import the server code of the application.
:::

### Generate strict types

<BetaBadge />

[Strict types](/cms/typescript/strict-types) are turned on with `strictTypes: true` in [the `config/typescript.ts` configuration file](/cms/configurations/typescript#strapi-specific-configuration-for-typescript). `ts:generate-types` and `strapi develop` then also write the following files in `types/generated/`:

- `strict.d.ts` and `plugins.d.ts`
- `services.ts`, `controllers.ts`, `policies.ts`, and `middlewares.ts`

These files register the services, controllers, policies, and middlewares of the application, so TypeScript checks your code against them. Since the `tsconfig.json` of Strapi projects sets `noEmitOnError`, a strict type error then stops `strapi build`.

When strict types are turned off again, the next type generation removes these files.

### Fix build issues with the generated types

Build errors in code that uses the generated types mean that the code does not match your content-types, or that the types are out of date. Generate the types again after each change to your content-types or components, then fix the reported code.

Keep the `types/generated` folder in the TypeScript program, and do not add `types/generated/**` to the `exclude` array of `tsconfig.json`. Without the generated types, the Document Service falls back on looser types that don't check the actual properties available in your content-types. If your project uses [strict types](/cms/typescript/strict-types), excluding the generated types also turns strict types off without any type error.

To use the generated types in another project, such as a front-end application, copy `contentTypes.d.ts` and `components.d.ts` to that project (see [Sharing types with front-end applications](/cms/typescript/strict-types#sharing-types-with-front-end-applications)).

:::warning
Types should only be imported from `@strapi/strapi` to avoid breaking changes. The types in `@strapi/types` are for internal use only and may change without notice.
:::

## Start Strapi programmatically

To start Strapi programmatically in a TypeScript project the Strapi instance requires the compiled code location. This section describes how to set and indicate the compiled code directory.

### Use the `strapi()` factory {#use-the-createstrapi-factory}

Strapi can be run programmatically by using the `strapi()` factory. Since the code of TypeScript projects is compiled in a specific directory, the parameter `distDir` should be passed to the factory to indicate where the compiled code should be read:

```js title="./server.js"

const strapi = require('@strapi/strapi');
const app = strapi.createStrapi({ distDir: './dist' });
app.start(); 
```

### Use the `strapi.compile()` function

The `strapi.compile()` function should be mostly used for developing tools that need to start a Strapi instance and detect whether the project includes TypeScript code. `strapi.compile()` automatically detects the project language. If the project code contains any TypeScript code, `strapi.compile()` compiles the code and returns a context with specific values for the directories that Strapi requires:

```js
const strapi = require('@strapi/strapi');

strapi.compile().then(appContext => strapi(appContext).start());
```

## Develop a plugin using TypeScript

New plugins can be generated following the [plugins development documentation](/cms/plugins-development/developing-plugins), ensuring you select "TypeScript" when prompted by the CLI tool.

There are 2 important distinctions for TypeScript applications:

- After creating the plugin, run `yarn` or `npm install` in the plugin directory `src/admin/plugins/[my-plugin-name]` to install the dependencies for the plugin.
- Run `yarn build` or `npm run build` in the plugin directory `src/admin/plugins/[my-plugin-name]` to build the admin panel including the plugin.

:::note
It is not necessary to repeat the `yarn` or `npm install` command after the initial installation. The `yarn build` or `npm run build` command is necessary to implement any plugin development that affects the admin panel.
:::
