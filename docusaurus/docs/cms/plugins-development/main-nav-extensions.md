---
title: Admin main navigation extensions
description: Add a menu and a color tint to the admin panel's main navigation from a plugin, using unstable_addMainNavMenu and unstable_addMainNavTint.
sidebar_label: Main navigation extensions
pagination_prev: cms/plugins-development/admin-request-headers
pagination_next: cms/plugins-development/server-api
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

A plugin can add a menu at the bottom of the admin panel's main navigation, above the profile menu, and tint the navigation with a color.

:::caution
These APIs are unstable: they can change in a minor release.
:::

<Prerequisite />

## Adding a menu

Add a menu with `app.unstable_addMainNavMenu()` in the plugin's `register` lifecycle function, with a component that renders `unstable_MainNavMenu`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
import { unstable_MainNavMenu as MainNavMenu } from '@strapi/admin/strapi-admin';

export default {
  register(app) {
    // highlight-start
    app.unstable_addMainNavMenu({
      id: 'my-plugin.switcher',
      Component: ({ showLabel }) => {
        const { current, items, isLoading } = useMyMenuData();

        return (
          <MainNavMenu
            label="Context"
            current={current ? { label: current.name, icon: current.icon } : null}
            loading={isLoading}
            readOnly={items.length < 2}
            showLabel={showLabel}
          >
            {items.map((item) => (
              <MainNavMenu.Item key={item.id} onSelect={() => selectItem(item.id)}>
                {item.name}
              </MainNavMenu.Item>
            ))}
          </MainNavMenu>
        );
      },
    });
    // highlight-end
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import { unstable_MainNavMenu as MainNavMenu } from '@strapi/admin/strapi-admin';

export default {
  register(app: StrapiApp) {
    // highlight-start
    app.unstable_addMainNavMenu({
      id: 'my-plugin.switcher',
      Component: ({ showLabel }) => {
        const { current, items, isLoading } = useMyMenuData();

        return (
          <MainNavMenu
            label="Context"
            current={current ? { label: current.name, icon: current.icon } : null}
            loading={isLoading}
            readOnly={items.length < 2}
            showLabel={showLabel}
          >
            {items.map((item) => (
              <MainNavMenu.Item key={item.id} onSelect={() => selectItem(item.id)}>
                {item.name}
              </MainNavMenu.Item>
            ))}
          </MainNavMenu>
        );
      },
    });
    // highlight-end
  },
};
```

</TabItem>
</Tabs>

### unstable_addMainNavMenu() parameters

`unstable_addMainNavMenu()` takes an object with the following properties:

| Parameter     | Type                                         | Description                                                                                                                         |
| ------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `id`          | String                                        | Unique id for the menu. Registering the same id twice, or registering a menu after the admin panel has rendered, throws an error.   |
| `permissions` | Array                                         | Optional. The `Component` only renders for users who have at least one of these permissions, like a menu link.                     |
| `Component`   | `React.ComponentType<{ showLabel: boolean }>` | Renders the menu. Receives `showLabel`, `true` in the mobile burger menu.                                                            |

Menus show in the order the plugins add them. On desktop, they appear above the profile menu and their menu opens to the right of the navigation. On mobile, they appear in the burger menu, above the profile menu, with their name.

### unstable_MainNavMenu props

`unstable_MainNavMenu` (imported above as `MainNavMenu`) draws the menu like the profile menu, so every plugin menu looks the same:

| Prop        | Type                                                        | Description                                                                                                                    |
| ----------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `label`     | String                                                        | Read before the current value in the tooltip and the accessible name, for example `Context` in "Context: My item".              |
| `current`   | `{ label: string, icon: React.ReactNode } \| null`            | The current value. `null` hides the menu.                                                                                      |
| `loading`   | Boolean, default `false`                                      | Shows a round placeholder instead of the menu, for example while the data first loads.                                        |
| `readOnly`  | Boolean, default `false`                                      | Shows the current value with its tooltip, without a menu, for example when there's nothing to switch to.                      |
| `showLabel` | Boolean                                                       | Pass on the `showLabel` prop the `Component` receives. Shows the name next to the icon instead of only in a tooltip.           |
| `children`  | React.ReactNode                                               | Optional. `MainNavMenu.Item`, `MainNavMenu.Label`, and `MainNavMenu.Separator`, the design system `Menu` parts, re-exported so a plugin imports them from a single place. Selecting a `MainNavMenu.Item` closes the mobile menu, unless its `onSelect` calls `event.preventDefault()`. |

Core renders the `Component` in a box the size of the trigger (4px larger on each side for the focus ring) and clips anything larger. A component that fails to render is hidden, with an error logged to the console, and the rest of the admin panel keeps working. A component that suspends, for example a `React.lazy` one, waits in its own slot instead of blocking the navigation.

## Tinting the navigation

Add a tint with `app.unstable_addMainNavTint()` in the plugin's `register` lifecycle function, with a component that renders `unstable_MainNavTint`:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript" default>

```js title="my-plugin/admin/src/index.js"
import { unstable_MainNavTint as MainNavTint } from '@strapi/admin/strapi-admin';

export default {
  register(app) {
    // highlight-start
    app.unstable_addMainNavTint({
      id: 'my-plugin.context-color',
      Component: () => {
        const current = useCurrentContext();

        return <MainNavTint color={current?.tintNavigation ? current.color : null} />;
      },
    });
    // highlight-end
  },
};
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="my-plugin/admin/src/index.ts"
import type { StrapiApp } from '@strapi/admin/strapi-admin';
import { unstable_MainNavTint as MainNavTint } from '@strapi/admin/strapi-admin';

export default {
  register(app: StrapiApp) {
    // highlight-start
    app.unstable_addMainNavTint({
      id: 'my-plugin.context-color',
      Component: () => {
        const current = useCurrentContext();

        return <MainNavTint color={current?.tintNavigation ? current.color : null} />;
      },
    });
    // highlight-end
  },
};
```

</TabItem>
</Tabs>

### unstable_addMainNavTint() parameters

| Parameter   | Type                    | Description                                                                                             |
| ----------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| `id`        | String                    | Unique id for the tint. Registering the same id twice, or registering a tint after the admin panel has rendered, throws an error. |
| `Component` | `React.ComponentType`     | Renders one `unstable_MainNavTint` with a CSS color value, or `null`.                                   |

`unstable_MainNavTint` (imported above as `MainNavTint`) takes a single `color` prop: a CSS color value such as `#2e5e3a` or `rgb(46 94 58)`, or `null`.

* The first tint with a valid color wins, in the order plugins added them.
* Values that aren't colors are skipped, including CSS-wide keywords such as `inherit`, and `var()` or `env()` values: these can't be checked before rendering, and an unresolved value would make the navigation transparent.
* Without a valid tint, the navigation keeps its default colors.
* Core sets the color as the `--main-nav-tint` CSS custom property on the navigation and mixes it into the theme's colors: a light wash on the background, the border, and the hover and active links, and a darker shade on link icons. Badges on links and the navigation text keep their own colors, so they stay readable in light and dark mode.
* The mobile burger menu panel renders outside the navigation, so it's not tinted.

## Related

<CustomDocCardsWrapper>
<CustomDocCard icon="list" title="Admin Panel API overview" description="See all the available actions to customize the admin panel from a plugin." link="/cms/plugins-development/admin-panel-api" />
</CustomDocCardsWrapper>
