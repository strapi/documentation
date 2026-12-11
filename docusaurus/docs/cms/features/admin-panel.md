---
title: Admin panel
description: Learn to use the admin panel.
toc_max_heading_level: 5
tags:
- admin panel
- profile
- password policy
- light mode
- dark mode
---

# Administration panel

<Tldr>
The admin panel acts as Strapi’s back office for managing content types, entries, and both administrator and end‑user accounts. This documentation gives an overview of the admin panel. It then covers profile settings (interface language and mode, login and personal information) and settings (logo for branding, password policy for administrator accounts).
</Tldr>

The admin panel is the back office of your Strapi application. From the admin panel, you will be able to manage content-types and write their actual content, but also manage users, both administrators and end users of your Strapi application.

<ThemedImage
alt="Homepage of the Admin Panel"
sources={{
    light: '/img/assets/admin-homepage/admin-panel-homepage-with-tour.png',
    dark: '/img/assets/admin-homepage/admin-panel-homepage-with-tour_DARK.png',
  }}
/>

:::tip
You can [create your own widgets](/cms/admin-panel-customization/homepage) to customize the admin panel's homepage.

You can also customize the layout (widget controls appear when you hover over a widget or between widgets):
- **Resize**: Drag the divider in a two-widget row left or right.
- **Reorder**: Drag the <Icon name="dots-six-vertical" classes="ph-bold" /> button to move a widget.
- **Delete**: Click the <Icon name="trash"/> button.
- **Restore**: Use the "Add widget" button at the top of the page to bring back a deleted widget.
:::

## Overview

:::prerequisites
There are a few factors that you should keep in mind when using the admin panel, as they could modify the interface and your experience with it.

- **Development, Staging or Production Environment** <br/> Your content structure and application configuration change status: from development environment to production or staging environment once deployed. Some features are only available in development. Check the Identity Cards to know when features are usable.

- **License and Pricing Plans** <br/> Some features's availability or limits depend on whether your application is using the free Community Edition, the <ExternalLink to="https://strapi.io/pricing-self-hosted" text="Growth plan"/>, or the <ExternalLink to="https://strapi.io/pricing-self-hosted" text="Enterprise plan"/>. Look for the <GrowthBadge /> and <EnterpriseBadge /> badges in the docs.

- **Roles and Permissions** <br/> Some features and the content itself are ruled by a system of permissions that can be defined at a detailed level. Depending on your role and permissions, you may not be able to access all the features and options. Read the [RBAC feature documentation](/cms/features/rbac) for more information.

- **Future flags** <br/> Some incoming Strapi features are not yet ready to be shipped to all users, but Strapi still offers community users the opportunity to provide early feedback. These experimental features require enabling the corresponding future flags. Look for the <FeatureFlagBadge /> badge in the docs and read the [Feature flags documentation](/cms/configurations/features#enabling-a-future-flag) for more information.
:::

<!-- <Guideflow lightId="dkd2m1lsgr" darkId="dkd2mjlugr"/> -->

<InteractiveDemo id="admin-panel" />

## Configuration

**Path to configure the admin panel:** Account name or initials (bottom left hand corner) > Profile

If you are a new administrator, we recommend making sure your profile is all set, before diving into your Strapi application. From your administrator profile, you are able to modify your user information (name, username, email, password). You can also choose the language and mode of the interface for your Strapi application. When the `unstableAdminMfa` future flag is enabled, the profile also includes a _Two-factor authentication_ section (see [Two-factor authentication](/cms/features/two-factor-authentication#usage)). From the settings, administrators with the "Read the password policy" and "Update the password policy" permissions can also define the [password policy](#configuring-the-password-policy) that applies to all administrator passwords.

<ThemedImage
alt="Homepage of the Admin Panel"
sources={{
    light: '/img/assets/getting-started/user-information-profile.png',
    dark: '/img/assets/getting-started/user-information-profile_DARK.png',
  }}
/>

There are many more configuration and customization options available. See the following pages for more details:

<CustomDocCardsWrapper>
  <CustomDocCard icon="panorama" title="Code-based configuration" description="Configure the appearance, security, and features of the Strapi admin panel via the /config/admin file." link="/cms/configurations/admin-panel" />
  <CustomDocCard icon="wrench" title="Customization" description="Match your branding, replace the WYSIWYG editor, configure the bundler, extend features, and more." link="/cms/admin-panel-customization" />
</CustomDocCardsWrapper>

### Modifying profile information (name, email, username)

1. Go to the *Profile* section of your profile.
2. Fill in the following options:

| Profile & Experience | Instructions                                      |
| -------------------- | ------------------------------------------------- |
| First name           | Write your first name in the textbox.             |
| Last name            | Write your last name in the textbox.              |
| Email                | Write your complete email address in the textbox. |
| Username             | (optional) Write a username in the textbox.       |

3. Click on the **Save** button.
4. If you changed your email, write your current password in the _Confirm your email change_ window, and click on the **Change email** button. If [two-factor authentication](/cms/features/two-factor-authentication) is set up for your account <FeatureFlagBadge feature="unstableAdminMfa" noTooltip />, also confirm it is you with a code from your authenticator app, an unused recovery code, or a passkey (see [Confirming sensitive actions](/cms/features/two-factor-authentication#confirming-sensitive-actions)).

:::note
- When your email changes, a message about the change is sent to your previous email address, if an email provider is configured (see [Email](/cms/features/email)).
- If you log in through [SSO](/cms/features/sso) and have no password, your email is managed by your identity provider and cannot be changed from your profile. Ask an administrator to change it.
- An [Admin token](/cms/features/admin-tokens) cannot be used to change the email or password of its owner.
:::

### Changing account password

1. Go to the *Change password* section of your profile.
2. Fill in the following options:

| Password modification | Instructions                                |
| --------------------- | ------------------------------------------- |
| Current password      | Write your current password in the textbox. |
| Password              | Write the new password in the textbox. It must follow the [password policy](#configuring-the-password-policy), whose rules are displayed under the field. |
| Password confirmation | Write the same new password in the textbox. |

3. Click on the **Save** button.
4. If [two-factor authentication](/cms/features/two-factor-authentication) is set up for your account <FeatureFlagBadge feature="unstableAdminMfa" noTooltip />, confirm it is you in the _Confirm your password change_ window with a code from your authenticator app, an unused recovery code, or a passkey, and click on the **Change password** button.

:::tip
You can click on the <Icon name="eye" /> icon for the passwords to be shown.
:::

### Choosing interface language

In the *Experience* section of your profile, select your preferred language using the *Interface language* dropdown.

:::note
Keep in mind that choosing an interface language only applies to your account on the admin panel. Other users of the same application's admin panel can use a different language.
:::

### Choosing interface mode (light, dark)

By default, the chosen interface mode is based on your browser's mode. You can however, in the *Experience* section of your profile, manually choose either the Light Mode or Dark Mode using the *Interface mode* dropdown.

:::note
Keep in mind that choosing an interface mode only applies to your account on the admin panel.
:::

### Resetting guided tour

In the *Guided tour* section of your profile, you can click the **Reset guided tour** button to reset the guided tour which is available in the homepage of the admin panel. It allows you to see again the guided tour of the admin panel if you closed it beforehand, and to follow again its various steps.

### Customizing the logo

**Path to configure the admin panel:** <Icon name="gear-six" /> *Settings > Global settings > Overview*

The default Strapi logos, displayed in the main navigation of a Strapi application and the authentication pages, can be modified.

1. Click on the upload area for *Menu logo* or *Auth logo*.
2. Upload your chosen logo, either by browsing files, drag & dropping the file in the right area, or by using a URL. The logo shouldn't be more than 750x750px. 
3. Click on the **Upload logo** button in the upload window.
4. Click on the **Save** button in the top right corner.

Once uploaded, the new logo can be replaced with another one <Icon name="plus" classes="ph-bold"/>, or reset <Icon name="arrow-clockwise" classes="ph-bold"/> with the default Strapi logo or the logo set in the configuration files.

:::note
Both logos can also be customized programmatically via the Strapi application's configuration files (see [Admin panel customization](/cms/admin-panel-customization/logos)). However, the logos uploaded via the admin panel supersedes any logo set through the configuration files.
:::

<ThemedImage
  alt="Custom logo settings"
  sources={{
    light: '/img/assets/settings/settings_custom-logo.png',
    dark: '/img/assets/settings/settings_custom-logo_DARK.png',
  }}
/>

### Strapi upgrade banner

**Location:** <Icon name="gear-six" /> *Settings > Global settings > Overview*

When your installed Strapi version is older than the latest Strapi release on GitHub, the Overview page displays an upgrade banner and a badge next to the Strapi version. The banner shows your current version and includes 2 buttons:

- **Release notes** opens the list of Strapi releases on GitHub.
- **Upgrade guide** opens the [upgrade tool documentation](/cms/upgrade-tool#upgrade-to-a-new-version).

The banner and the badge have 2 severity levels, based on how far behind your installation is:

| Severity | Condition | Badge | Closing the banner <Icon name="x" /> |
| -------- | --------- | ----- | ------------------------------------ |
| Default | Same major version, and 10 minor versions behind or less (patch updates included) | "Update available" | Hides the banner until a newer version is released |
| Urgent | More than 10 minor versions behind, or an older major version | The number of minor versions behind (for example, "12 minor versions behind"), or "Major update available" | Hides the banner for 7 days |

Closing the banner is saved in the browser, for each project.

The latest release is only checked when release notifications are enabled. To hide the banner and the badge, set `notifications.releases` to `false` in the `src/admin/app` file (see [admin panel configuration](/cms/configurations/admin-panel#admin-panel-behavior)).

### Admin users count <GrowthBadge /> <EnterpriseBadge /> {#admin-users-count}

**Location:** <Icon name="gear-six" /> *Settings > Global settings > Overview*

On a Growth or Enterprise license, the **Admin users** field shows the number of unique active admin users across every instance that shares the license, compared to the license limit (for example `7/10`). The count turns red with an "over" badge when it goes over the limit.

The count across instances is updated after every license check, and a few seconds after an admin user is created, deleted, or has their active status changed. The caption below the count shows how many admin users are active in the current instance, and when the count across instances was last updated.

### Configuring the password policy

**Path to configure the password policy:** <Icon name="gear-six" /> *Settings > Administration panel > Password policy*

The password policy defines the rules that every administrator password must follow. End users of the [Users & Permissions feature](/cms/features/users-permissions) are managed separately and do not follow this policy.

Viewing the policy requires the "Read the password policy" permission, and editing it requires the "Update the password policy" permission (see [RBAC](/cms/features/rbac#plugins-and-settings)). With the read permission only, the options are displayed but cannot be edited, and the **Save** button is not displayed.

The rules apply whenever an administrator password is set or changed:

- when registering,
- when resetting a forgotten password,
- when changing your own password from your profile (see [Changing account password](#changing-account-password)),
- when editing another administrator account (see [RBAC](/cms/features/rbac#editing-an-account)),
- when using the `admin:create-user` and `admin:reset-user-password` [CLI commands](/cms/cli#administration).

Existing passwords stay valid until they are changed.

To configure the password policy:

1. Fill in the following options:

| Option                      | Instructions                                                                                                                        | Default value |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Minimum length              | Write the minimum number of characters for a password, between 8 and 64. Whatever the policy, a password cannot exceed 72 bytes. | 8             |
| Require a lowercase letter  | Choose whether a password must contain at least one lowercase letter.                                                               | True          |
| Require an uppercase letter | Choose whether a password must contain at least one uppercase letter.                                                               | True          |
| Require a number            | Choose whether a password must contain at least one number.                                                                         | True          |
| Require a special character | Choose whether a password must contain at least one special character, meaning any character that is neither a letter nor a digit. | False         |

2. Check the *Hint shown to users* preview. It displays the rules as administrators will read them under password fields.
3. Click on the **Save** button.

## Usage

:::caution
In order to access the admin panel, your Strapi application must be launched, and you must be aware of the URL to its admin panel (e.g. `api.example.com/admin`).
:::

To access the admin panel:

1. Go to the URL of your Strapi application's admin panel.
2. Enter your credentials to log in.
3. Click on the **Login** button. You should be redirected to the homepage of the admin panel.

:::note
If you prefer or are required to log in via an SSO provider, please refer to the [Single Sign-On documentation](/cms/features/sso).
:::

<ThemedImage
alt="Login page"
sources={{
    light: '/img/assets/getting-started/login-page-sso-light.png',
    dark: '/img/assets/getting-started/login-page-sso-dark.png',
  }}
/>
