---
name: inki-screenshots
description: "Update the admin panel screenshots of a strapi/documentation PR: builds the documented strapi/strapi PR locally, recaptures the affected screenshots in light and dark mode, adds new ones where the new UI has none, fixes the text that describes them, and pushes everything to the docs PR. Use when asked to update, recapture or add the screenshots of a strapi/documentation PR."
argument-hint: "<strapi/documentation PR: number or URL>"
user-invocable: true
---

# /inki-screenshots: update the screenshots of a docs PR

Typical use: the self-healing system opened a docs PR for a strapi/strapi PR that changes the admin panel, and the docs PR does not touch screenshots. This skill builds that strapi/strapi PR locally, captures the new UI with a headless browser, and pushes the screenshots to the docs PR.

Do the whole job without asking for validation along the way: pick the screenshots, capture them, update the page text, commit and push, then report what you did. Stop and ask only when a step below says so.

Run every command from the root of a strapi/documentation clone, unless a step says otherwise.

## Rules that always apply

- **Headless browsers only.** Never open a visible browser window.
- **The admin email is `kai.doe@example.com`.** It shows in the user menu and the users list, so it ends up in the screenshots. Never use a real address.
- **Never print, copy or write an Enterprise license.** Ask for the path of a license file and pass it with `STRAPI_LICENSE="$(cat <file>)"`.
- **Never commit anything in the strapi/strapi clone.** The demo app lives in a worktree that is never pushed.
- Only change the pages that hold the screenshots you capture.

## Step 1: Find the strapi/strapi PR

Read the docs PR: `gh pr view <num> --repo strapi/documentation --json number,title,body,headRefName,headRepository,headRepositoryOwner,files`.

Find the strapi/strapi PR it documents in the body, as a URL or a short reference:

```bash
gh pr view <num> --repo strapi/documentation --json body --jq '.body' | grep -oE 'strapi/strapi(/pull/|#)[0-9]+' | grep -oE '[0-9]+$' | sort -u
```

- No reference: ask the user for the strapi/strapi PR number.
- Several references: use the one that changes the admin panel (`packages/core/admin`, `packages/core/content-manager`, `packages/core/*/admin`, `packages/plugins/*/admin`). Ask if more than one does.

Get the commit to build: the merge commit if the PR is merged, its head otherwise.

```bash
gh pr view <code-num> --repo strapi/strapi --json state,mergeCommit,headRefOid,files --jq '{state, merge: .mergeCommit.oid, head: .headRefOid}'
```

## Step 2: Build the app

### Locate the strapi/strapi clone

Use `$STRAPI_REPO` if it is set. Otherwise ask the user for the path of their strapi/strapi clone. Check it with `git -C "$STRAPI_REPO" remote get-url origin` (it must point to strapi/strapi).

### Create or reuse the worktree

The worktree is kept between runs, so a second run on the same commit skips the build.

```bash
SHA=<commit from Step 1>
WT="$HOME/.inki/screenshots/strapi-${SHA:0:10}"
if [ ! -d "$WT" ]; then
  git -C "$STRAPI_REPO" fetch origin "$SHA" || git -C "$STRAPI_REPO" fetch origin "pull/<code-num>/head"
  git -C "$STRAPI_REPO" worktree add --detach "$WT" "$SHA"
fi
```

Remove worktrees older than the current one under `~/.inki/screenshots/` (`git -C "$STRAPI_REPO" worktree remove --force <dir>`): each one holds a full `node_modules`.

### Add the demo app

Skip this section if `$WT/examples/docs-demo/.tmp/data.db` exists.

The demo app is the official example app (Article, Author, Category, About, Global), the same data as the interactive demos. Its template is in the monorepo. Created inside `examples/`, it is a Yarn workspace, so it runs on the `@strapi/*` packages of the checkout, which hold the new UI.

1. Copy the template: `/bin/cp -R "$WT/packages/cli/create-strapi-app/templates/example-js" "$WT/examples/docs-demo"` (the full path skips shell aliases such as `cp -i`).
2. In `examples/docs-demo/package.json`, set `"name": "docs-demo"`, `"private": true`, `"version": "0.0.0"`, `"strapi": { "uuid": "docs-demo" }`, and add to `dependencies`:
   - `@strapi/strapi`, `@strapi/plugin-users-permissions` and `@strapi/plugin-documentation`, all `"workspace:*"`;
   - `better-sqlite3`, `react`, `react-dom`, `react-router-dom` and `styled-components`, at the versions `examples/getstarted/package.json` uses.
3. Write `examples/docs-demo/.env` from `.env.example`, with `PORT=1338` and a random value (`openssl rand -base64 16`) for each secret, `APP_KEYS` taking two of them separated by a comma.
4. Apply the demo configuration of the interactive demos (`claude-plugins/inki/skills/inki-interactive-demo/scripts/setup-demo-app.js` is the reference):
   - In `src/api/article/content-types/article/schema.json`, set `pluginOptions.i18n.localized: true` on the content-type and on `title`, `description`, `slug`, `cover`, `blocks`, `author` and `category`.
   - In `config/admin.js`, add `rateLimit: { enabled: false }`.
   - Write `src/admin/app.js`: `export default { config: { locales: ['fr', 'de'] }, bootstrap() {} };`.

### Install and build

Yarn refuses to run a script before the first install, so `yarn setup` does not work on a fresh worktree. Run, from `$WT`:

```bash
yarn install
yarn build --skip-nx-cache
```

Always skip the Nx cache. The `build:code` and `build:types` targets write to the same `dist` folder, so restoring them from a cache that another checkout of the clone filled can delete the type declarations, and the build then fails with `TS7016: Could not find a declaration file`. The build takes about 2 minutes. Check both exit codes: never pipe these commands.

Adding `examples/docs-demo` changes `yarn.lock` in the worktree. That is expected: nothing in the worktree is ever committed.

### Seed and start

```bash
cd "$WT/examples/docs-demo"
mkdir -p .tmp
[ -f .tmp/seeded ] || { yarn seed:example && touch .tmp/seeded; }
yarn develop   # in the background, keep the log
```

Stop it later by its port, never with `pkill -f <path>`, which can match your own shell: `lsof -nP -tiTCP:1338 -sTCP:LISTEN | xargs kill`.

Add `STRAPI_LICENSE="$(cat <license file>)"` before `yarn develop` when a screenshot shows an Enterprise feature (Releases, Review Workflows, Content History, SSO, audit logs…). Check it with `curl -s http://localhost:1338/admin/project-type` (`isEE: true`).

Wait until `curl -s -o /dev/null -w '%{http_code}' http://localhost:1338/admin` returns `200`, then create the admin through the API. The admin panel redirects to the registration form after the page loads, so filling the form is unreliable:

```bash
curl -s -X POST http://localhost:1338/admin/register-admin -H 'Content-Type: application/json' \
  -d '{"firstname":"Kai","lastname":"Doe","email":"kai.doe@example.com","password":"YourPassw0rd"}'
```

An error saying an admin already exists is fine on a second run.

## Step 3: Pick the screenshots

Work in a worktree of the docs PR, never in the user's checkout. `gh pr checkout` names the local branch after the PR branch and tracks it, so the push in Step 6 lands on the docs PR:

```bash
DOCS_WT="$HOME/.inki/screenshots/docs-pr-<num>"
git fetch origin main
git worktree add --detach "$DOCS_WT" origin/main
(cd "$DOCS_WT" && gh pr checkout <num>)
```

If `gh pr checkout` fails because the PR branch is already checked out somewhere else, tell the user where and stop.

Then decide what to capture, from the strapi/strapi diff (`gh pr diff <code-num> --repo strapi/strapi`) and the docs PR diff (`gh pr diff <num> --repo strapi/documentation`).

**Pages to look at:** the pages the docs PR changes, plus the pages that document the UI the strapi/strapi PR changes (search `docusaurus/docs/cms/` for the UI labels the diff adds, removes or renames).

**Existing screenshots to recapture:** on those pages, list every `<ThemedImage>` and every Markdown image under `/img/assets/` (skip `interactive-demos/` and `.gif` files). Open each light image and recapture it when it shows something the strapi/strapi PR changes: a label, a button, a field, a layout, a menu entry.

**New screenshots to add:** the default is none. Good documentation does not illustrate every action, and a page made of screenshots is harder to read and to keep up to date. Add a new screenshot only when all of these are true:

1. It shows a screen, not an action: a new page, panel, modal or settings page that the reader has to find or recognize. Never a step of a procedure, a click, a button, a field, a menu entry or a renamed label: the text covers those.
2. The text alone is not enough. If a sentence such as "Click **Settings** > **Media Library**" gets the reader to the right place, do not add an image.
3. Nothing on the page already shows this screen, neither a screenshot nor an interactive demo. If one does, update it instead.
4. It is the only new screenshot for this page in this run.

Recaptures of existing screenshots do not count toward this limit: they are updates, not additions. Keep a list of every candidate you did not add, with the condition it failed, for the report.

**UI that only shows under some conditions:** some changes are invisible in a stock app because they appear only when a plugin, a configuration or a license sets something (a flag in an API response, a feature flag, a custom field, an Enterprise feature). Add the smallest temporary code to the demo app that triggers it, for example a `strapi.server.use` middleware in the `register()` function of `examples/docs-demo/src/index.js` that sets the flag on a few seeded items. Check the result with `curl`, use realistic texts (they show in the screenshot), and remove the code in Step 7 so the kept worktree stays clean.

If nothing needs a screenshot, say so in the report, run Step 7, and stop.

## Step 4: Capture

`playwright-core` is a dependency of the strapi/strapi monorepo (its end-to-end tests use it): require it from `$WT/node_modules/playwright-core`. If the launch fails with `Executable doesn't exist`, first look for a Chromium already installed (`ls -d ~/Library/Caches/ms-playwright/chromium-*/chrome-mac*/*.app/Contents/MacOS/*` on macOS) and pass it as `executablePath`. Run `npx playwright install chromium` from `$WT` only if none exists.

Write a small Node script in a scratch folder outside both repositories, and capture each screenshot like this:

- **Browser:** `chromium.launch({ headless: true })`, then one new context per theme with `deviceScaleFactor: 2`. For the viewport, match the old image: a full-screen screenshot `W` pixels wide was taken with a viewport `W / 2` wide (`sips -g pixelWidth -g pixelHeight <file>` on macOS). Use `1800 x 1125` for a new screenshot (a 3600 x 2250 image, like the recent full-screen screenshots).
- **Before any page loads**, with `context.addInitScript`, set two `localStorage` keys:
  - `STRAPI_GUIDED_TOUR` to `{"tours":{},"enabled":false,"hidden":true,"completedActions":[]}`, or the guided tour overlay greys out the interface;
  - `STRAPI_THEME` to `light`, then `dark` in the second context.
- **Log in** on `/admin/auth/login` with the admin from Step 2, and wait until the URL leaves `/auth/`.
- **Reach the screen** shown in the screenshot: go to the URL, click what opens the panel, modal or dropdown, and wait for a text of the screen to be visible. Close any announcement banner first (the Media Library shows one, for instance). The first load can take longer while Vite optimizes dependencies and reloads the page.
- **Frame it like the old screenshot.** Look at the old image: full screen, a region, or one element. For a region or an element, take `locator.boundingBox()` of the elements it covers and pass a `clip` to `page.screenshot()`, with the same margin as the old image. For a tooltip, take the box of `[data-radix-popper-content-wrapper]`: `getByRole('tooltip')` matches a 1x1 hidden node. For a new screenshot, show the new element with enough context to locate it in the interface, and no more.
- **Highlights:** when the old screenshot frames an element with a colored rectangle, draw the same one before capturing, around the same element, with an injected style: `outline: 3px solid <color>; outline-offset: 4px; border-radius: 4px`. Read the color from the old image (`#a46aff` on the Content Manager screenshots). Add no highlight that the old screenshot did not have, and none on new screenshots unless the page text points the reader to one element.
- **Save** a PNG for each theme, in the docs PR worktree:
  - existing screenshot: overwrite the files the page already uses, light and dark;
  - new screenshot: `docusaurus/static/img/assets/<area>/<descriptive-name>.png` and `<descriptive-name>_DARK.png`, where `<area>` is the folder the other images of the page use, or, on a page with no images, the folder of the feature page that documents this UI (`media-library/`, for instance).

Then open every image you saved, light and dark, and check that it shows what the page says, with no loading spinner, toast, guided tour overlay, or open tooltip (unless the tooltip is what the screenshot documents). Capture again until it does.

## Step 5: Update the pages

The text and the images must agree. For each screenshot you captured:

- **Text that describes the old screenshot:** rewrite it to describe the new one. Content-type names, entry titles, field names, button labels, the number of items in a list: if the sentence names something visible in the old image that the new image shows differently, the sentence changes. The demo data replaces old example data (a "Restaurant" collection type becomes "Article", Media Library folders that the demo app does not have disappear, and so on).
- **`alt` text:** update it when it no longer describes the image.
- **New screenshot:** add it where the page describes the element, with the component the page already uses for its images:

  ```mdx
  <ThemedImage
    alt="<what the image shows>"
    sources={{
      light: '/img/assets/<area>/<name>.png',
      dark: '/img/assets/<area>/<name>_DARK.png',
    }}
  />
  ```

  If the page has no `ThemedImage` yet, check that it is imported the way other pages import it.
- Remove an image file only when no page uses it anymore: `grep -rn "<file name>" docusaurus/docs` must return nothing.

Never use em dashes, and never name a button or field that the interface does not display.

## Step 6: Commit and push

From the docs PR worktree, check the result with the same tools as any docs change:

1. Run `claude-plugins/inki/skills/inki-scripts/style-lint.sh <page>` on each changed page, and fix what it reports in the lines you changed. It exits with code 2 when it only has warnings: a long-sentence warning on a table row is not a failure.
2. Commit with `/inki-commit` from `$DOCS_WT` (one commit, for example `Update <feature> screenshots for strapi/strapi#<code-num>`). It pushes the branch on its own; if it did not, push with `/inki-push`. Check that `git -C "$DOCS_WT" status -sb` shows the branch in sync with the docs PR branch on origin.

If the push is refused (a docs PR from a fork, or no write access), do not create a new branch or PR: report it, and tell the user the worktree path so they can push themselves.

## Step 7: Clean up and report

1. Stop the Strapi app you started (`lsof -nP -tiTCP:1338 -sTCP:LISTEN | xargs kill`), and remove any temporary code you added to the demo app in Step 3.
2. Remove the docs PR worktree and its local branch: `git worktree remove "$DOCS_WT"`, then `git branch -D <PR branch>` unless the user had that branch before the run.
3. Keep the strapi/strapi worktree: the next run on the same commit reuses it.

Report in a few lines:

- the strapi/strapi PR and the commit the screenshots come from;
- the screenshots recaptured, the screenshots added, and the pages whose text changed, with what changed;
- the new screenshots you considered and did not add, each with the condition from Step 3 it failed;
- the commit pushed to the docs PR, or why nothing was pushed.
