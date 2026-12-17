---
title: Two-factor authentication
description: Learn how to protect administrator accounts with a second factor, an authenticator app or a passkey, and how to require it for some or all administrators.
toc_max_heading_level: 4
displayed_sidebar: cmsSidebar
tags:
  - admin panel
  - authentication
  - two-factor authentication
  - passkeys
  - future flags
  - features
---

# Two-factor authentication

<FeatureFlagBadge feature="unstableAdminMfa" /> <BetaBadge />

<Tldr>
Two-factor authentication (2FA) asks administrators for a code from an authenticator app, or for a passkey, after their password when they log in to the admin panel. Administrators set it up from their profile, and the Security settings can require it for selected roles or for everyone, with a grace period before accounts are locked. The feature is in beta and requires the `unstableAdminMfa` future flag.
</Tldr>

Two-factor authentication adds a second step to the admin panel login. After the password, an administrator enters a code from an authenticator app, one of their recovery codes, or approves the login with a passkey. A stolen or reused password is then not enough to log in.

Each administrator sets up two-factor authentication from their profile. Administrators with the right permissions can require it for selected roles or for everyone from <Icon name="gear-six" /> _Settings > Administration Panel > Security_, unlock accounts, and reset the two-factor authentication of a user who lost their authenticator app.

<IdentityCard>
  <IdentityCardItem icon="credit-card" title="Plan">Free feature</IdentityCardItem>
  <IdentityCardItem icon="user" title="Role & permission">None to set up your own two-factor authentication. Read & Update permissions in Roles > Settings - Security to require it.</IdentityCardItem>
  <IdentityCardItem icon="toggle-right" title="Activation">Disabled by default. Requires the `unstableAdminMfa` future flag.</IdentityCardItem>
  <IdentityCardItem icon="desktop" title="Environment">Available in both Development & Production environment</IdentityCardItem>
</IdentityCard>

:::caution Beta feature
Two-factor authentication is in beta and is only available when the `unstableAdminMfa` [future flag](/cms/configurations/features) is enabled. Its configuration, its interface, and its behavior may change before it is enabled by default.
:::

<!-- TODO: add screenshot of the two-factor authentication step of the login page (light: /img/assets/two-factor-authentication/login-code.png, dark: /img/assets/two-factor-authentication/login-code_DARK.png) -->

Two-factor authentication applies to administrators who log in to the admin panel with an email and a password. It does not apply to:

- logins through [Single Sign-On (SSO)](/cms/features/sso): the identity provider is in charge of the second factor,
- requests authenticated with [API tokens](/cms/features/api-tokens), [Admin tokens](/cms/features/admin-tokens), or [Transfer tokens](/cms/features/data-management/transfer). An Admin token cannot be used to manage two-factor authentication or the Security settings: these requests are refused,
- requests to the Content API, including end users of the [Users & Permissions](/cms/features/users-permissions) feature.

## Configuration

Two-factor authentication is enabled with a future flag in the code of your Strapi application. Once enabled, every administrator can set it up from their profile, and the requirements are configured from the admin panel.

### Prerequisites

:::prerequisites
- An encryption key must be set with `secrets.encryptionKey` in the `/config/admin` file (usually from the `ENCRYPTION_KEY` environment variable). Authenticator app secrets are stored encrypted with this key. Without it, nobody can set up two-factor authentication, and the Security settings cannot require it.
- The clock of the server must be accurate. Codes from authenticator apps are based on the current time, and a server whose clock drifts rejects valid codes.
- Passkeys require the public URL of the admin panel to be known (see [Passkeys configuration](#passkeys-configuration)). Authenticator apps, recovery codes, and trusted devices work without it.
:::

:::caution
Changing the encryption key afterwards makes every authenticator app set up with the previous key unusable. Recovery codes do not depend on the encryption key and keep working: affected administrators can log in with a recovery code, then replace their authenticator app from their profile. An administrator can also [reset their two-factor authentication](#managing-the-two-factor-authentication-of-other-users).
:::

:::tip
[Sensitive actions](#confirming-sensitive-actions) send their confirmation in the `X-Strapi-Reauth` request header. If you customize the `headers` option of the [`strapi::cors` middleware](/cms/configurations/middlewares#cors) and enable two-factor authentication, include `X-Strapi-Reauth` in the list. Otherwise these actions fail when the admin panel is served from another domain than the server. Strapi logs a warning at startup when the header is missing from a custom list.
:::

### Enabling the future flag

1. Add the `unstableAdminMfa` property to the `future` object of the `/config/features` file, and set it to `true`:

  <Tabs groupId="js-ts">
  <TabItem value="js" label="JavaScript">

  ```js title="/config/features.js"
  module.exports = ({ env }) => ({
    future: {
      unstableAdminMfa: env.bool('STRAPI_FUTURE_UNSTABLE_ADMIN_MFA', false),
    },
  });
  ```

  </TabItem>
  <TabItem value="ts" label="TypeScript">

  ```ts title="/config/features.ts"
  export default ({ env }) => ({
    future: {
      unstableAdminMfa: env.bool('STRAPI_FUTURE_UNSTABLE_ADMIN_MFA', false),
    },
  });
  ```

  </TabItem>
  </Tabs>

2. Set `STRAPI_FUTURE_UNSTABLE_ADMIN_MFA=true` in your `.env` file.
3. Rebuild the admin panel and restart the server: run `yarn build` (or `npm run build`) then `yarn start` (or `npm run start`), or restart `yarn develop` (or `npm run develop`).

:::note
The future flag is read when the admin panel is built. Changing its value requires rebuilding the admin panel.
:::

Turning the future flag off again stops asking for a second factor, but keeps what administrators have set up: authenticator apps, recovery codes, passkeys, and trusted devices are restored when the flag is turned back on.

### Admin panel configuration

**Path to configure the feature:** <Icon name="gear-six" /> _Settings > Administration Panel > Security_

The Security settings define who must use two-factor authentication, whether devices can be trusted, and whether passkeys are allowed. Viewing them requires the "Read the security settings" permission, and editing them requires the "Update the security settings" permission (see [RBAC](/cms/features/rbac#plugins-and-settings)).

<!-- TODO: add screenshot of the Security settings page (light: /img/assets/settings/settings_security.png, dark: /img/assets/settings/settings_security_DARK.png) -->

1. In the *Two-factor authentication* area, define who must set up two-factor authentication:

  | Setting name | Instructions | Default value |
  | --- | --- | --- |
  | Requirement | Choose among:<ul><li>_Not required_: administrators choose whether to set up two-factor authentication. Administrators who set it up still enter a code at login.</li><li>_Required for selected roles_: members of the roles chosen below must set it up.</li><li>_Required for everyone_: every administrator who logs in with a password must set it up.</li></ul> | Not required |
  | Require for these roles | (only with _Required for selected roles_) Choose the roles whose members must set up two-factor authentication. The number of users of each role is displayed next to its name. | - |
  | Grace period (days) | Write the number of days an administrator has to set up two-factor authentication, counted from their next login. Must be a whole number between 1 and 30. | 7 |

2. In the *Trusted devices* area, define whether administrators can skip the code on a device they trust:

  | Setting name | Instructions | Default value |
  | --- | --- | --- |
  | Allow users to trust a device after entering a code | Tick the box to display a _Trust this device_ option at login, after a code is entered. | Ticked |
  | Trust period (days) | Write the number of days a trusted device can skip the code. Must be a whole number between 1 and 90. | 30 |

3. In the *Passkeys* area, tick or untick **Allow users to log in with a passkey**. This setting is ticked by default.
4. Click on the **Save** button.

Some changes ask for a confirmation before they are saved:

- Requiring two-factor authentication for more administrators opens a confirmation window with the number of users who will be asked to set it up, and how many of them already use it.
- Lowering the protection asks you to confirm it is you (see [Confirming sensitive actions](#confirming-sensitive-actions)). Lowering the protection means requiring two-factor authentication for fewer administrators, setting a longer grace period, allowing trusted devices or setting a longer trust period, or disabling passkeys.

Disabling passkeys does not delete them. Passkeys stop being accepted at login and are kept, and they work again if passkeys are allowed again. The confirmation window displays the number of passkeys that stop being accepted, and the number of administrators who have no authenticator app: until they set one up, they can only log in with a recovery code.

:::note
- You must set up two-factor authentication on your own account before you can require it for everyone, or for a role you have.
- Two-factor authentication cannot be required while no encryption key is set (see [Prerequisites](#prerequisites)). Lowering the requirements still works.
- An administrator without a password, who only logs in with SSO, can lower the protection if they logged in less than 5 minutes ago (see [Confirming sensitive actions](#confirming-sensitive-actions)).
- Lowering the trust period shortens every existing trust immediately. Setting a longer trust period does not extend trusts granted before the change.
:::

#### Grace period and locked accounts

When two-factor authentication becomes required for an administrator who has not set it up, their grace period starts at their next login. During the grace period, a banner at the top of the admin panel shows the deadline and links to their profile.

If the grace period ends before two-factor authentication is set up, the account is locked at the next login attempt: the administrator is logged out of every device, and their password no longer logs them in. The account stays locked until an administrator unlocks it, from the admin panel or with the `admin:unlock-user-mfa` command (see [Managing the two-factor authentication of other users](#managing-the-two-factor-authentication-of-other-users)). An unlocked administrator gets a new grace period from their next login.

While an account is locked, its [Admin tokens](/cms/features/admin-tokens) stop working too. They work again once the account is unlocked.

The following administrators are never required to set up two-factor authentication:

- administrators without a password, who only log in through SSO,
- administrators with a role selected in the _Local authentication lock-out_ setting of [SSO](/cms/features/sso#admin-panel-settings), when SSO is enabled.

:::note
Logging in through SSO is never asked for a second factor, and is not blocked by a lock. A lock only applies to logging in with a password.
:::

### Code-based configuration

Two-factor authentication can be configured with the `auth.mfa` object of the `/config/admin` file. The most common settings are the following:

| Parameter | Description | Default |
| --- | --- | --- |
| `auth.mfa.enabled` | Turns two-factor authentication off when set to `false`, even with the future flag enabled. Nobody is asked for a code and nobody is locked, and what administrators have set up is kept. | `true` |
| `auth.mfa.issuer` | Name displayed for the account in authenticator apps. | The name of the application |
| `auth.mfa.webauthn.rpId` | Domain that passkeys are bound to (see [Passkeys configuration](#passkeys-configuration)). | Hostname of the admin panel URL |
| `auth.mfa.webauthn.origins` | List of origins allowed to use passkeys. | Origin of the admin panel URL |

All available parameters, such as code length or the number of recovery codes, are listed in the [admin panel configuration](/cms/configurations/admin-panel#two-factor-authentication) documentation.

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/admin.js"
module.exports = ({ env }) => ({
  // … other configuration properties
  auth: {
    secret: env('ADMIN_JWT_SECRET'),
    // highlight-start
    mfa: {
      issuer: 'My Strapi project',
    },
    // highlight-end
  },
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/admin.ts"
export default ({ env }) => ({
  // … other configuration properties
  auth: {
    secret: env('ADMIN_JWT_SECRET'),
    // highlight-start
    mfa: {
      issuer: 'My Strapi project',
    },
    // highlight-end
  },
});
```

</TabItem>
</Tabs>

:::note
The `auth.mfa` parameters are read when the server starts. Restart the server after changing them.
:::

#### Passkeys configuration

A passkey is bound to the domain of the admin panel. By default, Strapi uses the hostname and the origin of the admin panel URL, built from the [`url` parameter of the server configuration](/cms/configurations/server) and the [`url` parameter of the admin panel configuration](/cms/configurations/admin-panel#admin-panel-server):

- In development, `yarn develop` works without any additional configuration, as long as the admin panel is opened at `localhost` and not at `127.0.0.1`.
- In production, set the public URL of your application with the `url` parameter of the `/config/server` file. Without it, the admin panel URL falls back to an IP address such as `http://0.0.0.0:1337/admin`, which cannot be used for passkeys.
- On Strapi Cloud, the `url` parameter is set during deployment to the default domain of the project, so passkeys work without additional configuration. Changing the default domain, for instance to a custom domain, has the same effect as moving the admin panel to a new domain.

If no valid domain can be determined, passkeys are hidden from the admin panel, and the server logs a message naming the parameter to set. Authenticator apps, recovery codes, and trusted devices keep working.

To set the domain and origins explicitly, use the `auth.mfa.webauthn` parameters:

<Tabs groupId="js-ts">
<TabItem value="js" label="JavaScript">

```js title="/config/admin.js"
module.exports = ({ env }) => ({
  // … other configuration properties
  auth: {
    secret: env('ADMIN_JWT_SECRET'),
    // highlight-start
    mfa: {
      webauthn: {
        rpId: 'admin.example.com',
        origins: ['https://admin.example.com'],
      },
    },
    // highlight-end
  },
});
```

</TabItem>
<TabItem value="ts" label="TypeScript">

```ts title="/config/admin.ts"
export default ({ env }) => ({
  // … other configuration properties
  auth: {
    secret: env('ADMIN_JWT_SECRET'),
    // highlight-start
    mfa: {
      webauthn: {
        rpId: 'admin.example.com',
        origins: ['https://admin.example.com'],
      },
    },
    // highlight-end
  },
});
```

</TabItem>
</Tabs>

Each origin must use `https`, or be `http://localhost`, and must be the `rpId` domain or one of its subdomains.

:::caution
Passkeys only work on the domain they were created for. If the admin panel moves to a new domain, existing passkeys stop working, and administrators must add new ones. Authenticator apps and recovery codes are not affected.
:::

## Usage

**Path to use the feature:** Account name or initials (bottom left hand corner) > Profile > _Two-factor authentication_ section

Every administrator who logs in with a password manages their own two-factor authentication from the _Two-factor authentication_ section of their profile. For administrators who only log in through SSO, the section states that the identity provider manages two-factor authentication. The section is not displayed to administrators with a role selected in the _Local authentication lock-out_ setting of SSO.

<!-- TODO: add screenshot of the Two-factor authentication section of the profile (light: /img/assets/two-factor-authentication/profile-section.png, dark: /img/assets/two-factor-authentication/profile-section_DARK.png) -->

### Confirming sensitive actions

Some actions ask you to confirm it is you before they are performed, even though you are already logged in. The confirmation is displayed in the window of the action, or in a _Confirm it is you_ window. The following actions ask for it:

- setting up, replacing, or removing your authenticator app,
- generating new recovery codes,
- adding or removing a passkey,
- disabling two-factor authentication,
- changing your email or your password, when two-factor authentication is set up for your account,
- lowering the protection in the Security settings (see [Admin panel configuration](#admin-panel-configuration)),
- unlocking another administrator, resetting their two-factor authentication, or removing their passkeys, and changing their email or password (see [Managing the two-factor authentication of other users](#managing-the-two-factor-authentication-of-other-users)),
- generating a new invitation link for an administrator who has not registered yet (see [RBAC](/cms/features/rbac#regenerating-an-invitation-link)).

How you confirm depends on your account:

| Account | How to confirm |
| --- | --- |
| Two-factor authentication set up | Write a code from your authenticator app or an unused recovery code, or approve the request with a passkey on your device. Click on **Use a passkey instead** or **Use a code instead** to switch between the two. Your password is not accepted. |
| No two-factor authentication, logs in with a password | Write your password. |
| Logs in only through SSO | Nothing to write if you logged in less than 5 minutes ago. Otherwise, click on the **Sign in again** button, log in through your identity provider, and perform the action again. |

A confirmation is valid for a single action, for 90 seconds. If it expires, or if the action fails, confirm again.

:::note
If none of your two-factor methods can be used, for instance because your only factor is a passkey, passkeys are disabled, and you have no recovery code left, ask an administrator to [reset your two-factor authentication](#managing-the-two-factor-authentication-of-other-users).
:::

### Setting up two-factor authentication

Setting up two-factor authentication requires an authenticator app on a phone or a computer, such as Google Authenticator, Microsoft Authenticator, 1Password, or Bitwarden.

1. Click on the **Set up two-factor authentication** button.
2. Confirm it is you: write your current password in the textbox and click on the **Continue** button.
3. Scan the QR code with your authenticator app. If you cannot scan it, copy the _Manual key_ and enter it in your authenticator app.
4. Write the code displayed by your authenticator app in the _Authentication code_ textbox and click on the **Verify** button.
5. Save the 10 recovery codes displayed in the _Save your recovery codes_ window: click on the **Copy** or **Download** button, and store them somewhere safe.
6. Tick the **I have saved these codes somewhere safe** box and click on the **Done** button.

The status of the section becomes _Enabled_, and the number of recovery codes left is displayed. Every other device logged in to your account is logged out. The device you used stays logged in.

:::caution
Recovery codes are only displayed once. Each code can be used once, instead of a code from your authenticator app, if you lose access to it. If you lose both your authenticator app and your recovery codes, an administrator must [reset your two-factor authentication](#managing-the-two-factor-authentication-of-other-users).
:::

### Logging in with two-factor authentication

Once two-factor authentication is set up, the login takes 2 steps:

1. Write your email and password and click on the **Login** button.
2. On the _Two-factor authentication_ page, either:
   - write the code from your authenticator app, or one of your recovery codes, in the _Authentication code_ textbox and click on the **Verify** button,
   - or click on the **Use a passkey** button and approve the login on your device. This button is only displayed if you have added a passkey.

If your only factor is a passkey, the textbox accepts a recovery code.

If trusted devices are allowed in the Security settings, you can tick the _Trust this device_ box before verifying. The device then skips the code at login until the trust expires. The password is still asked at every login.

:::note
A login attempt expires after 5 minutes. After too many wrong codes, new attempts are refused for a while.
:::

### Managing recovery codes

Each recovery code can be used once. A warning is displayed in the profile when few recovery codes are left.

To replace all your recovery codes with new ones:

1. Click on the **Generate new recovery codes** button.
2. Confirm it is you (see [Confirming sensitive actions](#confirming-sensitive-actions)).
3. Save the new recovery codes, tick the **I have saved these codes somewhere safe** box, and click on the **Done** button.

Your previous recovery codes stop working as soon as the new ones are generated.

### Adding and removing passkeys

A passkey lets you approve the second step of the login with your device, for instance with Touch ID, Windows Hello, a security key, or a phone, instead of typing a code. A passkey is not a replacement for your password, which is still asked at every login. It is also not a replacement for your authenticator app: you must set up an authenticator app before adding a passkey.

The _Passkeys_ area of the profile is only displayed if passkeys are allowed in the Security settings and [configured](#passkeys-configuration) for your application. Passkeys also require the admin panel to be served over HTTPS, except on `localhost`. If passkeys are disabled in the Security settings, the profile states that your passkeys are kept and work again once passkeys are allowed again.

To add a passkey:

1. In the _Passkeys_ area, click on the **Add a passkey** button.
2. Confirm it is you with a code from your authenticator app, an unused recovery code, or a passkey you already added.
3. Write a name for the passkey, for instance "MacBook Touch ID".
4. Click on the **Add passkey** button, and approve the request on your device.

You can add up to 10 passkeys. To remove a passkey, click on the <Icon name="trash" /> button of the passkey, confirm it is you, and confirm the removal. If you have no authenticator app and remove your last passkey, two-factor authentication is disabled for your account (see [Disabling two-factor authentication](#disabling-two-factor-authentication)).

### Removing your authenticator app

If you have added at least one passkey, you can stop using your authenticator app and log in with your passkeys only:

1. Click on the **Remove authenticator app** button.
2. Confirm it is you (see [Confirming sensitive actions](#confirming-sensitive-actions)).
3. Click on the **Remove authenticator app** button of the window.

Your passkeys and recovery codes are kept. At login, approve the login with a passkey, or write a recovery code. The button is not displayed while your passkeys cannot be used to log in, for instance when passkeys are disabled in the Security settings.

To use an authenticator app again, click on the **Set up authenticator app** button and follow the same steps as for [setting up two-factor authentication](#setting-up-two-factor-authentication), except that you confirm it is you with a passkey or an unused recovery code instead of your password. Your passkeys keep working, and your recovery codes are replaced.

:::caution
If passkeys are disabled in the Security settings while your only factor is a passkey, you can only log in with a recovery code, and a warning is displayed in your profile. Set up an authenticator app to keep access to your account.
:::

### Managing trusted devices

The _Trusted devices_ area of the profile lists the devices that currently skip the code at login, with the date until which each device is trusted. It is only displayed if trusted devices are allowed in the Security settings.

- To stop trusting a device, click on its <Icon name="trash" /> button and confirm. The device asks for a code at its next login.
- To stop trusting every device, click on the **Remove all** button and confirm.

Trusted devices are also removed automatically when your password changes, when you replace your authenticator app, and when two-factor authentication is disabled or reset.

### Reviewing recent security events

The _Recent security events_ area of the profile lists the latest events of your account, such as a recovery code used to log in, a wrong code entered, a device trusted, a passkey added or removed, or a reset by an administrator. Events that happened since your last visit are marked as _New_. Click on **Mark all as seen** to clear them.

When events happen from another device, a _Security notice_ banner is also displayed at the top of the admin panel, with a link to your profile.

If an email provider is configured (see [Email](/cms/features/email)), an email is sent to the administrator when two-factor authentication is enabled, disabled, or reset on their account, and when their authenticator app is replaced or removed.

### Replacing your authenticator app

To move to a new authenticator app or a new phone, click on the **Replace authenticator** button, confirm it is you with a code from your current authenticator app, an unused recovery code, or a passkey, then follow the same steps as for [setting up two-factor authentication](#setting-up-two-factor-authentication).

Your current authenticator app keeps working until the new one is verified. Once it is verified, your recovery codes are replaced, your trusted devices are removed, and every other device logged in to your account is logged out. Your passkeys are kept.

### Disabling two-factor authentication

1. Click on the **Disable two-factor authentication** button.
2. Confirm it is you (see [Confirming sensitive actions](#confirming-sensitive-actions)).
3. Click on the **Disable two-factor authentication** button of the window.

Disabling two-factor authentication removes your authenticator app, recovery codes, passkeys, and trusted devices, and logs out every other device logged in to your account.

:::note
Two-factor authentication cannot be disabled while the Security settings require it for your account.
:::

### Changing your email or password

When two-factor authentication is set up, changing your email or your password from your profile asks for your current password, and also asks you to confirm it is you with a code from your authenticator app, an unused recovery code, or a passkey (see [Administration panel](/cms/features/admin-panel#modifying-profile-information-name-email-username)).

### Managing the two-factor authentication of other users

**Path:** <Icon name="gear-six" /> _Settings > Administration Panel > Users_

Administrators with the "Update" permission on users (see [RBAC](/cms/features/rbac#plugins-and-settings)) can see and manage the two-factor authentication of other administrators.

In the list of users, a _Two-factor_ column displays the status of each administrator: _Enabled_ or _Not set up_. When two-factor authentication is required for the administrator, a line below the status displays _Required from next login_, the number of days left in their grace period, or _Required_. The _User status_ column displays _Locked_ for a locked account.

<!-- TODO: add screenshot of the users list with the Two-factor column (light: /img/assets/users-permissions/users-list-two-factor.png, dark: /img/assets/users-permissions/users-list-two-factor_DARK.png) -->

From the edit page of an administrator, you can:

| Action | Where | Effect |
| --- | --- | --- |
| Unlock | _Details_ area, next to the account status | The administrator can log in with their password again. A new grace period starts at their next login. |
| Reset | _Two-factor authentication_ area | Removes the authenticator app, recovery codes, passkeys, and trusted devices of the administrator, and logs them out of every device. If two-factor authentication is required for them, they have to set it up again within a new grace period. |
| Remove passkeys | _Two-factor authentication_ area | Removes every passkey of the administrator. They keep their authenticator app and recovery codes. |
| Remove trusted devices | _Two-factor authentication_ area | Every device the administrator trusted asks for a code at its next login. |

These actions lower the protection of another account, so each one asks you to confirm it is you (see [Confirming sensitive actions](#confirming-sensitive-actions)). Only a Super Admin can perform these actions on another Super Admin.

Changing the email or the password of another administrator asks for your own password, if you have one (see [RBAC](/cms/features/rbac#editing-an-account)). When two-factor authentication is set up for your account, or when you only log in through SSO, it also asks you to confirm it is you.

:::tip
Unlocking and resetting are separate actions. A user who knows their password but lost their authenticator app and their recovery codes needs a **Reset**. A user whose grace period ended before they set up two-factor authentication needs an **Unlock**.
:::

The requirement itself is only set in the Security settings. The list of roles, in <Icon name="gear-six" /> _Settings > Administration Panel > Roles_, displays _Required_ in a _Two-factor_ column for each role whose members must set up two-factor authentication, and the edit page of such a role displays a notice with a link to the Security settings.

### Recovering access from the command line

If no administrator can log in, for instance because every Super Admin is locked or lost their authenticator app, use the following commands from the server where the Strapi application runs (see [CLI](/cms/cli#administration)):

- `strapi admin:unlock-user-mfa` unlocks an account locked by the two-factor authentication requirement.
- `strapi admin:reset-user-mfa` resets the two-factor authentication of an administrator.
- `strapi admin:list-users` displays a _2FA_ column with the two-factor authentication status of each administrator.

### Auditing two-factor authentication events <EnterpriseBadge /> {#auditing-two-factor-authentication-events}

With the [Audit Logs](/cms/features/audit-logs) feature, two-factor authentication events are recorded, such as two-factor authentication set up, disabled, or reset, an account locked or unlocked, a failed code, a device trusted, an authenticator app replaced or removed, a passkey added, removed, or used, and updates to the security settings.
