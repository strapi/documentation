# Inki Changelog


## 2026-12-14

### Changed

- The skills are also linked into `.github/skills/`, the project skills folder that the default GitHub Copilot agent in VS Code reads.

## 2026-11-13

### Changed

- Any agent can now use Inki without installing anything. The skills are linked into `.claude/skills/`, `.agents/skills/`, and `.cursor/skills/`, and the review agents into `.claude/agents/`, so Claude Code, Codex, Cursor, and other agents that read these folders discover them in every clone and worktree. `link-skills.sh` creates the links and checks them with `--check`.
- Every skill and agent is renamed with an `inki-` prefix (`/inki-review`, `inki-style-checker`…) to avoid collisions with other skills in flat folders. As a Claude Code plugin, they are now called `/inki:inki-<skill>`.
- `references/` moved to the `inki-references` skill, `scripts/` to the `inki-scripts` skill, and `skills/_shared/` to `inki-references/shared/`. Each holds a short `SKILL.md` that says what is inside. Skills cite them as `../inki-references/…`, a path that works from every linked folder. Agents keep `${CLAUDE_PLUGIN_ROOT}`, which Claude Code replaces with the plugin path in a plugin install, and fall back to `claude-plugins/inki` from the repository root when it is left as is (project agents in `.claude/agents/`, other tools).
- The project settings no longer enable the Inki plugin, so Claude Code does not load every skill twice in this repository. The marketplace stays registered for users who install the plugin to use Inki elsewhere.
- The Cursor rules in `.cursor/rules/` are removed. They were hand-made copies of the prompts that had drifted from them (missing the callout-scale rules, pointing to `agents/` paths that no longer exist), and Cursor now loads the Inki skills from `.cursor/skills/`.

## 2026-11-10

### Added

- `/inki:inki-interactive-demo <demo-id>`, the first special command (outside the four families, run by a maintainer only, never started by Claude on its own): creates or updates an interactive demo from a plain-text description of its steps (`docusaurus/interactive-demos/<id>/description.md`). It finds the UI elements in a running Strapi demo app with `explore.js`, writes the YAML scenario and its setup, captures the demo twice, checks the screens, and reports deviations from the description.
- `style-lint.sh` flags an admonition title that contains markup (inline code, bold, italic, a link, a tag) with the `admonition-title-markup` error. Such a title renders glued to the default label (for example "CautionDraft & Publish"). `:::callout` has no default label and is not checked.

## 2026-10-16

### Added

- `templates/components/troubleshooting.md`: every Troubleshooting section uses the heading `## <Icon name="bug" /> Troubleshooting`, one introductory sentence, then a bulleted list with the symptom in bold, then the cause, then the fix. The guide and plugin templates, their authoring guides, and the outline checker now apply it, and the style checker no longer flags the bold symptom lead-in.
- `templates/components/options-table.md`: any table of configuration options or parameters must include a `Type` column and a `Required` column. The configuration and plugin templates, their authoring guides, and the outline checker now apply it.

## Unversioned (since 2026-10-16)

### Changed

- Inki no longer declares a `version` in `plugin.json`. Claude Code now derives the version from the commit of the plugin directory, so every merged change to Inki reaches installed copies without a manual bump. The pinned `0.2.3` had held every install at its June state for 13 later commits.
- The `strapi-documentation` marketplace now has `"autoUpdate": true` in the repository's `.claude/settings.json`. Claude Code refreshes it after the first message of a session and offers `/reload-plugins` when Inki changed. This applies once the repository folder is trusted.
- Entries below this one keep their version numbers for history. New changes are listed by date.

## v0.2.3 (2026-06-17)

### Changed

- `/inki:review --fix` now applies every **actionable** finding across all six checks (code, coherence, pitfalls, outline, UX, and style), not only the style auto-fixes. A finding is applied only when it has a single unambiguous correction; judgment calls stay suggestions and are never force-applied. Without `--non-interactive`, review shows each round's diff and confirms before writing (the human-content guard, since a bare review often runs on pre-existing human-authored content).
- The review→fix→re-review loop now lives in `/inki:review`, controlled by a new `--max-review-fix-rounds <N>` flag (alias `--fix-rounds <N>`), default 1 (single pass). `/inki:document` no longer implements its own loop: it delegates to `/inki:review`, passing the round cap through (its own default stays 3). This removes the previous double-loop and keeps the loop logic in one place.
- On `/inki:document`, the round-cap flag `--fix-rounds` (its original name) is now an alias of the canonical `--max-review-fix-rounds`.

## v0.2.2 (2026-06-16)

### Changed

- The autonomy flag is now canonically named `--non-interactive` across every skill that takes it (`/inki:document`, `/inki:review`, `/inki:write`, `/inki:outline`, `/inki:submit`, `/inki:pr-fix`, `/inki:pitfalls-add`). The previous name `--auto-approve` is kept as an alias, along with `--auto`, `--yes`, `-y`, and `--no-questions-asked`. The rename makes the flag's effect self-evident: it suppresses confirmation prompts (asks no questions); it does not, on its own, change what gets written.
- `/inki:review` documentation now spells out the two independent flags: `--non-interactive` runs the review silently (report only, no questions), `--fix` applies the auto-fixable findings, and `--non-interactive --fix` does both. Omitting both prompts, reports, and changes nothing.

## v0.2.1 (2026-06-16)

### Changed

- Orchestrator skills (`/inki:submit`, `/inki:document`, `/inki:review`) now state as a hard rule that they must run each step by **invoking the named sub-skill**, never by re-implementing it with raw `git` / `gh` commands or inline logic. Re-implementing a step by hand silently drops behavior the sub-skill owns (for example, the `/inki:pr` Vercel preview link). `--non-interactive` removes confirmation prompts but does not authorize bypassing a sub-skill.
- `/inki:pr`: when a PR changes no page under `docusaurus/docs/` (for example a `repo/` PR touching only `claude-plugins/`, config, or tooling), the Vercel preview link is now omitted rather than pointing at a non-existent page.

## v0.2.0 (2026-06-16)

### Added

- `/inki:document [--non-interactive] [--max-review-fix-rounds <N>] <subject>` skill: end-to-end orchestrator chaining all four families (research → write → review → submit) for a single subject. Gated between each phase by default; `--non-interactive` chains without pauses and runs a review-fix loop (review → apply fixes → re-review, up to `--max-review-fix-rounds` iterations, default 3). Stops if research finds the subject is already documented (no duplicate pages). The `<subject>` is flexible: keywords, a Notion page URL, a Linear issue, a PDF (path or URL), a local file, or pasted text.
- `references/subject-resolver.md`: centralized resolution of a *subject to document* into a normalized brief (keywords, a Strapi code PR, Notion, Linear, PDF, local file, pasted content). Distinct from `target-resolver.md`, which resolves an existing file *to review*. Consumed by `/inki:document`. A `strapi/strapi` or `strapi/cloud` PR (given as a URL, `owner/repo number`, a bare number, or prose) is routed through `/inki:route` into a brief; a bare number prompts for the repo; a `strapi/documentation` PR is redirected to `/inki:review`; a PR on any other repo stops (not documented on docs.strapi.io).
- `/inki:pitfalls-add [--non-interactive] <pitfall>` skill: adds a new, source-verified entry to the known-pitfalls catalog. The writing counterpart to the read-only `pitfalls-checker` agent (which stays read-only and only suggests running this skill).
- Run logging: every run writes a verbose Markdown report tree to `~/.inki/logs/<YYYY-MM-DD-slug>/` with one subdirectory per phase (research/write/review/submit), including each reviewer agent's raw report by default. Overridable with `--log-dir <path>` or the `INKI_LOG_DIR` env var; never written inside the worked-on repo (`.inki/` is also gitignored as a safety net). `--no-log` disables it; `--short-log` trims to the consolidated per-phase reports. Centralized in `references/logging.md`.
- `agents/` layer: six read-only review subagents (`style-checker`, `outline-checker`, `ux-analyzer`, `code-verifier`, `coherence-checker`, `pitfalls-checker`), each with a write-excluding tool allowlist and a model tier matched to its task (opus for code/coherence/UX, sonnet for outline/pitfalls, haiku for style).
- `references/STYLE_GUIDE.pdf`: the authoritative Strapi style guide, synced from the repo root. Wired into the `style-checker` agent for formatting and capitalization judgment.
- `COMMANDS.md`: a per-command reference (every skill, its description, and its argument signature), curated (not auto-generated) and mirroring each skill's frontmatter. Linked from the README.
- `--help` / `-h` support on the skills that take flags (`document`, `review`, `submit`, `write`, `outline`, `pr-fix`, `pitfalls-add`): prints the command's usage and stops, per `references/help.md`. (Claude Code has no built-in `--help`; each skill handles it.)
- `/inki:pr-fix <action>` skill, with `action` being `title`, `description`, or `body` (alias of `description`). Replaces the previous separate `pr-title-fix`, `pr-description-fix`, and `pr-body-fix` skills.
- `--non-interactive` non-interactive auto mode (with `--auto-approve`, `--auto`, `--yes`, `-y`, `--no-questions-asked` kept as aliases) on `/inki:document`, `/inki:pr-fix`, `/inki:review`, `/inki:submit`, `/inki:write`, and `/inki:outline`. Skips confirmation prompts so the skills can be chained or scripted.
- `--include-old` flag on `/inki:pr-fix`: when no PR IDs are listed, include open PRs older than 30 days. By default, stale PRs are excluded to avoid bumping them with a title/description change notification.
- Safety bracket on `--non-interactive` mode: when `--non-interactive` is used without explicit PR IDs, the skill presents a batch-review prompt (`y` / `n` / `s <PR#>` to skip individual items) before applying any edit.
- URL parsing across skills: `/inki:pr-fix`, `/inki:route`, and `/inki:review` accept bare PR numbers (`3204`), hashed numbers (`#3204`), full URLs (`https://github.com/.../pull/3204`), and URLs with sub-paths (`/files`, `/commits`).
- `references/target-resolver.md`: centralized target resolution for `/inki:review`. The skill now accepts a path, a directory, a bare markdown filename, a GitHub PR, a `docs.strapi.io` URL, pasted Markdown content, or no argument (changed files on the current branch).
- `scripts/main-worktree.sh` helper: create or destroy a detached `origin/main` worktree, used by `/inki:review` for docs.strapi.io URL resolution.
- `scripts/pr-worktree.sh` helper: create or destroy a PR-checkout worktree, used by `/inki:review` for PR-scope reviews.
- `scripts/style-lint.sh` migrated into the plugin (previously at the repo root). Wired into `/inki:style-check`. Added acronyms: JWKS, OIDC, JWE, JWS.
- Notation legend in the README to explain skill argument placeholders (`<arg>`, `[arg]`, etc.).

### Changed

- Renamed the first family from "Discover" to "Research" to align with the standard writer workflow (research → write → review → publish). The orchestrator slash command changed from `/inki:discover` to `/inki:research`. Sub-skills (`/inki:exists`, `/inki:coverage`) are unchanged.
- `/inki:route` now covers both repos published to docs.strapi.io: `strapi/strapi` (routes to `docs/cms/`) and `strapi/cloud` (routes to `docs/cloud/`). Previously it was hardcoded to `strapi/strapi`. A PR on any other repo is reported as not documented.
- `/inki:review` now accepts more target types (path, directory, bare filename, PR, docs.strapi.io URL, pasted content, or no argument). Target resolution is centralized in `references/target-resolver.md`.
- `/inki:review` resolves a `docs.strapi.io` URL against the published `origin/main` source in a temporary worktree (never a stale working copy or a destructive pull), keeping coherence-check and code-verify fully functional, and flags local uncommitted changes that were excluded.
- `/inki:pr-fix description` (PR description rewrite): build the Vercel preview link from the bot comment when available (real host, including hash for long branch names), with the branch slug as a fallback for brand-new PRs. Verify the link returns HTTP 200 before publishing.
- PR recency filter on `/inki:pr-fix`: switched from `updatedAt` to `createdAt` so bot-bumped PRs are not incorrectly classified as recently active.
- Hardened `_shared/push-rules.md` and `_shared/pr-rules.md` to apply to forks (removed restrictive working-dir check on git skills) and to make the "Do not" lists explicit (each item now starts with "Do not").
- Read `git-rules.md` from `references/` instead of the repo root, so the plugin is autonomous.
- Removed references to private `strapi-docs-product-merger` repo from the plugin. Inki is now self-contained.
- Rewrote orphan `agents/...` paths in migrated prompts and authoring guides to use `inki/references/` consistently.

### Fixed

- `plugin.json` author field: expect object schema (`{ name }`), not string.
- Pitfalls catalog clarification: `known-pitfalls.md` is a reference catalog, not a prompt; the `pitfalls-check` skill loads it as data.
- `code-verify` and `coverage` skills: document the Strapi codebase prerequisite (path to a local clone or fallback to GitHub fetch).

## v0.1.0 (2026-05-22)

### Added

- Plugin scaffolding (`.claude-plugin/plugin.json`, README, CHANGELOG).
- Self-hosted marketplace manifest at `.claude-plugin/marketplace.json`.
- Research family: `/inki:research`, `/inki:exists`, `/inki:route`, `/inki:coverage`.
- Write family: `/inki:write`, `/inki:outline`, `/inki:draft`.
- Review family: `/inki:review`, `/inki:style-check`, `/inki:outline-check`, `/inki:outline-ux-analyzer`, `/inki:code-verify`, `/inki:coherence-check`, `/inki:pitfalls-check`.
- Submit family: `/inki:submit`, `/inki:branch`, `/inki:commit`, `/inki:push`, `/inki:pr`, `/inki:pr-fix <title|description|body>`.
- 1-way root → plugin sync GitHub Action with drift guard.
- Migration of prompts, templates, and authoring guides into `claude-plugins/inki/references/`.
- Pointer README at the previous location for backward discoverability.
