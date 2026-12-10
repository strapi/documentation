---
title: Admin main navigation extensions
description: Add a menu and a color tint to the admin panel's main navigation from a plugin, using unstable_addMainNavMenu and unstable_addMainNavTint.
sidebar_label: Main navigation extensions
pagination_prev: cms/plugins-development/admin-navigation-settings
pagination_next: cms/plugins-development/content-manager-apis
displayed_sidebar: cmsSidebar
tags:
- admin panel
- admin panel customization
- admin panel API
- plugins development
- main navigation
---

import Prerequisite from '/docs/snippets/plugins-development-create-plugin-prerequisite-admin-panel.md'

# Admin Panel API: Main navigation extensions

<Tldr>

`app.unstable_addMainNavMenu()` adds a plugin menu at the bottom of the main navigation, above the profile menu. `app.unstable_addMainNavTint()` tints the main navigation with a color from a plugin component. Both are called in the plugin's admin `register` lifecycle function.

</Tldr>

<Prerequisite />

Some plugins let admin users work in one context at a time, such as a tenant, a workspace, or an environment. Such a plugin can show that context in the main navigation, the navigation sidebar on the left of the admin panel. A menu shows the current context and lets the user switch to another one. A tint colors the navigation, so the user sees at a glance which context is active. The 2 APIs are independent, and a plugin can use either one or both.

To add links to the main navigation instead, use `addMenuLink()` (see [Navigation & settings](/cms/plugins-development/admin-navigation-settings#navigation-sidebar-menu-links)).

:::caution
These APIs and the components of these APIs are unstable: the APIs and the components can change in a minor release.
:::

## Adding a menu

Menus show in the order the plugins add the menus:

- On desktop, plugin menus appear at the bottom of the main navigation, above the profile menu, and each plugin menu opens to the right of the navigation.

  <ThemedImage
    alt="Bottom of the main navigation on desktop: a plugin menu sits above the profile menu, and the open plugin menu lists 3 contexts to the right of the navigation"
    sources={{
      light: '/img/assets/plugins-development/main-nav-menu-open.png',
      dark: '/img/assets/plugins-development/main-nav-menu-open_DARK.png',
    }}
    width="50%"
  />

- On mobile, plugin menus appear in the burger menu, above the profile menu, with the menu name.

  <ThemedImage
    alt="Mobile burger menu: the plugin menu shows the menu name and the current value, Context: Marketing, above the profile menu"
    sources={{
      light: '/img/assets/plugins-development/main-nav-menu-mobile.png',
      dark: '/img/assets/plugins-development/main-nav-menu-mobile_DARK.png',
    }}
    width="60%"
  />

A menu is a component that renders `unstable_MainNavMenu`. The following component shows the current context and lists the other contexts. `useContexts` stands for a hook of your plugin that returns the contexts and a function to switch between the contexts:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```jsx title="my-plugin/admin/src/components/ContextMenu.jsx"
import { unstable_MainNavMenu as MainNavMenu } from '@strapi/strapi/admin';

// useContexts is a hook of your plugin
import { useContexts } from '../hooks/useContexts';

export const ContextMenu = ({ showLabel }) => {
  const { current, contexts, isLoading, select } = useContexts();

  return (
    <MainNavMenu
      label="Context"
      current={current ? { label: current.name, icon: current.icon } : null}
      loading={isLoading}
      readOnly={contexts.length < 2}
      showLabel={showLabel}
    >
      {contexts.map((context) => (
        <MainNavMenu.Item key={context.id} onSelect={() => select(context.id)}>
          {context.name}
        </MainNavMenu.Item>
      ))}
    </MainNavMenu>
  );
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/components/ContextMenu.tsx"
import {
  unstable_MainNavMenu as MainNavMenu,
  type unstable_MainNavMenuComponentProps,
} from '@strapi/strapi/admin';

// useContexts is a hook of your plugin
import { useContexts } from '../hooks/useContexts';

export const ContextMenu = ({ showLabel }: unstable_MainNavMenuComponentProps) => {
  const { current, contexts, isLoading, select } = useContexts();

  return (
    <MainNavMenu
      label="Context"
      current={current ? { label: current.name, icon: current.icon } : null}
      loading={isLoading}
      readOnly={contexts.length < 2}
      showLabel={showLabel}
    >
      {contexts.map((context) => (
        <MainNavMenu.Item key={context.id} onSelect={() => select(context.id)}>
          {context.name}
        </MainNavMenu.Item>
      ))}
    </MainNavMenu>
  );
};
```

</TabItem>
</Tabs>

Then add the menu with `app.unstable_addMainNavMenu()` in the plugin's `register` lifecycle function:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
import { ContextMenu } from './components/ContextMenu';

export default {
  register(app) {
    app.unstable_addMainNavMenu({
      id: 'my-plugin.context-menu',
      Component: ContextMenu,
    });
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/strapi/admin';

import { ContextMenu } from './components/ContextMenu';

export default {
  register(app: StrapiApp) {
    app.unstable_addMainNavMenu({
      id: 'my-plugin.context-menu',
      Component: ContextMenu,
    });
  },
};
```

</TabItem>
</Tabs>

### `unstable_addMainNavMenu()` parameters

`unstable_addMainNavMenu()` takes an object with the following properties, both required:

| Parameter   | Type                                          | Description |
| ----------- | --------------------------------------------- | ----------- |
| `id`        | String                                        | Unique id for the menu. Registering the same id twice, or registering a menu after the admin panel has rendered, throws an error. |
| `Component` | `React.ComponentType<{ showLabel: boolean }>` | Renders the menu.<br/>Receives `showLabel`, `true` in the mobile burger menu.<br/>Rendering `null` hides the menu, for example for users who should not see the menu. |

### `unstable_MainNavMenu` props

`unstable_MainNavMenu` draws the menu like the profile menu, so every plugin menu looks the same. `unstable_MainNavMenu` accepts the following props:

| Prop        | Type                                               | Description |
| ----------- | -------------------------------------------------- | ----------- |
| `label`     | String                                             | Name of the menu, shown before the current value in the tooltip and used in the accessible name, for example "Context: My item". |
| `current`   | `{ label: string, icon: React.ReactNode } \| null` | The current value. `null` hides the menu. |
| `loading`   | Boolean, default `false`                           | Shows a round placeholder instead of the menu, for example while the data first loads. |
| `readOnly`  | Boolean, default `false`                           | Shows the current value without a menu, for example when there is nothing to switch to. |
| `showLabel` | Boolean                                            | The `showLabel` prop the menu component receives. Shows the name next to the icon instead of in a tooltip. |
| `children`  | React.ReactNode                                    | Optional. `MainNavMenu.Item`, `MainNavMenu.Label`, and `MainNavMenu.Separator`: the design system `Menu` parts, re-exported so a plugin imports these parts from a single place. |

Selecting a `MainNavMenu.Item` closes the mobile menu, unless the `onSelect` handler of the item calls `event.preventDefault()`.

Strapi renders each menu component in a separate slot:

- The slot is the size of the trigger, plus 4px on each side for the focus ring. Anything larger is clipped.
- A component that fails to render is hidden, with an error logged to the console, and the rest of the admin panel keeps working.
- A component that suspends, for example a `React.lazy` component, waits in a separate slot instead of blocking the navigation.

## Tinting the navigation

A tint is a component that renders `unstable_MainNavTint` with a color. The following component tints the navigation with the color of the current context, when the current context asks for a tint:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```jsx title="my-plugin/admin/src/components/ContextTint.jsx"
import { unstable_MainNavTint as MainNavTint } from '@strapi/strapi/admin';

// useContexts is a hook of your plugin
import { useContexts } from '../hooks/useContexts';

export const ContextTint = () => {
  const { current } = useContexts();

  return <MainNavTint color={current?.tintNavigation ? current.color : null} />;
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="my-plugin/admin/src/components/ContextTint.tsx"
import { unstable_MainNavTint as MainNavTint } from '@strapi/strapi/admin';

// useContexts is a hook of your plugin
import { useContexts } from '../hooks/useContexts';

export const ContextTint = () => {
  const { current } = useContexts();

  return <MainNavTint color={current?.tintNavigation ? current.color : null} />;
};
```

</TabItem>
</Tabs>

:::caution
Import `unstable_MainNavTint` and `unstable_MainNavMenu` from `@strapi/strapi/admin`, as above. A plugin built with the [Plugin SDK](/cms/plugins-development/plugin-sdk) bundles any package that the plugin does not declare as a dependency. Importing these components from `@strapi/admin/strapi-admin` puts a second copy of the admin panel code in the plugin, and the tint never reaches the navigation.
:::

Then add the tint with `app.unstable_addMainNavTint()` in the plugin's `register` lifecycle function:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
import { ContextTint } from './components/ContextTint';

export default {
  register(app) {
    app.unstable_addMainNavTint({
      id: 'my-plugin.context-tint',
      Component: ContextTint,
    });
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/strapi/admin';

import { ContextTint } from './components/ContextTint';

export default {
  register(app: StrapiApp) {
    app.unstable_addMainNavTint({
      id: 'my-plugin.context-tint',
      Component: ContextTint,
    });
  },
};
```

</TabItem>
</Tabs>

### `unstable_addMainNavTint()` parameters

`unstable_addMainNavTint()` takes an object with the following properties, both required:

| Parameter   | Type                  | Description |
| ----------- | --------------------- | ----------- |
| `id`        | String                | Unique id for the tint. Registering the same id twice, or registering a tint after the admin panel has rendered, throws an error. |
| `Component` | `React.ComponentType` | Renders one `unstable_MainNavTint` with a CSS color value, or `null`. |

`unstable_MainNavTint` takes a single `color` prop: a CSS color value such as `#2e5e3a` or `rgb(46 94 58)`, or `null` for no tint.

### Which tint applies

- The first tint with a valid color wins, in the order the plugins added the tints.
- Values that are not colors are skipped, including CSS-wide keywords such as `inherit`.
- `var()` and `env()` values are skipped too: Strapi cannot check these values before rendering, and an unresolved value would make the navigation transparent.
- Without a valid tint, the navigation keeps the default colors.

### What gets tinted

Strapi sets the color as the `--main-nav-tint` CSS custom property on the navigation, and mixes the color into the theme's colors:

- The background, the border, and the hover and active links get a light wash of the color.
- Link icons get a darker shade.
- Badges on links and the navigation text are not tinted, so badges and text stay readable in light and dark mode.
- The mobile burger menu panel renders outside the navigation, so the burger menu panel is not tinted.

<ThemedImage
  alt="Main navigation tinted with a green color: the background and the active link get a green wash, next to the untinted home page"
  sources={{
    light: '/img/assets/plugins-development/main-nav-tint.png',
    dark: '/img/assets/plugins-development/main-nav-tint_DARK.png',
  }}
  width="75%"
/>
