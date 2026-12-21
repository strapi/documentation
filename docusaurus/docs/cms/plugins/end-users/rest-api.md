---
title: End Users REST API
description: REST API reference for authentication, sessions, users and profiles with the End Users plugin.
displayed_sidebar: cmsSidebar
toc_max_heading_level: 3
tags:
- plugins
- end users
- REST API
- authentication
- API
---

# End Users REST API <BetaBadge />

<Tldr>
The End Users plugin exposes authentication endpoints under `/api/auth`, plus routes to read and update the signed-in user, their profile and their permissions. Browser apps rely on the session cookie, and other clients send the session token as a Bearer token.
</Tldr>

This page documents the REST endpoints that the [End Users plugin](/cms/plugins/end-users) adds to the Content API. The plugin uses the following base paths:

| Base path | Purpose |
| --- | --- |
| `/api/auth` | Authentication, handled by [Better Auth](https://better-auth.com) |
| `/api/users/me` | The signed-in end user |
| `/api/users/me/profile` | The profile of the signed-in end user |
| `/api/users` | End users, for roles that are granted access |
| `/api/profiles` | Profiles, for roles that are granted access |
| `/api/end-users/permissions/me` | What the caller is allowed to do |

All paths use the REST prefix, which is `/api` by default. For example, if the Strapi server runs at `http://localhost:1337`, the sign-in endpoint is `http://localhost:1337/api/auth/sign-in/email`.

:::prerequisites
The End Users plugin is installed and configured. This page does not apply to projects that use the [Users & Permissions](/cms/features/users-permissions) feature, unless the plugin runs in [compatibility mode](#users--permissions-compatibility-routes).
:::

## Authenticating requests

Once a user is signed in, requests to the Content API can be authenticated in 2 ways:

- Browser apps rely on the session cookie that the sign-in response sets. When the front end runs on an origin other than the server's, that origin must be listed in the plugin's [trusted origins](/cms/plugins/end-users#trusted-origins). Otherwise, the request is refused with a `403` and the error code `ORIGIN_NOT_TRUSTED`, and a read of `/api/auth` from that origin arrives without the cookie. Requests with no `Origin` header, and requests that send a Bearer token, are not affected.
- Native apps and other non-browser clients send the value of the `set-auth-token` response header in the `Authorization` header, as `Authorization: Bearer <session-token>`.

:::caution
Only the value of the `set-auth-token` response header works as a Bearer token. The `token` field in the JSON bodies of the `/api/auth` endpoints is the stored form of the token. It is refused when sent as a Bearer token.
:::

A native app that uses a custom scheme in a `callbackURL` or `redirectTo` value, such as `myapp://reset`, must add the scheme to the plugin's `trustedOrigins`. Otherwise, the request is refused with a `403` and the error code `INVALID_REDIRECT_URL`.

## Authentication

The authentication endpoints are served by Better Auth, so request and response bodies follow its shapes. Unless noted otherwise, endpoints accept and return JSON, and do not need a Bearer token. A successful sign-in sets the session cookie and returns the `set-auth-token` response header.

### Sign up with email and password

<Endpoint
  id="sign-up-email"
  method="POST"
  path="/api/auth/sign-up/email"
  title="Sign up with email and password"
  description="Creates an end user with an email address and a password. The user gets the default roles set in the admin panel."
  paramTitle="Body Parameters"
  params={[
    { name: 'name', type: 'string', required: true, description: 'Name of the user.' },
    { name: 'email', type: 'string', required: true, description: 'Email address of the user.' },
    { name: 'password', type: 'string', required: true, description: 'Password of the user. It must follow the password rules set in the admin panel.' },
    { name: 'image', type: 'string', required: false, description: 'URL of the profile image.' },
    { name: 'callbackURL', type: 'string', required: false, description: 'URL to redirect to from the verification email.' },
    { name: 'rememberMe', type: 'boolean', required: false, description: 'When <code>false</code>, the session is not remembered. Defaults to <code>true</code>.' },
  ]}
  codePath="/api/auth/sign-up/email"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X POST 'http://localhost:1337/api/auth/sign-up/email' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "name": "Jane Doe",
    "email": "user@example.com",
    "password": "<password>"
  }'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/auth/sign-up/email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    name: 'Jane Doe',
    email: 'user@example.com',
    password: '<password>',
  }),
});
const data = await response.json();`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        user: {
          id: 'x74detpqybxw0bn6ormua5g2',
          email: 'user@example.com',
          name: 'Jane Doe',
          image: null,
          emailVerified: false,
          createdAt: '2026-12-03T10:00:00.000Z',
          updatedAt: '2026-12-03T10:00:00.000Z',
        },
      }, null, 2),
    },
  ]}
>

Registration fields chosen in the admin panel can be sent in the same body. Any other key is refused with a `400` and the error code `FIELD_NOT_ALLOWED_AT_SIGN_UP`.

The response also includes a `token` field, which is `null` when the user is not signed in by the request. This happens when email verification is required: the user must verify the address before signing in.

When sign-up is turned off in the admin panel, the endpoint answers `403` with the error code `SIGN_UP_DISABLED`.

</Endpoint>

### Sign in with email and password

<Endpoint
  id="sign-in-email"
  method="POST"
  path="/api/auth/sign-in/email"
  title="Sign in with email and password"
  description="Signs in an end user. The response sets the session cookie and returns the session token in the set-auth-token header."
  paramTitle="Body Parameters"
  params={[
    { name: 'email', type: 'string', required: true, description: 'Email address of the user.' },
    { name: 'password', type: 'string', required: true, description: 'Password of the user.' },
    { name: 'callbackURL', type: 'string', required: false, description: 'URL to redirect to after sign-in, and for the verification email when verification is required.' },
    { name: 'rememberMe', type: 'boolean', required: false, description: 'When <code>false</code>, the session is not remembered. Defaults to <code>true</code>.' },
  ]}
  codePath="/api/auth/sign-in/email"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -i -X POST 'http://localhost:1337/api/auth/sign-in/email' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "email": "user@example.com",
    "password": "<password>"
  }'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/auth/sign-in/email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'user@example.com',
    password: '<password>',
  }),
});

// Native apps keep this value and send it as a Bearer token
const sessionToken = response.headers.get('set-auth-token');
const data = await response.json();`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        redirect: false,
        user: {
          id: 'x74detpqybxw0bn6ormua5g2',
          email: 'user@example.com',
          name: 'Jane Doe',
          emailVerified: true,
        },
      }, null, 2),
    },
  ]}
>

A wrong email address or password answers `401`. When email verification is required and the address is not verified, the endpoint answers `403` with the error code `EMAIL_NOT_VERIFIED`. Account lockout and the password policy set in the admin panel also apply.

The response body also includes a `token` field. Do not use it as a Bearer token: use the `set-auth-token` response header instead.

</Endpoint>

### Sign in with username

<Endpoint
  id="sign-in-username"
  method="POST"
  path="/api/auth/sign-in/username"
  title="Sign in with username"
  description="Signs in an end user with a username and a password. The Username method must be turned on in the admin panel."
  paramTitle="Body Parameters"
  params={[
    { name: 'username', type: 'string', required: true, description: 'Username of the user.' },
    { name: 'password', type: 'string', required: true, description: 'Password of the user.' },
    { name: 'callbackURL', type: 'string', required: false, description: 'URL to redirect to after sign-in.' },
    { name: 'rememberMe', type: 'boolean', required: false, description: 'When <code>false</code>, the session is not remembered.' },
  ]}
  codePath="/api/auth/sign-in/username"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -i -X POST 'http://localhost:1337/api/auth/sign-in/username' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "username": "janedoe",
    "password": "<password>"
  }'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/auth/sign-in/username', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ username: 'janedoe', password: '<password>' }),
});
const data = await response.json();`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        redirect: false,
        user: {
          id: 'x74detpqybxw0bn6ormua5g2',
          email: 'user@example.com',
          name: 'Jane Doe',
        },
      }, null, 2),
    },
  ]}
/>

### Get the current session

<Endpoint
  id="get-session"
  method="GET"
  path="/api/auth/get-session"
  title="Get the current session"
  description="Returns the session and the user of the caller. The endpoint also accepts POST requests."
  paramTitle="Query Parameters"
  params={[
    { name: 'disableCookieCache', type: 'boolean', required: false, description: 'Reads the session from the database instead of the cookie cache.' },
    { name: 'disableRefresh', type: 'boolean', required: false, description: 'Does not extend the session.' },
  ]}
  codePath="/api/auth/get-session"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl 'http://localhost:1337/api/auth/get-session' \\
  -H 'Authorization: Bearer <session-token>'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/auth/get-session', {
  credentials: 'include',
});
const session = await response.json();`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        session: {
          id: 'e8a1l0c2yv5t4hfbm7n3qkzr',
          userId: 'x74detpqybxw0bn6ormua5g2',
          expiresAt: '2026-12-10T10:00:00.000Z',
        },
        user: {
          id: 'x74detpqybxw0bn6ormua5g2',
          email: 'user@example.com',
          name: 'Jane Doe',
          emailVerified: true,
        },
      }, null, 2),
    },
    {
      status: 200,
      statusText: 'OK (signed out)',
      body: 'null',
    },
  ]}
>

When the caller is signed out, or the session ended, the endpoint answers `200` with the body `null`, not `401`.

</Endpoint>

### Sign out

<Endpoint
  id="sign-out"
  method="POST"
  path="/api/auth/sign-out"
  title="Sign out"
  description="Ends the current session."
  paramTitle="Body Parameters"
  params={[
    { name: 'callbackURL', type: 'string', required: false, description: 'URL to redirect to after the sign-out at the identity provider.' },
    { name: 'disableRedirect', type: 'boolean', required: false, description: 'Returns the identity provider sign-out URL without redirecting.' },
    { name: 'state', type: 'string', required: false, description: 'State to pass to the identity provider sign-out endpoint.' },
  ]}
  codePath="/api/auth/sign-out"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X POST 'http://localhost:1337/api/auth/sign-out' \\
  -H 'Authorization: Bearer <session-token>'`,
    },
    {
      label: 'JavaScript',
      code: `await fetch('http://localhost:1337/api/auth/sign-out', {
  method: 'POST',
  credentials: 'include',
});`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({ success: true }, null, 2),
    },
  ]}
/>

### Request a password reset

<Endpoint
  id="request-password-reset"
  method="POST"
  path="/api/auth/request-password-reset"
  title="Request a password reset"
  description="Sends a password reset email. The endpoint answers the same way whether or not the address has an account."
  paramTitle="Body Parameters"
  params={[
    { name: 'email', type: 'string', required: true, description: 'Email address of the user.' },
    { name: 'redirectTo', type: 'string', required: false, description: 'URL of the page that handles the reset. It must be on a <a href="/cms/plugins/end-users#trusted-origins">trusted origin</a>. The emailed link sends the user there with a <code>token</code> query parameter, or an <code>error</code> query parameter when the token is not valid.' },
  ]}
  codePath="/api/auth/request-password-reset"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X POST 'http://localhost:1337/api/auth/request-password-reset' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "email": "user@example.com",
    "redirectTo": "https://app.example.com/reset-password"
  }'`,
    },
    {
      label: 'JavaScript',
      code: `await fetch('http://localhost:1337/api/auth/request-password-reset', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    redirectTo: 'https://app.example.com/reset-password',
  }),
});`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        status: true,
        message: 'If this email exists in our system, check your email for the reset link',
      }, null, 2),
    },
  ]}
/>

### Reset the password

<Endpoint
  id="reset-password"
  method="POST"
  path="/api/auth/reset-password"
  title="Reset the password"
  description="Sets a new password with the token from the password reset email. The user's other sessions are ended."
  paramTitle="Body Parameters"
  params={[
    { name: 'newPassword', type: 'string', required: true, description: 'The new password. It must follow the password rules set in the admin panel.' },
    { name: 'token', type: 'string', required: true, description: 'The token from the reset link. It can also be sent as a <code>token</code> query parameter.' },
  ]}
  codePath="/api/auth/reset-password"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X POST 'http://localhost:1337/api/auth/reset-password' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "newPassword": "<new-password>",
    "token": "<reset-token>"
  }'`,
    },
    {
      label: 'JavaScript',
      code: `await fetch('http://localhost:1337/api/auth/reset-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ newPassword: '<new-password>', token: '<reset-token>' }),
});`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({ status: true }, null, 2),
    },
  ]}
/>

### Change the password

<Endpoint
  id="change-password"
  method="POST"
  path="/api/auth/change-password"
  title="Change the password"
  description="Changes the password of the signed-in user. The user's other sessions are ended."
  paramTitle="Body Parameters"
  params={[
    { name: 'currentPassword', type: 'string', required: true, description: 'The current password.' },
    { name: 'newPassword', type: 'string', required: true, description: 'The new password.' },
    { name: 'revokeOtherSessions', type: 'boolean', required: false, description: 'Ends the other sessions of the user.' },
  ]}
  codePath="/api/auth/change-password"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X POST 'http://localhost:1337/api/auth/change-password' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer <session-token>' \\
  -d '{
    "currentPassword": "<current-password>",
    "newPassword": "<new-password>"
  }'`,
    },
    {
      label: 'JavaScript',
      code: `await fetch('http://localhost:1337/api/auth/change-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    currentPassword: '<current-password>',
    newPassword: '<new-password>',
  }),
});`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        user: {
          id: 'x74detpqybxw0bn6ormua5g2',
          email: 'user@example.com',
          name: 'Jane Doe',
        },
      }, null, 2),
    },
  ]}
/>

### Change the email address

<Endpoint
  id="change-email"
  method="POST"
  path="/api/auth/change-email"
  title="Change the email address"
  description="Starts an email address change for the signed-in user. The change takes 2 confirmations: the current address approves first, then the new address confirms."
  paramTitle="Body Parameters"
  params={[
    { name: 'newEmail', type: 'string', required: true, description: 'The new email address.' },
    { name: 'callbackURL', type: 'string', required: false, description: 'URL to redirect to after the email link is used.' },
  ]}
  codePath="/api/auth/change-email"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X POST 'http://localhost:1337/api/auth/change-email' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer <session-token>' \\
  -d '{ "newEmail": "new-address@example.com" }'`,
    },
    {
      label: 'JavaScript',
      code: `await fetch('http://localhost:1337/api/auth/change-email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ newEmail: 'new-address@example.com' }),
});`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({ status: true }, null, 2),
    },
  ]}
>

A user whose current address is not verified is refused with the error code `CURRENT_EMAIL_NOT_VERIFIED`. A user with two-factor authentication needs a session that passed the second factor. When the change completes, the user's other sessions are ended.

An administrator can let unverified users change their email address with the **Let unverified users change their email** setting. The new address then confirms the change and nobody approves it from the old address.

</Endpoint>

### Send a verification email

<Endpoint
  id="send-verification-email"
  method="POST"
  path="/api/auth/send-verification-email"
  title="Send a verification email"
  description="Sends an email with a link that verifies the address."
  paramTitle="Body Parameters"
  params={[
    { name: 'email', type: 'string', required: true, description: 'The address to verify.' },
    { name: 'callbackURL', type: 'string', required: false, description: 'URL to redirect to after the address is verified.' },
  ]}
  codePath="/api/auth/send-verification-email"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X POST 'http://localhost:1337/api/auth/send-verification-email' \\
  -H 'Content-Type: application/json' \\
  -d '{ "email": "user@example.com" }'`,
    },
    {
      label: 'JavaScript',
      code: `await fetch('http://localhost:1337/api/auth/send-verification-email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'user@example.com' }),
});`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({ status: true }, null, 2),
    },
  ]}
/>

### Verify an email address

<Endpoint
  id="verify-email"
  method="GET"
  path="/api/auth/verify-email"
  title="Verify an email address"
  description="Verifies an address with the token from the verification email. The emailed link points to this endpoint. A token is valid for 24 hours and works once; a second use is refused as an invalid token. The link that confirms a change of address signs the user in when it is opened with no session, unless the user has two-factor authentication on: the answer is then the second-factor challenge described under Two-factor authentication on the plugin page, and no session is made."
  paramTitle="Query Parameters"
  params={[
    { name: 'token', type: 'string', required: true, description: 'The token from the verification email.' },
    { name: 'callbackURL', type: 'string', required: false, description: 'URL to redirect to afterwards. When the token is not valid, the redirect carries an <code>error</code> query parameter.' },
  ]}
  codePath="/api/auth/verify-email?token=<verification-token>"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl 'http://localhost:1337/api/auth/verify-email?token=<verification-token>'`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        status: true,
        user: {
          id: 'x74detpqybxw0bn6ormua5g2',
          email: 'user@example.com',
          emailVerified: true,
        },
      }, null, 2),
    },
  ]}
/>

### Sign in with a provider

<Endpoint
  id="sign-in-social"
  method="POST"
  path="/api/auth/sign-in/social"
  title="Sign in with a provider"
  description="Starts a sign-in with a provider that is configured in the admin panel or in the plugin configuration. The provider can be a built-in provider, a preset or a custom OpenID Connect provider."
  paramTitle="Body Parameters"
  params={[
    { name: 'provider', type: 'string', required: true, description: 'Identifier of the provider, for example <code>github</code>.' },
    { name: 'callbackURL', type: 'string', required: false, description: 'URL to redirect to after the user signs in. It must be on a <a href="/cms/plugins/end-users#trusted-origins">trusted origin</a>.' },
    { name: 'newUserCallbackURL', type: 'string', required: false, description: 'URL to redirect to when the sign-in creates a user.' },
    { name: 'errorCallbackURL', type: 'string', required: false, description: 'URL to redirect to when an error happens.' },
    { name: 'disableRedirect', type: 'boolean', required: false, description: 'Returns the provider URL without redirecting, so the client can handle the redirect itself.' },
    { name: 'scopes', type: 'string[]', required: false, description: 'Scopes to request from the provider. They override the default scopes.' },
    { name: 'requestSignUp', type: 'boolean', required: false, description: 'Explicitly requests a sign-up.' },
    { name: 'loginHint', type: 'string', required: false, description: 'Login hint to send to the provider.' },
  ]}
  codePath="/api/auth/sign-in/social"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X POST 'http://localhost:1337/api/auth/sign-in/social' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "provider": "github",
    "callbackURL": "https://app.example.com/welcome",
    "disableRedirect": true
  }'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/auth/sign-in/social', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    provider: 'github',
    callbackURL: 'https://app.example.com/welcome',
    disableRedirect: true,
  }),
});
const { url } = await response.json();
window.location.assign(url);`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        url: 'https://github.com/login/oauth/authorize?client_id=<client-id>',
        redirect: false,
      }, null, 2),
    },
  ]}
>

The provider sends the user back to a callback URL on the Strapi server. Register this redirect URI with the provider:

```
<server.url origin><REST prefix>/auth/callback/<providerId>
```

For example, the redirect URI of a provider with the identifier `github` is `https://api.example.com/api/auth/callback/github`. The callback endpoint, `/api/auth/callback/:id`, accepts GET and POST requests.

</Endpoint>

## Other built-in endpoints

Better Auth serves the following endpoints for every project. Their request and response bodies follow Better Auth's own shapes. They all sit under `/api/auth`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/list-sessions` | List the sessions of the signed-in user |
| POST | `/revoke-session` | End one session |
| POST | `/revoke-sessions` | End all sessions |
| POST | `/revoke-other-sessions` | End all sessions except the current one |
| POST | `/update-session` | Update the current session |
| POST | `/update-user` | Update the signed-in user |
| GET | `/list-accounts` | List the sign-in methods linked to the user |
| GET | `/account-info` | Read a linked account |
| POST | `/link-social` | Link a provider to the signed-in user |
| POST | `/unlink-account` | Unlink a sign-in method, except the last one |
| POST | `/get-access-token` | Read the access token that a provider returned |
| POST | `/refresh-token` | Refresh the token of a provider |
| POST | `/is-username-available` | Check whether a username is free |
| GET | `/ok` | Health check |
| GET | `/error` | Error page |
| POST | `/two-factor/enable` | Start two-factor enrollment |
| POST | `/two-factor/get-totp-uri` | Get the URI for an authenticator app |
| POST | `/two-factor/generate-backup-codes` | Generate backup codes |
| POST | `/two-factor/verify-totp` | Complete a sign-in with an authenticator code |
| POST | `/two-factor/send-otp` | Send a one-time code by email |
| POST | `/two-factor/verify-otp` | Complete a sign-in with an emailed code |
| POST | `/two-factor/verify-backup-code` | Complete a sign-in with a backup code |
| POST | `/two-factor/disable` | Turn off two-factor authentication |

Some endpoints deserve a note:

- `/delete-user` and `/delete-user/callback` answer `404`, unless the project turns on `user.deleteUser.enabled` through `defineAuth`.
- The `/two-factor/enable`, `/two-factor/get-totp-uri` and `/two-factor/generate-backup-codes` endpoints answer `404` when **Two-factor authentication** is turned off in the sign-in settings. The verify and disable endpoints stay available.

### Endpoints that are always blocked

The plugin refuses the following requests in every project:

- Every path that starts with `/admin`, which are the endpoints of Better Auth's `admin` plugin, such as banning or impersonating users. Administrators manage end users from the admin panel.
- `/verify-password`.

## Optional sign-in methods

Other sign-in methods come from Better Auth plugins. Add the plugin to the `auth.plugins` option with `defineAuth`, as described in [Adding Better Auth plugins](/cms/plugins/end-users#adding-better-auth-plugins). Import the plugin from `@strapi/plugin-end-users/auth/plugins`, and the passkey plugin from `@strapi/plugin-end-users/auth/passkey`.

Without the plugin, its endpoints answer `404`. The magic link, email one-time code and passkey methods also have a **Sign-in method** toggle in the admin panel. An endpoint of a method that is turned off answers `404` from the next request.

A user with two-factor authentication on is asked for the second factor after the magic link, emailed code and texted code sign-ins, and after a passkey that did not verify the user. The answer is `{ "twoFactorRedirect": true, "twoFactorMethods": ["totp", "otp"] }` with the `two_factor` cookie and no session. When a magic link that carries a `callbackURL` is opened, the answer is a redirect to that `callbackURL` with `twoFactorRedirect=true` added to its query string, so the front end can show the code prompt and finish with `/api/auth/two-factor/verify-totp`, `verify-otp` or `verify-backup-code`.

A user whose email address is not verified loses their password account and every other session when they sign in with a magic link or an emailed or texted code. Better Auth does this as a protection against pre-account takeover, and marks the address as verified.

All paths in the following table sit under `/api/auth`:

| Plugin | Method and path | Notes |
| --- | --- | --- |
| `magicLink` | POST `/sign-in/magic-link`<br />GET `/magic-link/verify` | Sends the link with the `end-users.magic-link` email template. |
| `emailOTP` | POST `/email-otp/send-verification-otp`<br />POST `/email-otp/check-verification-otp`<br />POST `/email-otp/verify-email`<br />POST `/sign-in/email-otp`<br />POST `/email-otp/request-password-reset`<br />POST `/forget-password/email-otp`<br />POST `/email-otp/reset-password`<br />POST `/email-otp/request-email-change`<br />POST `/email-otp/change-email` | Sends the code with the `end-users.email-otp` email template. |
| `phoneNumber` | POST `/sign-in/phone-number`<br />POST `/phone-number/send-otp`<br />POST `/phone-number/verify`<br />POST `/phone-number/request-password-reset`<br />POST `/phone-number/reset-password` | The project supplies the function that sends the code. |
| `passkey` | GET `/passkey/generate-register-options`<br />GET `/passkey/generate-authenticate-options`<br />GET `/passkey/list-user-passkeys`<br />POST `/passkey/verify-registration`<br />POST `/passkey/verify-authentication`<br />POST `/passkey/delete-passkey`<br />POST `/passkey/update-passkey` | The sign-in itself is `/passkey/verify-authentication`. |
| `anonymous` | POST `/sign-in/anonymous`<br />POST `/delete-anonymous-user` | Gives the default roles to anyone who asks. |
| `jwt` | GET `/token` | |
| `oneTap` | POST `/one-tap/callback` | |
| `multiSession` | GET `/multi-session/list-device-sessions`<br />POST `/multi-session/set-active`<br />POST `/multi-session/revoke` | |
| `oneTimeToken` | GET `/one-time-token/generate`<br />POST `/one-time-token/verify` | |
| `openAPI` | GET `/open-api/generate-schema` | |
| `captcha` | None | Guards requests of other endpoints. |
| `haveIBeenPwned` | None | Rejects breached passwords. |

:::caution
Add `anonymous()` only if every visitor should get a user and a session. The anonymous sign-in creates a user without any credential, and that user gets the default roles, so keep the default roles limited to what a visitor may do.
:::

## Users and profiles

The following endpoints read and update the signed-in end user. They need a session, sent as a cookie or as a Bearer token. They answer with `Cache-Control: private, no-store`. A role needs the matching permission, and the **Authenticated** role has the `me` permissions by default.

### Get the signed-in user

<Endpoint
  id="get-me"
  method="GET"
  path="/api/users/me"
  title="Get the signed-in user"
  description="Returns the end user of the current session. The fields and populate query parameters apply, and filters are ignored."
  paramTitle="Query Parameters"
  params={[
    { name: 'fields', type: 'string[]', required: false, description: 'Fields to return.' },
    { name: 'populate', type: 'string or object', required: false, description: 'Relations to populate, for example <code>roles</code>. Reading a role needs a <code>plugin::end-users.role.find</code> permission.' },
  ]}
  codePath="/api/users/me"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl 'http://localhost:1337/api/users/me' \\
  -H 'Authorization: Bearer <session-token>'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/users/me', {
  headers: { Authorization: 'Bearer <session-token>' },
});
const { data } = await response.json();`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        data: {
          documentId: 'x74detpqybxw0bn6ormua5g2',
          email: 'user@example.com',
          emailVerified: true,
        },
        meta: {},
      }, null, 2),
    },
  ]}
/>

### Get the profile of the signed-in user

<Endpoint
  id="get-me-profile"
  method="GET"
  path="/api/users/me/profile"
  title="Get the profile of the signed-in user"
  description="Returns the profile of the caller. A profile holds the custom fields that the project adds to the plugin's profile content-type. The role needs the plugin::end-users.me.findProfile permission."
  paramTitle="Query Parameters"
  params={[
    { name: 'fields', type: 'string[]', required: false, description: 'Fields to return.' },
    { name: 'populate', type: 'string or object', required: false, description: 'Relations to populate.' },
  ]}
  codePath="/api/users/me/profile"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl 'http://localhost:1337/api/users/me/profile' \\
  -H 'Authorization: Bearer <session-token>'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/users/me/profile', {
  headers: { Authorization: 'Bearer <session-token>' },
});
const { data } = await response.json();`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        data: {
          documentId: 'k3b9fqxw2zjv8m4tn6ypd1ha',
          displayName: 'Jane',
        },
        meta: {},
      }, null, 2),
    },
    {
      status: 404,
      statusText: 'Not Found',
      body: JSON.stringify({
        error: { status: 404, name: 'NotFoundError', message: 'Profile not found' },
      }, null, 2),
    },
  ]}
>

In the example, `displayName` stands for a custom field that the project added to the profile content-type.

</Endpoint>

### Update the profile of the signed-in user

<Endpoint
  id="update-me-profile"
  method="PUT"
  path="/api/users/me/profile"
  title="Update the profile of the signed-in user"
  description="Updates the profile of the caller. The field rules and conditions of the role's profile update permission apply. The role needs the plugin::end-users.me.updateProfile permission and a profile update permission."
  paramTitle="Body Parameters"
  params={[
    { name: 'data', type: 'object', required: true, description: 'The fields to update.' },
  ]}
  codePath="/api/users/me/profile"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl -X PUT 'http://localhost:1337/api/users/me/profile' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer <session-token>' \\
  -d '{ "data": { "displayName": "Jane D." } }'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/users/me/profile', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer <session-token>',
  },
  body: JSON.stringify({ data: { displayName: 'Jane D.' } }),
});
const { data } = await response.json();`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        data: {
          documentId: 'k3b9fqxw2zjv8m4tn6ypd1ha',
          displayName: 'Jane D.',
        },
        meta: {},
      }, null, 2),
    },
  ]}
/>

### Get the permissions of the caller

<Endpoint
  id="get-my-permissions"
  method="GET"
  path="/api/end-users/permissions/me"
  title="Get the permissions of the caller"
  description="Returns the roles of the caller and what they are allowed to do. The endpoint also works for requests that are not signed in, which get the Public role. It needs no permission, and answers 403 to an API token."
  codePath="/api/end-users/permissions/me"
  codeTabs={[
    {
      label: 'cURL',
      code: `curl 'http://localhost:1337/api/end-users/permissions/me' \\
  -H 'Authorization: Bearer <session-token>'`,
    },
    {
      label: 'JavaScript',
      code: `const response = await fetch('http://localhost:1337/api/end-users/permissions/me', {
  headers: { Authorization: 'Bearer <session-token>' },
});
const { data } = await response.json();`,
    },
  ]}
  responses={[
    {
      status: 200,
      statusText: 'OK',
      body: JSON.stringify({
        data: {
          roles: [
            { documentId: 'p6s2mrw9gd0c7hyxk4abj5ne', name: 'Authenticated', type: 'authenticated' },
          ],
        },
      }, null, 2),
    },
  ]}
>

The `data` object holds the `roles` of the caller, each with its `documentId`, `name` and `type`, next to a description of the permissions that the roles grant.

</Endpoint>

### Core user and profile routes

The plugin also registers the core routes of the end user and profile content-types. A role can use them only when the matching permission is granted in **Settings > End users > Roles**. No role gets the user permissions by default.

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/api/users` | `plugin::end-users.user.find` |
| GET | `/api/users/:id` | `plugin::end-users.user.findOne` |
| POST | `/api/users` | `plugin::end-users.user.create` |
| PUT | `/api/users/:id` | `plugin::end-users.user.update` |
| DELETE | `/api/users/:id` | `plugin::end-users.user.delete` |
| GET | `/api/profiles` | `plugin::end-users.profile.find` |
| GET | `/api/profiles/:id` | `plugin::end-users.profile.findOne` |
| PUT | `/api/profiles/:id` | `plugin::end-users.profile.update` |

The following rules apply to these routes:

- `:id` is the `documentId` of the entry.
- A request that updates a user cannot write the fields that the authentication engine owns. It is refused with a `400`.
- Deleting a user also deletes their profile, sessions and linked accounts.
- A `POST` or a `DELETE` request to `/api/profiles` is refused unless it is made together with the user, because every end user has exactly one profile.
- No `/api/roles` route exists. Roles are readable through the `roles` relation of a user, with a `plugin::end-users.role.find` permission.

## Errors and responses

The Content API strategy and the `/api/auth` endpoints answer errors in different shapes. The following table lists what a client gets back:

| Request | Answer |
| --- | --- |
| Content API, a token that names no live session | `401`, `error.name` is `UnauthorizedError`, the message is `Invalid credentials`, with no code. |
| Content API, no token | `403` with `error.name` set to `ForbiddenError` when the Public role is not granted the action. |
| Content API, the user's role requires two-factor authentication and the session did not pass it | `403`, `error.name` is `PolicyError`, `error.details.code` is `TWO_FACTOR_REQUIRED`. |
| Content API, a user who turned two-factor authentication on holds an old Users & Permissions token | `403`, `error.name` is `PolicyError`, `error.details.code` is `TWO_FACTOR_REQUIRED`. |
| Content API, a banned user | `403`, `error.name` is `PolicyError`, `error.details.code` is `USER_BANNED`. |
| Content API, email verification is required and not done | `403`, `error.name` is `PolicyError`, `error.details.code` is `EMAIL_NOT_VERIFIED`. |
| Content API, the cookie is sent from an origin that is not trusted | `403`, `error.name` is `PolicyError`, `error.details.code` is `ORIGIN_NOT_TRUSTED`. |
| `GET /api/auth/get-session`, signed out or the session ended | `200` with the body `null`. |
| `/api/auth/*`, too many requests | `429` with the body `{ "message": "Too many requests. Please try again later." }` and an `X-Retry-After` header that counts seconds. |
| Users & Permissions compatibility routes, too many requests | `429` in Strapi's error format, with `error.name` set to `RateLimitError`. |
| `/api/auth/*`, any other refusal | Better Auth's own status, with a body that holds `code` and `message`. |

A session ends when it expires, when the user signs out, when the user signs it out from another device, when an administrator signs the user out, or when the user is banned. It also ends, for every session but the one that made the change, when the user changes their password or email address. A client cannot tell these cases apart: every one answers `401`.

### Rate limits

The rate limits of the `/api/auth` endpoints are turned on in every environment. Unless the project changes it with the `rateLimit` configuration, the global limit is 100 requests per 10 seconds, counted by client address. The Content API has no rate limit of its own.

When the server runs behind a reverse proxy, set `server.proxy` and `maxIpsCount` in `config/server.ts`. Otherwise, the limits count the address of the proxy, or an address that the client chooses.

## Users & Permissions compatibility routes

When the plugin runs with `compat.usersPermissions: true`, it also serves the routes of the Users & Permissions feature, so existing front ends keep working while they move to the End Users endpoints. These routes exist only while compatibility mode is on. See [Running in compatibility mode](/cms/plugins/end-users/migrating-from-users-permissions#running-in-compatibility-mode) for how to turn it on.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/local` | Sign in with `identifier` and `password`. Answers with `jwt` and `user`. |
| POST | `/api/auth/local/register` | Register with `username`, `email` and `password`. Answers with `jwt` and `user`, or only `user` when email confirmation is required. |
| POST | `/api/auth/refresh` | Exchange a refresh token for a new one. A refresh token works once, and is a different value from the `jwt`: with `compat.refresh.httpOnly` it is only in the cookie. Refreshing never extends a session past `session.maxSessionLifespan`. |
| POST | `/api/auth/logout` | Sign the session out. The refresh cookie is cleared in every case. If the session could not be ended, the answer is a `500` error and not a success. |
| GET | `/api/auth/sessions` | List the sessions of the caller. |
| DELETE | `/api/auth/sessions/:sessionId` | Sign one session out. |
| GET | `/api/auth/:provider/callback` | Exchange a provider sign-in for `jwt` and `user`. |
| POST | `/api/auth/forgot-password` | Send a reset email. Answers `{ "ok": true }` for any address. |
| POST | `/api/auth/reset-password` | Reset the password with `code`, `password` and `passwordConfirmation`. Answers with `jwt` and `user`. |
| POST | `/api/auth/change-password` | Change the password with `currentPassword`, `password` and `passwordConfirmation`. Answers with `jwt` and `user`. |
| GET | `/api/auth/email-confirmation` | Confirm an address with the `confirmation` query parameter, then redirect. |
| POST | `/api/auth/send-email-confirmation` | Send a confirmation email. Answers `{ "email": "...", "sent": true }` for any address. |
| GET | `/api/connect/:provider` | Redirect to the provider. |
| GET | `/api/connect/:provider/callback` | Receive the provider's answer, then redirect to the front end. |
| GET | `/api/users/count` | Return the number of users, as a bare number. |

In compatibility mode, the following changes also apply:

- The `/api/users` routes answer in the Users & Permissions shapes: a list is a bare array and numeric ids are accepted.
- The redirect URI of a provider becomes `<server.url origin><REST prefix>/connect/<providerId>/callback`.
- The sign-in and registration routes are limited to 5 requests per 60 seconds, and the forgot-password and email-confirmation routes to 3 requests per 60 seconds. The `rateLimit` configuration replaces these defaults.
- The `jwt` value that these routes return works as a Bearer token.
