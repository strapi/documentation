---
title: Review Workflows
description: Learn how to use the Review Workflows feature that enables the creation and management of workflows for your various content-types
toc_max_heading_level: 5
tags:
- admin panel
- features
- Enterprise feature
- review workflows
---

# Review Workflows
<EnterpriseBadge />

<Tldr>
Review Workflows define custom multi-stage pipelines for content review, facilitating collaboration from draft to publication. This documentation walks through creating workflows and assigning stages.
</Tldr>

The Review Workflows feature allows you to create and manage workflows for your various content-types. Each workflow can consist of any review stages for your content, enabling your team to collaborate in the content creation flow from draft to publication.

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">CMS Enterprise Plan</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">Minimum "Read" permission in Roles > Settings - Review Workflows</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Available by default, if required plan</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

<!-- <Guideflow lightId="zpez8vgs3p" darkId="lpx4d4zs4k"/> -->

<InteractiveDemo id="review-workflows" />

## Configuration

**Path to configure the feature:** <Icon name="gear-six" /> Settings > Global settings > Review Workflows

For the review workflows to be usable in the [Content Manager](/cms/features/content-manager), the default one should be configured or a new one should be created.

The default workflow is configured to have 4 stages, in this order: To do, Ready to review, In progress, and Reviewed. All 4 stages can be edited, reordered or deleted as needed, and it is also possible to add new stages.

### Admin panel settings

#### Creating a new workflow

1. Click on the **Create new workflow** button or on the edit button <Icon name="pencil-simple" /> of a workflow.
2. In the workflow edit interface, configure the new workflow:
    | Setting name   | Instructions                                                             |
    | -------------- | ------------------------------------------------------------------------ |
    | Workflow name  | Write a unique name for the workflow.                                    |
    | Associated to  | (optional) Assign this workflow to one or more existing content-types.   |
    | Stages         | Add review stages (see [Adding a new stage](#adding-a-new-stage)).       |
    | Required stage for publishing | (optional) Select the stage entries must be at to be published (see [Requiring a stage for publishing](#requiring-a-stage-for-publishing)). |
3. Click on the **Save** button. The new workflow will be displayed in the list view and for every content-type assigned.

:::note
Your license sets how many workflows a Strapi project can have and how many stages each workflow can have, up to 200 of each. The workflow limit only applies when you create a workflow: if your project already has more workflows than your license allows, you can still edit them.
:::


#### Editing a workflow

<ThemedImage
  alt="Workflow edit view"
  sources={{
    light: '/img/assets/review-workflows/edit-view-light.png',
    dark: '/img/assets/review-workflows/edit-view-dark.png',
  }}
/>

##### Adding a new stage

1. Click on the **Add new stage** button.
2. Write the *Stage name*.
3. Select a *Color*.
4. Select *Roles that can change from this stage*, to define which roles can move content out of this stage.
5. Select *Roles that can move content to this stage*, to define which roles can transition content into this stage.
6. Click on the **Save** button.

By default new stages are appended, but they can be reordered anytime using the <Icon name="dots-six-vertical" classes="ph-bold" /> button.

:::tip
Each permission field has its own "Apply to all stages" option, which copies that field's role selection to every other stage in the workflow. Alternatively, use "Duplicate stage" from the stage context menu to copy the entire stage configuration including both permission types.
:::

##### Duplicating a stage

1. Click **Duplicate Stage** in the context menu of the stage.
2. Change the name of the duplicated stage.
3. Click on the **Save** button.

##### Requiring a stage for publishing

The *Required stage for publishing* setting of a workflow prevents entries from being published if they are not at the selected stage. It applies to every content-type associated to the workflow.

1. In the workflow edit interface, click the *Required stage for publishing* drop-down list.
2. Select a stage of the workflow, or *Any stage* to allow publishing from any stage.
3. Click on the **Save** button.

An entry must be exactly at the selected stage to be published: an entry at a later stage cannot be published either. Choosing the last stage of the workflow as the required stage avoids this situation.

When the setting is defined, publishing an entry that is not at the required stage returns an error.

In [Releases](/cms/features/releases), entries that are not at the required stage have the `Not ready` status. What happens to them depends on the [release mode](/cms/features/releases#choosing-a-release-mode): with *Require every entry to be ready*, they prevent the release from being published, and with *Release all ready items*, they are skipped when the release is published.

##### Deleting a stage

To delete a stage, click <Icon name="dots-three-outline" /> in the context menu of the stage, then **Delete**.

If you delete a stage that entries are at, these entries are moved to the closest previous stage in the workflow. If the deleted stage was the first one, the entries are moved to the next stage instead. Every workflow needs to contain at least one stage and therefore it is not possible to delete the last stage.

#### Deleting a workflow

To delete a workflow click on the delete button <Icon name="trash" /> of a workflow in the list view.

:::note
It is not possible to delete the last workflow.
:::

## Usage

**Path to use the feature:** <Icon name="feather" /> Content Manager

The *Review Workflows* box only appears when viewing the _Draft_ tab of an entry. This applies both to the edit view and to [Preview](/cms/features/preview). The box does not appear on the _Published_ tab, since a review stage applies to the draft and not to already published content.

### Changing review stage {#change-review-stage}

As content is created and revised among your team, you can change the review stage of the content. The available target stages in the dropdown depend on your role's permissions: you must have permission to move content from the current stage and permission to move content to the target stage.

1. Access the edit view of your content-type.
2. In the *Review Workflows* box on the right side of the interface, click on the _Review stage_ drop-down list.
3. Choose the new review stage of your entry. It is automatically saved.

<ThemedImage
  alt="Review Stage dropdown"
  sources={{
    light: '/img/assets/content-manager/review-stage-dropdown.png',
    dark: '/img/assets/content-manager/review-stage-dropdown_DARK.png',
  }}
/>

### Defining assignee {#change-assignee}

Entries of a review workflow content type can be assigned to any admin user in Strapi for review.

1. Access the edit view of your content-type.
2. In the *Review Workflows* box on the right side of the interface, click on the _Assignee_ drop-down list.
3. Choose the new assignee of your entry. It is automatically saved.

<ThemedImage
  alt="Review Stage dropdown"
  sources={{
    light: '/img/assets/content-manager/review-assignee-dropdown.png',
    dark: '/img/assets/content-manager/review-assignee-dropdown_DARK.png',
  }}
/>

:::tip
You can filter entries in the Content Manager list view by **Assignee** and **Review Stage** to quickly find entries assigned to specific users or in specific review stages. Open the filters menu in the list view to access these filtering options.
:::

### Audit logging of review workflow actions

<VersionBadge version="5.56.1" />

Review workflow actions are automatically captured in [Audit Logs](/cms/features/audit-logs). Changes to a workflow, to the review stage of an entry, and to the assignee of an entry each produce a log entry.

The following actions are recorded:

| Action | What is logged |
| --- | --- |
| Create workflow | The content types the workflow applies to, its stages, and the stage required to publish. |
| Update workflow | The fields that changed, among the name, content types, stages, and stage required to publish, with their previous and new values. No entry is created if nothing changed. |
| Delete workflow | The name and identifier of the deleted workflow. |
| Change entry review stage | The locale, the workflow the entry belongs to, and the previous and new stage. |
| Change entry assignee | The locale, and the previous and new assignee. An entry with no assignee is recorded as empty. No entry is created if the assignee did not change. |

Stages are recorded by name, with their color and the roles allowed to move content from and to them. Content types and roles are sorted before comparison, so reordering them alone is not recorded as a change. Assignees are recorded as admin user identifiers, not as user names.

To view these log entries, go to <Icon name="gear-six" /> **Settings > Audit Logs** and filter by action.

:::note
The audit log entry for a stage change shares its name with the [`review-workflows.updateEntryStage` webhook event](/cms/backend-customization/webhooks). Their payloads are different.
:::

## Extending the Review Workflows settings pages

Plugins can show their own components on the Review Workflows settings pages, using the same injection zone mechanism as the [Content Manager](/cms/plugins-development/admin-injection-zones). Without a plugin, the pages are unchanged.

| Injection zone | Location | Props |
| --- | --- | --- |
| `listView.informations` | Above the workflow list | `workflows`: the workflows displayed in the list |
| `editView.informations` | Between the workflow settings and the stages, on the edit and create pages | `values`: the workflow as currently edited, whether saved or not |

To inject a component into one of these zones, call `injectComponent()` on the `review-workflows` plugin in the `bootstrap` lifecycle function:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```jsx title="admin/src/index.js"
bootstrap(app) {
  app.getPlugin('review-workflows')?.injectComponent('editView', 'informations', {
    name: 'my-plugin',
    Component: StageWarnings,
  });
}
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```tsx title="admin/src/index.ts"
bootstrap(app: StrapiApp) {
  app.getPlugin('review-workflows')?.injectComponent('editView', 'informations', {
    name: 'my-plugin',
    Component: StageWarnings,
  });
}
```

</TabItem>
</Tabs>

:::caution
The `review-workflows` plugin and its injection zones are only registered when the Review Workflows feature is enabled. They are a recent addition, so their names and props may still change.
:::

For details on `injectComponent()`, `useStrapiApp()`, and the injection zone pattern in general, see [Admin injection zones](/cms/plugins-development/admin-injection-zones).
