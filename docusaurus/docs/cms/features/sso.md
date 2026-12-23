---
title: Single Sign-On (SSO)
description: Learn to use the SSO feature which manages authentication through an identity provider.
toc_max_heading_level: 6
tags:
- admin panel
- Enterprise feature
- SSO
- single sign-on
- features
---

# Single Sign-On (SSO)
<EnterpriseBadge /> <AddonBadge name="sso" />

<Tldr>
Single Sign-On (SSO) lets administrators authenticate via identity providers such as Azure AD instead of local passwords. Configuration steps in this documentation cover enabling SSO and mapping roles.
</Tldr>

The Single Sign-On (SSO) feature can be made available on a Strapi application to allow administrators to authenticate through an identity provider (e.g. Microsoft Azure Active Directory).

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">CMS Enterprise plan, or SSO add-on with the CMS Growth plan</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">Read & Update permissions in Roles > Settings - Single Sign-On</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Disabled by default</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

<ThemedImage
alt="Login page"
sources={{
    light: '/img/assets/getting-started/login-page-sso-light.png',
    dark: '/img/assets/getting-started/login-page-sso-dark.png',
  }}
/>

## Configuration

General settings for SSO are available in the admin panel, and additional SSO providers can be configured via your Strapi project's code.

### Admin panel settings

**Path to configure the feature:** <Icon name="gear-six" /> *Global settings > Single Sign-On*

1. In the *Single Sign-On* interface, define your chosen new settings:

| Setting name      | Instructions      |
| ----------------- | ---------------------|
| Auto-registration | Click on **True** to allow the automatic creation of a new Strapi administrator when an SSO login does not match an existing Strapi administrator account. If this setting is set on **False**, new Strapi administrators accounts must be created manually beforehand. |
| Default role      | Choose among the drop-down list the role to attribute by default to auto-registered Strapi administrators through SSO login.           |
| Local authentication lock-out | Choose among the drop-down list the roles for which the local authentication capabilities are disabled (see [Users & Permissions feature](/cms/features/users-permissions#advanced-settings) documentation).<br />Users locked out of local authentication will be forced to use SSO to login and will not be able to change or reset their password. |

2. Click the **Save** button.

Changes to these settings are recorded in [Audit Logs](/cms/features/audit-logs#sso-settings-events).

:::warning
Don't select _Super Admin_ in the roles list for the _Local authentication lock-out_. If _Super Admin_ is selected, it becomes possible to accidentally lock oneself out of the Strapi admin panel entirely.

If this happens, the only way to get in if the Super Admin can't log in is to temporarily disable the SSO feature entirely, log in with username and password to remove the _Super Admin_ role from the _Local authentication lock-out_ list, and then re-enable SSO.
:::

<ThemedImage
  alt="SSO settings"
  sources={{
    light: '/img/assets/settings/settings-sso.png',
    dark: '/img/assets/settings/settings-sso_DARK.png',
  }}
/>

### Code-based configuration

The SSO configuration lives in [the `/config/admin` file](/cms/configurations/admin-panel). The following dedicated guide will help you configure additional sign-in and sign-up methods for the Strapi admin panel:

<CustomDocCardsWrapper>
<CustomDocCard icon="sign-in" title="How to configure SSO providers" description="Learn how to configure SSO providers through your Strapi project's code." link="/cms/configurations/guides/configure-sso"/>
</CustomDocCardsWrapper>

## Usage

To access the admin panel using a specific provider instead of logging in with a regular Strapi administrator account:

1. Go to the URL of your Strapi application's admin panel.
2. Click on a chosen provider, which logo should be displayed at the bottom of the login form. If you cannot see your provider, click the <Icon name="dots-three-outline" /> button to access the full list of all available providers.
3. You will be redirected to your provider's own login page where you will be able to authenticate.

### Working with Spaces <EnterpriseBadge tooltip="This is available as a paid plugin with the Enterprise plan."/> <AddonBadge name="spaces" /> {#working-with-spaces}

With the [Spaces plugin](/cms/plugins/spaces), SSO settings are project-wide and managed from the Control center. A user created by SSO auto-registration gets the default role in every place where that role is available. When a space is deleted, Strapi logs a warning if a role deleted with the space was the default role of SSO auto-registration.
