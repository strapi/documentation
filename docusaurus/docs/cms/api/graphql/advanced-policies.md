---
title: Advanced policies for GraphQL
displayed_sidebar: cmsSidebar
tags:
  - GraphQL API
  - policies
---

# Advanced policies for the GraphQL API

<Tldr>

Policies can be attached to GraphQL resolvers to implement complex authorization rules, such as limiting results for unauthenticated users or restricting access based on group membership.

</Tldr>


Requests sent to the [GraphQL API](/cms/api/graphql) pass through Strapi's [middlewares](/cms/backend-customization/middlewares.md) and [policies](/cms/backend-customization/policies.md) system. Policies can be attached to resolvers to implement complex authorization rules, as shown in the present short guide.

For additional information on GraphQL policies, please refer to the [GraphQL plugin configuration](/cms/plugins/graphql#extending-the-schema) documentation.

## Conditional visibility

To limit the number of returned entries for unauthenticated users you can write a policy that modifies resolver arguments:

```ts title="/src/policies/limit-public-results.ts"
import type { Core } from '@strapi/strapi';

export default async (policyContext: any, config: unknown, { strapi }: { strapi: Core.Strapi }) => {
  const { state, args } = policyContext;

  if (!state.user) {
    args.pagination = { limit: 4 }; // only return 4 results for public
  }

  return true;
};
```

Apply the policy to a resolver with the [`resolversConfig` option](/cms/plugins/graphql#custom-configuration-for-resolvers) of the GraphQL plugin's extension service:

```ts title="/src/index.ts"
import type { Core } from '@strapi/strapi';

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    const extensionService = strapi.plugin('graphql').service('extension');

    extensionService.use({
      resolversConfig: {
        'Query.restaurants': {
          policies: ['global::limit-public-results'],
        },
      },
    });
  },
};
```

## Group membership

Policies can access `policyContext.state.user` to check group membership. The following example uses a Group collection type with a `name` field and a `users` relation to the User content-type:

```ts title="/src/policies/is-group-member.ts"
import type { Core } from '@strapi/strapi';

export default async ({ state }: any, config: { group: string }, { strapi }: { strapi: Core.Strapi }) => {
  if (!state.user) {
    return false;
  }

  const userGroups = await strapi.documents('api::group.group').findMany({
    filters: { users: { id: state.user.id } },
  });
  return userGroups.some(g => g.name === config.group);
};
```

Use the policy with the following configuration:

```ts title="/src/index.ts"
import type { Core } from '@strapi/strapi';

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    const extensionService = strapi.plugin('graphql').service('extension');

    extensionService.use({
      resolversConfig: {
        'Query.restaurants': {
          policies: [{ name: 'global::is-group-member', config: { group: 'editors' } }],
        },
      },
    });
  },
};
```

With this setup the resolver only returns results if the authenticated user belongs to the `editors` group.

:::caution
A policy only applies to the resolver it is attached to. The same entries can also be read with other queries, such as `restaurants_connection` and `restaurant`. Attach the policy to each query you want to protect.
:::
