---
title: Documentation release notes
description: Learn what has changed with each version of the Strapi 5 documentation, with links to GitHub pull requests for more information.
toc_max_heading_level: 2
custom_edit_url: null
---

<div className="release-notes-page">

This page lists all the Strapi Docs version numbers and their corresponding updates.

<details>
<summary><Icon name="graduation-cap" /> Strapi Docs version numbers explained:</summary>

The **Strapi Documentation** (Strapi Docs) at [docs.strapi.io](https://docs.strapi.io) **always documents the latest version of Strapi (CMS and Cloud) products**.

Since Strapi Docs version 5.0.0, the **docs' version number is independent from the Strapi product version**. Thus, the version numbers of <ExternalLink to="https://github.com/strapi/documentation" text="strapi/documentation"/> and <ExternalLink to="https://github.com/strapi/strapi" text="strapi/strapi"/> may differ.

Strapi Docs now follow the **<ExternalLink to="https://semver.org/" text="semantic versioning"/>** philosophy, but adapted to docs:

- **Major version** (6.0.0, 7.0.0…): A **significant rewrite** of the docs (content or framework). This may impact the user experience, redesign the site, or break old links (redirections are handled, but broken links can be <ExternalLink to="https://github.com/strapi/documentation/issues/new/choose" text="reported"/>).
- **Minor version** (5.1.0, 5.2.0…): **New Strapi features** or improvements to the docs framework (e.g., new components or tools).
- **Patch version** (5.1.1, 5.1.2…): **Content updates**, including improvement or extension of existing pages, code examples fixes, and typos.

New versions (minor or patch) are generally released weekly, on Wednesdays.
<br/>

</details>



_Reminder: Version numbers on this page are for the Strapi Docs package. The latest Strapi CMS version is [5.68.0](https://github.com/strapi/strapi/releases/tag/v5.68.0)._

## 7.12.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### Repository
- [Enable Christmas Mode](https://github.com/strapi/documentation/pull/3817)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Fix the testing guide harness so it doesn't use the development database](https://github.com/strapi/documentation/pull/3831)
- [Fix the SQLite, SSL and env() database configuration examples](https://github.com/strapi/documentation/pull/3830)
- [Fix policy examples that stop the server or never run](https://github.com/strapi/documentation/pull/3828)
- [Fix the Users & Permissions reference for roles, users, and the JWT secret](https://github.com/strapi/documentation/pull/3827)
- [Document the Media Library item badges API](https://github.com/strapi/documentation/pull/3824)
- [Document the Release details column hook](https://github.com/strapi/documentation/pull/3823)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Keep the assets folder when re-creating an import archive](https://github.com/strapi/documentation/pull/3829)
- [Fix the Strapi type import in the TypeScript testing example](https://github.com/strapi/documentation/pull/3826)
- [Document disabled review stages in the stage select](https://github.com/strapi/documentation/pull/3825)
- [Fix Heroku deploy link to point to the community site](https://github.com/strapi/documentation/pull/3822)
- [Document Media Library file form extensions](https://github.com/strapi/documentation/pull/3819)
- [Explain how to republish an entry to include its draft relations](https://github.com/strapi/documentation/pull/3811)
- [Document automatic non-interactive mode for coding agents](https://github.com/strapi/documentation/pull/3810)
- [Add Node.js example for upload entry files](https://github.com/strapi/documentation/pull/3808)

#### Repository
- [Keep answer table rows readable on hover in AI popup](https://github.com/strapi/documentation/pull/3832)
- [[test] Add blank line at end of CONTRIBUTING.md](https://github.com/strapi/documentation/pull/3816)
- [Modify absence notice settings and messages](https://github.com/strapi/documentation/pull/3815)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/Chickenboi1188" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/88686941?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="Chickenboi1188"/>
</a>
<a href="https://github.com/Lucastrombini567" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/97818604?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="Lucastrombini567"/>
</a>
<a href="https://github.com/nilesh271080-hash" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/238213237?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="nilesh271080-hash"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/wenayy" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/178035525?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="wenayy"/>
</a>
</div>
<br/>
<br/>




## 7.11.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Add a page on how Strapi uses an Amazon S3 bucket](https://github.com/strapi/documentation/pull/3786)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Add the Unstable badge to sections that document unstable_ APIs](https://github.com/strapi/documentation/pull/3804)
- [Document Releases list column and filter extension hooks](https://github.com/strapi/documentation/pull/3798)
- [Document release form field extensions and the copyOf prop](https://github.com/strapi/documentation/pull/3797)
- [Document plugin extensions for releases: read-only, groups, and injection zones](https://github.com/strapi/documentation/pull/3795)
- [Document plugin injection zones on Review Workflows settings pages](https://github.com/strapi/documentation/pull/3794)
- [Document GraphQL enum value renaming for reserved words](https://github.com/strapi/documentation/pull/3789)
- [Add upload-folder form extensions and Save as copy details](https://github.com/strapi/documentation/pull/3788)
- [Document file replacement and upload permission scope in REST upload docs](https://github.com/strapi/documentation/pull/3782)
- [Document replace options for Media Library upload providers](https://github.com/strapi/documentation/pull/3781)
- [Document clearing the admin panel's cached data on context change](https://github.com/strapi/documentation/pull/3780)
- [Add defineApp for the src/index app entry](https://github.com/strapi/documentation/pull/3759)
- [Document the Media Library Usage status filter (future flag)](https://github.com/strapi/documentation/pull/3737)

#### Repository
- [Add an UnstableBadge for experimental unstable_ APIs](https://github.com/strapi/documentation/pull/3802)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Rename the Media Library folder forms heading in admin form extensions](https://github.com/strapi/documentation/pull/3806)
- [Clarify server entry file extensions and export resolution](https://github.com/strapi/documentation/pull/3800)
- [Update review workflows stage permissions and workflow settings](https://github.com/strapi/documentation/pull/3799)
- [Clarify how relations given by id map to draft or published status](https://github.com/strapi/documentation/pull/3796)
- [Document inline middleware function entries in the loading order](https://github.com/strapi/documentation/pull/3772)
- [Clarify multipart file order in the Upload files endpoint](https://github.com/strapi/documentation/pull/3771)

#### Cloud
- [Add replace options to actionOptions examples on the Cloud upload page](https://github.com/strapi/documentation/pull/3785)

#### Repository
- [Update the Review Workflows panel screenshots for Strapi 5.67](https://github.com/strapi/documentation/pull/3807)
- [Place UnstableBadge below headings in the Inki badge guidance](https://github.com/strapi/documentation/pull/3805)
- [Flag broken parallel headings as warnings in the Inki outline check](https://github.com/strapi/documentation/pull/3801)
- [Make Inki mandatory for agents working on the documentation](https://github.com/strapi/documentation/pull/3790)
- [Add a generic AddonBadge component](https://github.com/strapi/documentation/pull/3787)
- [Add the Inki official logo to the Inki README](https://github.com/strapi/documentation/pull/3784)
- [Keep the New badge on pages added by sweep and chore pull requests](https://github.com/strapi/documentation/pull/3783)
- [Ignore local .worktrees folder](https://github.com/strapi/documentation/pull/3778)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/mathildeleg" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/82765709?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="mathildeleg"/>
</a>
<a href="https://github.com/nclsndr" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/5462986?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="nclsndr"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
</div>
<br/>
<br/>




## 7.10.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Document main navigation extension APIs for plugins](https://github.com/strapi/documentation/pull/3765)
- [Add admin and server references and a guide for form extensions](https://github.com/strapi/documentation/pull/3754)
- [Add a Media Library extensions page for plugins](https://github.com/strapi/documentation/pull/3753)


### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document selecting the attributes of populated media fields in the Document Service](https://github.com/strapi/documentation/pull/3767)
- [Revert the admin password policy docs until strapi/strapi#27998 ships](https://github.com/strapi/documentation/pull/3762)
- [Document the unstable_addReadOnlyReasons admin form extensions API](https://github.com/strapi/documentation/pull/3760)
- [Document draft refusals in Document Service delete() and discardDraft()](https://github.com/strapi/documentation/pull/3755)
- [Document discardDraft refusing draft-only documents and locales](https://github.com/strapi/documentation/pull/3752)
- [Document bulk publish column and selection label hooks](https://github.com/strapi/documentation/pull/3750)
- [Align the Upload plugin sizeLimit with maxFileSize in the proxy guides](https://github.com/strapi/documentation/pull/3745)
- [Fix and complete the Media Library max file size section](https://github.com/strapi/documentation/pull/3744)
- [Document the responseStatus route field for OpenAPI generation](https://github.com/strapi/documentation/pull/3736)
- [Document creating the first admin with create-strapi-app flags](https://github.com/strapi/documentation/pull/3770)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Prefix the Settings list and Media Library extensions titles with Admin Panel API](https://github.com/strapi/documentation/pull/3776)
- [Link the Enterprise support plans page from the Community and support page](https://github.com/strapi/documentation/pull/3764)
- [Document the dynamic zone unknown component boot error](https://github.com/strapi/documentation/pull/3743)
- [Clarify REST pagination query string handling](https://github.com/strapi/documentation/pull/3741)
- [Update Content History screenshots](https://github.com/strapi/documentation/pull/3740)
- [Clarify role type and description constraints in the REST API docs](https://github.com/strapi/documentation/pull/3735)
- [Document address object and recipient list support for `send()`](https://github.com/strapi/documentation/pull/3734)
- [Document Content History recording Content API writes](https://github.com/strapi/documentation/pull/3725)
- [Document the admin users count across instances](https://github.com/strapi/documentation/pull/3724)

#### Repository
- [List only the screenshots of changed sections in the self-healing comment](https://github.com/strapi/documentation/pull/3769)
- [Add an Inki skill to update the screenshots of a docs PR](https://github.com/strapi/documentation/pull/3758)
- [Let Inki detect existing docs PRs before documenting a strapi/strapi PR](https://github.com/strapi/documentation/pull/3757)
- [Route up to 10 PRs per self-healing run](https://github.com/strapi/documentation/pull/3742)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/Adzouz" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/3693028?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="Adzouz"/>
</a>
<a href="https://github.com/mariekirsch" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/63100752?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="mariekirsch"/>
</a>
<a href="https://github.com/nclsndr" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/5462986?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="nclsndr"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
</div>
<br/>
<br/>




## 7.9.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Add Settings list columns and filters hooks](https://github.com/strapi/documentation/pull/3731)

#### Repository
- [Make Inki skills discoverable by any agent](https://github.com/strapi/documentation/pull/3700)
- [Improve docs.strapi.io readiness for AI agents](https://github.com/strapi/documentation/pull/3630)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document the unstable_addRequestHeaders admin panel API](https://github.com/strapi/documentation/pull/3723)
- [Fix server lifecycle phase statements in CMS docs](https://github.com/strapi/documentation/pull/3720)
- [Document Media Library folders in the REST and GraphQL APIs](https://github.com/strapi/documentation/pull/3718)
- [Remove Strapi Cloud login and Growth trial from create-strapi-app docs](https://github.com/strapi/documentation/pull/3716)
- [Fix REST deep filtering note: media fields and components can be filtered](https://github.com/strapi/documentation/pull/3715)
- [Document the GraphQL read-only folder queries](https://github.com/strapi/documentation/pull/3711)
- [Document connect/disconnect delta behavior for media fields](https://github.com/strapi/documentation/pull/3685)
- [Add read-only folder browse endpoints to REST API documentation](https://github.com/strapi/documentation/pull/3682)

#### Repository
- [Split llms.txt into a section index and per-section llms.txt files](https://github.com/strapi/documentation/pull/3733)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Remove the Growth free trial credits from the Strapi AI credits snippet](https://github.com/strapi/documentation/pull/3732)
- [Clarify that delete ignores status in Document Service locale docs](https://github.com/strapi/documentation/pull/3730)
- [Document MCP server writes as a Content History source](https://github.com/strapi/documentation/pull/3727)
- [Document folder-scoped search in the Media Library](https://github.com/strapi/documentation/pull/3722)
- [Document the mobile folder breadcrumb in the Media Library](https://github.com/strapi/documentation/pull/3721)
- [Document the --interactive flag and automatic non-interactive mode in create-strapi-app](https://github.com/strapi/documentation/pull/3719)
- [Document strictRelations configuration option](https://github.com/strapi/documentation/pull/3717)
- [Document the upload size limit error codes](https://github.com/strapi/documentation/pull/3714)
- [Add fragment-only link support to Blocks editor documentation](https://github.com/strapi/documentation/pull/3713)
- [Add Content History version source and author documentation](https://github.com/strapi/documentation/pull/3712)
- [Update default Releases sort order and label clarity](https://github.com/strapi/documentation/pull/3710)
- [Fix dead links in the CAS and Instagram provider pages](https://github.com/strapi/documentation/pull/3708)
- [Document how live preview tracks decoded fields without data-strapi-source](https://github.com/strapi/documentation/pull/3703)
- [Document the develop --open and --no-open flags](https://github.com/strapi/documentation/pull/3702)
- [Note that empty --dbfile falls back to default .tmp/data.db](https://github.com/strapi/documentation/pull/3701)
- [Document filter operand validation on the REST API filters page](https://github.com/strapi/documentation/pull/3699)
- [Document the owner requirement for inverse-side relations](https://github.com/strapi/documentation/pull/3696)
- [Document strict boolean validation for $null and $notNull filters](https://github.com/strapi/documentation/pull/3695)
- [Document validation of object operands on scalar filters](https://github.com/strapi/documentation/pull/3694)
- [Document validation of object-shaped $or and $and operands](https://github.com/strapi/documentation/pull/3693)
- [Add Strapi upgrade banner documentation to admin panel features](https://github.com/strapi/documentation/pull/3683)

#### Repository
- [Steer PR titles away from the generic "Document" verb](https://github.com/strapi/documentation/pull/3729)
- [Stop the milestone workflow from creating a milestone per PR](https://github.com/strapi/documentation/pull/3728)
- [Declare the docs as a content site for is-agentic.com](https://github.com/strapi/documentation/pull/3707)
- [Generate Markdown twins for generated-index category pages](https://github.com/strapi/documentation/pull/3706)
- [Serve the Markdown 404 to agents requesting a missing .md URL](https://github.com/strapi/documentation/pull/3704)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/Adzouz" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/3693028?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="Adzouz"/>
</a>
<a href="https://github.com/cache-your-dreams" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/104358430?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="cache-your-dreams"/>
</a>
<a href="https://github.com/farisbasha" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/72191505?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="farisbasha"/>
</a>
<a href="https://github.com/nclsndr" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/5462986?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="nclsndr"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
</div>
<br/>
<br/>




## 7.8.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Document copying existing component content in the Content Manager](https://github.com/strapi/documentation/pull/3635)
- [Document partial releases, outcomes, and new statuses](https://github.com/strapi/documentation/pull/3665)

#### Repository
- [Add Lexi, the animated Strapi Docs AI mascot, to AI mode and the Ask AI modal](https://github.com/strapi/documentation/pull/3646)
- [Add three interactive 404 pages drawn at random](https://github.com/strapi/documentation/pull/3666)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS

- [Document partial releases](https://github.com/strapi/documentation/pull/3625)
- [Document the admin password policy settings](https://github.com/strapi/documentation/pull/3671)
- [Document filter value casting and $null operands](https://github.com/strapi/documentation/pull/3661)
- [Fix TypeScript cron examples to compile in strict mode](https://github.com/strapi/documentation/pull/3648)
- [Fix the policy and middleware config key in plugin route docs](https://github.com/strapi/documentation/pull/3643)
- [Document how to check admin permissions on plugin server routes](https://github.com/strapi/documentation/pull/3642)
- [Document audit log events for media, Content History, drafts and settings](https://github.com/strapi/documentation/pull/3640)
- [Fix component settings and add copy details in Content Manager and CTB docs](https://github.com/strapi/documentation/pull/3636)
- [Add interactive demos captured from a real Strapi app to replace Guideflow](https://github.com/strapi/documentation/pull/3654)

#### Repository


### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Update docs for smaller Strapi 5.62.0 changes](https://github.com/strapi/documentation/pull/3692)
- [Document the create-strapi-app --agent option and telemetry opt-out](https://github.com/strapi/documentation/pull/3691)
- [Document that roles can only grant permissions the user holds](https://github.com/strapi/documentation/pull/3690)
- [Document locked shared fields on secondary locales](https://github.com/strapi/documentation/pull/3689)
- [Fix the upgrade banner description for Strapi 5.62.0](https://github.com/strapi/documentation/pull/3688)
- [Add a Prisma Postgres configuration example to the database documentation](https://github.com/strapi/documentation/pull/3684)
- [Fix incorrect use of "setup" in SSO providers pages](https://github.com/strapi/documentation/pull/3681)
- [Fix OAuth and TypeScript capitalization](https://github.com/strapi/documentation/pull/3680)
- [Fix subject-verb agreement and "a URL" article in backend customization](https://github.com/strapi/documentation/pull/3677)
- [Remove duplicate Password field section from Content-type Builder page](https://github.com/strapi/documentation/pull/3670)
- [Update dataIdFromObject to handle components id](https://github.com/strapi/documentation/pull/3660)
- [Update upload API documentation to mention documentId support](https://github.com/strapi/documentation/pull/3651)
- [Update cron docs: Strapi now uses croner instead of node-schedule](https://github.com/strapi/documentation/pull/3647)
- [Document pagination[limit]=-1 in REST API pagination](https://github.com/strapi/documentation/pull/3645)
- [Document optional time on date-time filters](https://github.com/strapi/documentation/pull/3641)
- [Clarify email template requirements](https://github.com/strapi/documentation/pull/3638)
- [Clarify Audit Logs permission persistence when config is disabled](https://github.com/strapi/documentation/pull/3637)
- [Show partial releases in the Releases interactive demo](https://github.com/strapi/documentation/pull/3659)
- [Replace the remaining Guideflow embeds with captured interactive demos](https://github.com/strapi/documentation/pull/3658)

#### Cloud
- [Clarify Processing off behavior on Cloud upload size limits page](https://github.com/strapi/documentation/pull/3678)

#### Repository
- [Check for new Strapi releases hourly on every weekday](https://github.com/strapi/documentation/pull/3687)
- [Fix admonition titles that render glued to the Caution or Note label](https://github.com/strapi/documentation/pull/3676)
- [Make the Lexi Run game twice as likely as the other 404 pages](https://github.com/strapi/documentation/pull/3675)
- [Make Sad Lexi scream NOOOO when poked too much on the 404 page](https://github.com/strapi/documentation/pull/3674)
- [Remove the Senthor middleware](https://github.com/strapi/documentation/pull/3673)
- [Show starter pages on the 404 when no page matches](https://github.com/strapi/documentation/pull/3672)
- [Restart Sad Lexi's lines after it calms down on the 404 page](https://github.com/strapi/documentation/pull/3669)
- [Fix Sad Lexi's mood mismatch and make terminal help commands clickable on the 404 page](https://github.com/strapi/documentation/pull/3668)
- [Stop serving snippet files as standalone pages](https://github.com/strapi/documentation/pull/3663)
- [Use the automerge needs human review label for PRs held by the cron](https://github.com/strapi/documentation/pull/3657)
- [Label self-healing PRs that fail the auto-merge checks as needing human review](https://github.com/strapi/documentation/pull/3656)
- [Document Inki in AGENTS.md for any AI tool](https://github.com/strapi/documentation/pull/3655)
- [Shrink Lexi to 44px and match its moods to the reference SVGs](https://github.com/strapi/documentation/pull/3653)
- [Keep Inki PR descriptions short and stop restating the diff](https://github.com/strapi/documentation/pull/3652)
- [Blur sample Enterprise price in billing portal screenshot](https://github.com/strapi/documentation/pull/3650)
- [Fix self-healing ignore-list commits, unrouted candidates, and fix PR triage](https://github.com/strapi/documentation/pull/3639)
- [Move interactive demo scenarios to YAML and add /inki:inki-interactive-demo](https://github.com/strapi/documentation/pull/3667)
- [Add sad and happy moods to Lexi, the AI mode mascot](https://github.com/strapi/documentation/pull/3649)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/ankur-arch" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/64993082?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="ankur-arch"/>
</a>
<a href="https://github.com/bolg55" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/43022248?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="bolg55"/>
</a>
<a href="https://github.com/butcherZ" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/8189028?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="butcherZ"/>
</a>
<a href="https://github.com/nclsndr" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/5462986?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="nclsndr"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/unrevised6419" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/1881266?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="unrevised6419"/>
</a>
<a href="https://github.com/yfwmaniish" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/116950854?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="yfwmaniish"/>
</a>
</div>
<br/>
<br/>




## 7.7.0

<br />

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document bucket CORS requirements for the Media Library](https://github.com/strapi/documentation/pull/3626)
- [Document the media field Add asset menu and asset picker](https://github.com/strapi/documentation/pull/3623)

#### Repository
- [Align AI docs on Strapi AI Growth and Strapi AI Enterprise naming](https://github.com/strapi/documentation/pull/3621)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Name Strapi AI Growth and Strapi AI Enterprise in the plans overview](https://github.com/strapi/documentation/pull/3634)
- [Fix admin session idle defaults in admin panel configuration](https://github.com/strapi/documentation/pull/3633)
- [Replace deprecated strapi.query with strapi.db.query in examples](https://github.com/strapi/documentation/pull/3624)
- [Fix autogenerate default and scope in TypeScript docs](https://github.com/strapi/documentation/pull/3620)

#### Repository
- [Document webhook deduplication configuration](https://github.com/strapi/documentation/pull/3631)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/bolg55" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/43022248?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="bolg55"/>
</a>
<a href="https://github.com/giu1io" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/6680957?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="giu1io"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
</div>
<br/>
<br/>




## 7.6.0

<br />
### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Add an AI add-on badge and flag the Enterprise AI add-on](https://github.com/strapi/documentation/pull/3611)
- [Rework the custom provider guide for the Strapi 5 OAuth flow](https://github.com/strapi/documentation/pull/3602)
- [Remove Strapi v4 patterns and version notes from CMS pages](https://github.com/strapi/documentation/pull/3597)
- [Fix MCP server documentation against the current code](https://github.com/strapi/documentation/pull/3596)
- [Add Neon to S3-compatible providers in Amazon S3 provider documentation](https://github.com/strapi/documentation/pull/3593)

#### Repository
- [Align CLI documentation with the current Strapi CLIs](https://github.com/strapi/documentation/pull/3598)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Scope the cookie path callout to Strapi 5.51 to 5.58](https://github.com/strapi/documentation/pull/3614)
- [Remove Strapi v4 version badges from current CMS pages](https://github.com/strapi/documentation/pull/3604)
- [Document selecting webhook events per content type](https://github.com/strapi/documentation/pull/3603)
- [Document SSO settings audit log events](https://github.com/strapi/documentation/pull/3594)
- [Rename seats to users on the billing portal page](https://github.com/strapi/documentation/pull/3579)
- [Add sharp limitInputPixels configuration option to Media Library docs](https://github.com/strapi/documentation/pull/3573)

#### Repository
- [Pin actions/checkout to v5.1.0 to run on Node 24](https://github.com/strapi/documentation/pull/3605)
- [Add current-docs instructions for AI agents to agent-facing files](https://github.com/strapi/documentation/pull/3595)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/rishi-raj-jain" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/46300090?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="rishi-raj-jain"/>
</a>
</div>
<br/>
<br/>




## 7.5.1

<br />
### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document connection pool timeout diagnostics](https://github.com/strapi/documentation/pull/3588)
- [Add tested AI providers and models to the BYOK plugin documentation](https://github.com/strapi/documentation/pull/3581)
- [Restore the strapi rename:field CLI section](https://github.com/strapi/documentation/pull/3580)
- [Document the strapi rename:field CLI command](https://github.com/strapi/documentation/pull/3571)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Update minimum Strapi version for Bring your own AI key to 5.59.0](https://github.com/strapi/documentation/pull/3591)
- [Fix cors middleware option names and default values](https://github.com/strapi/documentation/pull/3587)
- [Update admin panel auth.cookie.path documentation](https://github.com/strapi/documentation/pull/3585)
- [Clarify Review Workflows panel visibility on the published tab](https://github.com/strapi/documentation/pull/3574)
- [Add a tip about the Smart Populate community plugin to the populate docs](https://github.com/strapi/documentation/pull/3456)

#### Cloud
- [Clarify that Cloud environment data transfers cannot target production](https://github.com/strapi/documentation/pull/3578)

#### Repository
- [Add new redirects for llm.txt and quickstart](https://github.com/strapi/documentation/pull/3599)
- [Trigger the auto-merge as soon as a Strapi release unflags PRs](https://github.com/strapi/documentation/pull/3592)
- [Run the unflag workflow hourly around the midday release window](https://github.com/strapi/documentation/pull/3590)
- [Allow only Markdown tables in docs, and flag HTML tables in Inki](https://github.com/strapi/documentation/pull/3584)
- [Codify the Troubleshooting format and options table columns in Inki](https://github.com/strapi/documentation/pull/3583)
- [Let the Inki plugin update itself on every merged change](https://github.com/strapi/documentation/pull/3582)
- [Run the milestone workflow on every open PR without a milestone](https://github.com/strapi/documentation/pull/3576)
- [Assign a milestone to new docs PRs automatically](https://github.com/strapi/documentation/pull/3575)
- [Disable Kapa widget exit survey](https://github.com/strapi/documentation/pull/3572)
- [Show sidebar badges as colored icons without background](https://github.com/strapi/documentation/pull/3567)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/OcneanuVlad" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/102417094?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="OcneanuVlad"/>
</a>
<a href="https://github.com/RaphaelFakhri" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/153192858?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="RaphaelFakhri"/>
</a>
<a href="https://github.com/mariekirsch" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/63100752?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="mariekirsch"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/valfur03" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/40238252?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="valfur03"/>
</a>
</div>
<br/>
<br/>




## 7.5.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### Repository
- [Add Features and plans overview page as the Features category landing page](https://github.com/strapi/documentation/pull/3560)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Fix inaccuracies in Audit Logs, Review Workflows and SSO Enterprise pages](https://github.com/strapi/documentation/pull/3559)
- [Add failed admin login and SSO auto-registration audit log events, and restructure Audit logs](https://github.com/strapi/documentation/pull/3550)
- [Type env parameter in TypeScript configuration examples](https://github.com/strapi/documentation/pull/3546)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Fix Content Manager links to Draft & Publish anchors](https://github.com/strapi/documentation/pull/3561)
- [Explain why Data Transfer does not carry the content structure file](https://github.com/strapi/documentation/pull/3557)
- [Fix broken links in project and plugin structure trees](https://github.com/strapi/documentation/pull/3556)
- [Fix incorrect line number in middlewares isOwner example](https://github.com/strapi/documentation/pull/3555)

#### Repository
- [Feature Releases instead of Live Preview on the homepage](https://github.com/strapi/documentation/pull/3569)
- [Refresh the sidebar badges from the automated release script](https://github.com/strapi/documentation/pull/3568)
- [Automate the New and Updated sidebar badges for each release milestone](https://github.com/strapi/documentation/pull/3566)
- [Add the Senthor AI-traffic middleware to the Vercel deployment](https://github.com/strapi/documentation/pull/3565)
- [Feature Review Workflows instead of Content History on the homepage](https://github.com/strapi/documentation/pull/3562)
- [Skip GitHub workflows when they run on a fork of strapi/documentation](https://github.com/strapi/documentation/pull/3552)
- [Make the self-healing Router route by diff path, not by method name](https://github.com/strapi/documentation/pull/3551)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/SatvikMishra08" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/89024979?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="SatvikMishra08"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/singhvishalkr" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/107715446?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="singhvishalkr"/>
</a>
</div>
<br/>
<br/>




## 7.4.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Document Enterprise plugins, Bring Your Own Key, and AI features per plan](https://github.com/strapi/documentation/pull/3542)

#### Repository
- [Add "AI-enhanced" sidebar badges](https://github.com/strapi/documentation/pull/3547)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document multi-account filter and new views in billing portal](https://github.com/strapi/documentation/pull/3545)
- [Document status and publicationFilter behavior in nested populate queries](https://github.com/strapi/documentation/pull/3534)
- [Add a reference table for Users & Permissions session options](https://github.com/strapi/documentation/pull/3526)
- [Add Codex setup instructions to the Strapi MCP server documentation](https://github.com/strapi/documentation/pull/3523)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Correct outdated database, Entity Service, v4, and Docs MCP claims](https://github.com/strapi/documentation/pull/3549)
- [AI docs reorganization](https://github.com/strapi/documentation/pull/3548)
- [Add section about Discard changes warning when draft has unpublished relations](https://github.com/strapi/documentation/pull/3539)
- [Document audit log events for Review Workflows and entry assignees](https://github.com/strapi/documentation/pull/3537)
- [Add section about Discard changes warning when draft has unpublished relations](https://github.com/strapi/documentation/pull/3536)
- [Add webhook audit events to Audit Logs documentation](https://github.com/strapi/documentation/pull/3535)
- [Fix server configuration: assetIdleTimeoutMs default, emitErrors, and removed options in examples](https://github.com/strapi/documentation/pull/3532)
- [Document admin JWT session options and the audit logs export part size](https://github.com/strapi/documentation/pull/3531)
- [Document GraphQL limitation for Live Preview](https://github.com/strapi/documentation/pull/3528)
- [Add link to JSON lines format in Data Management > Import](https://github.com/strapi/documentation/pull/3527)
- [Document the _q search parameter in the REST API parameters reference](https://github.com/strapi/documentation/pull/3511)
- [Fix swapped Type/Description column headers in the cors middleware options table](https://github.com/strapi/documentation/pull/3509)
- [Document the auth.cookie.secure and flags.docLinks admin options](https://github.com/strapi/documentation/pull/3508)
- [Add caution about duplicate locale deletion in Internationalization](https://github.com/strapi/documentation/pull/3498)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/butcherZ" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/8189028?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="butcherZ"/>
</a>
<a href="https://github.com/innerdvations" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/999278?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="innerdvations"/>
</a>
<a href="https://github.com/kevin-easygo" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/195714644?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="kevin-easygo"/>
</a>
<a href="https://github.com/kibwashere" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/3426213?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="kibwashere"/>
</a>
<a href="https://github.com/mariekirsch" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/63100752?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="mariekirsch"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/singhvishalkr" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/107715446?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="singhvishalkr"/>
</a>
<a href="https://github.com/yfwmaniish" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/116950854?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="yfwmaniish"/>
</a>
</div>
<br/>
<br/>




## 7.3.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### Repository
- [Add a general documentation feedback form to the home page](https://github.com/strapi/documentation/pull/3507)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document license viewing in the billing portal](https://github.com/strapi/documentation/pull/3514)
- [Add an Amazon S3 provider credentials breaking-change page](https://github.com/strapi/documentation/pull/3500)
- [Content-type folders in the Content-type Builder](https://github.com/strapi/documentation/pull/3497)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Merge the two limit notes on the API configuration page](https://github.com/strapi/documentation/pull/3521)
- [Document defaultLimit -1 behaviour in API configuration](https://github.com/strapi/documentation/pull/3519)
- [Add the rest.withCount API config option](https://github.com/strapi/documentation/pull/3501)
- [Document unsigned URL storage for private providers in Media Library](https://github.com/strapi/documentation/pull/3495)
- [Document token events in the audit logs](https://github.com/strapi/documentation/pull/3484)

#### Repository
- [Omit the preview link on PRs that change no documentation page](https://github.com/strapi/documentation/pull/3522)
- [Align code block action buttons to the right on narrow viewports](https://github.com/strapi/documentation/pull/3515)
- [Fetch real diffs in self-healing and make the Drafter stage recoverable](https://github.com/strapi/documentation/pull/3496)
- [Fix the self-healing Router no-op and stop it passing for an empty run](https://github.com/strapi/documentation/pull/3493)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/mariekirsch" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/63100752?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="mariekirsch"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/yfwmaniish" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/116950854?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="yfwmaniish"/>
</a>
</div>
<br/>
<br/>


## 7.2.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Add a guide for running Strapi with the PM2 process manager](https://github.com/strapi/documentation/pull/3465)
- [Add a guide for proxying Strapi with Traefik](https://github.com/strapi/documentation/pull/3464)
- [Add a guide for proxying Strapi with HAProxy](https://github.com/strapi/documentation/pull/3463)
- [Add a guide for proxying Strapi with Caddy](https://github.com/strapi/documentation/pull/3462)
- [Add a guide for proxying Strapi with Nginx](https://github.com/strapi/documentation/pull/3461)
- [Add a guide for proxying Strapi with Caddy](https://github.com/strapi/documentation/pull/3475)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document the new Media Library](https://github.com/strapi/documentation/pull/3448)
- [Clarify Content History and Audit Logs retention periods](https://github.com/strapi/documentation/pull/3447)
- [Update Live Preview support for Blocks fields](https://github.com/strapi/documentation/pull/3482)
- [Document audit log CSV export](https://github.com/strapi/documentation/pull/3446)
- [Document release actions in audit logs](https://github.com/strapi/documentation/pull/3443)
- [Document the asset metadata preflight on import](https://github.com/strapi/documentation/pull/3486)
- [Add MCP server schema dialect and SDK v2 compatibility section](https://github.com/strapi/documentation/pull/3453)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Fix "allows to" grammar in Media Library page](https://github.com/strapi/documentation/pull/3491)
- [Fix "allow(s) to" grammar in Content Manager page](https://github.com/strapi/documentation/pull/3490)
- [Clarify that an expired access token does not end the admin session](https://github.com/strapi/documentation/pull/3485)
- [Fix grammar in Content-type Builder page](https://github.com/strapi/documentation/pull/3479)
- [Add missing pagination previous/next links to new deployment pages](https://github.com/strapi/documentation/pull/3478)
- [Correct what the url option does and what the admin URL defaults to](https://github.com/strapi/documentation/pull/3474)
- [Scope the admin cookie path requirement to the versions it affects](https://github.com/strapi/documentation/pull/3468)
- [Replace the dead GraphQL Armor forum link with the project documentation](https://github.com/strapi/documentation/pull/3467)

#### Repository
- [Fix "allow(s) to" grammar across CMS and Cloud documentation](https://github.com/strapi/documentation/pull/3492)
- [Nest the deployment guides under the Deployment entry](https://github.com/strapi/documentation/pull/3477)
- [Allow running the preview link workflow manually on an existing PR](https://github.com/strapi/documentation/pull/3472)
- [Add the Vercel preview link to PR descriptions automatically](https://github.com/strapi/documentation/pull/3471)
- [Remove the unused step separator from the NextSteps component](https://github.com/strapi/documentation/pull/3470)
- [Encode the callout scale and the doc card props in the Inki linter](https://github.com/strapi/documentation/pull/3469)
- [Fix the word boundary probe in the Inki style linter](https://github.com/strapi/documentation/pull/3466)
- [Fix the proxy header config keys and register nginx and toml code blocks](https://github.com/strapi/documentation/pull/3460)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/derrickmehaffy" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/8593673?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="derrickmehaffy"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/yfwmaniish" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/116950854?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="yfwmaniish"/>
</a>
</div>
<br/>
<br/>




## 7.2.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Add a guide for running Strapi with the PM2 process manager](https://github.com/strapi/documentation/pull/3465)
- [Add a guide for proxying Strapi with Traefik](https://github.com/strapi/documentation/pull/3464)
- [Add a guide for proxying Strapi with HAProxy](https://github.com/strapi/documentation/pull/3463)
- [Add a guide for proxying Strapi with Caddy](https://github.com/strapi/documentation/pull/3462)
- [Add a guide for proxying Strapi with Nginx](https://github.com/strapi/documentation/pull/3461)

#### Repository
- [Add a guide for proxying Strapi with Caddy](https://github.com/strapi/documentation/pull/3475)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document the new Media Library as the default at GA](https://github.com/strapi/documentation/pull/3448)
- [Clarify Content History and Audit Logs retention periods](https://github.com/strapi/documentation/pull/3447)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Fix "allows to" grammar in Media Library page](https://github.com/strapi/documentation/pull/3491)
- [Fix "allow(s) to" grammar in Content Manager page](https://github.com/strapi/documentation/pull/3490)
- [Document the asset metadata preflight on import](https://github.com/strapi/documentation/pull/3486)
- [Clarify that an expired access token does not end the admin session](https://github.com/strapi/documentation/pull/3485)
- [Update Live Preview support for Blocks fields](https://github.com/strapi/documentation/pull/3482)
- [Fix grammar in Content-type Builder page](https://github.com/strapi/documentation/pull/3479)
- [Add missing pagination previous/next links to new deployment pages](https://github.com/strapi/documentation/pull/3478)
- [Correct what the url option does and what the admin URL defaults to](https://github.com/strapi/documentation/pull/3474)
- [Scope the admin cookie path requirement to the versions it affects](https://github.com/strapi/documentation/pull/3468)
- [Replace the dead GraphQL Armor forum link with the project documentation](https://github.com/strapi/documentation/pull/3467)
- [Add MCP server schema dialect and SDK v2 compatibility section](https://github.com/strapi/documentation/pull/3453)
- [Update URL upload progress description in beta Media Library](https://github.com/strapi/documentation/pull/3452)
- [Document audit log CSV export](https://github.com/strapi/documentation/pull/3446)
- [Document release actions in audit logs](https://github.com/strapi/documentation/pull/3443)

#### Repository
- [Fix "allow(s) to" grammar across CMS and Cloud documentation](https://github.com/strapi/documentation/pull/3492)
- [Nest the deployment guides under the Deployment entry](https://github.com/strapi/documentation/pull/3477)
- [Allow running the preview link workflow manually on an existing PR](https://github.com/strapi/documentation/pull/3472)
- [Add the Vercel preview link to PR descriptions automatically](https://github.com/strapi/documentation/pull/3471)
- [Remove the unused step separator from the NextSteps component](https://github.com/strapi/documentation/pull/3470)
- [Encode the callout scale and the doc card props in the Inki linter](https://github.com/strapi/documentation/pull/3469)
- [Fix the word boundary probe in the Inki style linter](https://github.com/strapi/documentation/pull/3466)
- [Fix the proxy header config keys and register nginx and toml code blocks](https://github.com/strapi/documentation/pull/3460)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/derrickmehaffy" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/8593673?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="derrickmehaffy"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/yfwmaniish" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/116950854?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="yfwmaniish"/>
</a>
</div>
<br/>
<br/>




## 7.2.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Add a guide for running Strapi with the PM2 process manager](https://github.com/strapi/documentation/pull/3465)
- [Add a guide for proxying Strapi with Traefik](https://github.com/strapi/documentation/pull/3464)
- [Add a guide for proxying Strapi with HAProxy](https://github.com/strapi/documentation/pull/3463)
- [Add a guide for proxying Strapi with Caddy](https://github.com/strapi/documentation/pull/3462)
- [Add a guide for proxying Strapi with Nginx](https://github.com/strapi/documentation/pull/3461)

#### Repository
- [Add a guide for proxying Strapi with Caddy](https://github.com/strapi/documentation/pull/3475)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document the new Media Library as the default at GA](https://github.com/strapi/documentation/pull/3448)
- [Clarify Content History and Audit Logs retention periods](https://github.com/strapi/documentation/pull/3447)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Fix "allows to" grammar in Media Library page](https://github.com/strapi/documentation/pull/3491)
- [Fix "allow(s) to" grammar in Content Manager page](https://github.com/strapi/documentation/pull/3490)
- [Document the asset metadata preflight on import](https://github.com/strapi/documentation/pull/3486)
- [Clarify that an expired access token does not end the admin session](https://github.com/strapi/documentation/pull/3485)
- [Update Live Preview support for Blocks fields](https://github.com/strapi/documentation/pull/3482)
- [Fix grammar in Content-type Builder page](https://github.com/strapi/documentation/pull/3479)
- [Add missing pagination previous/next links to new deployment pages](https://github.com/strapi/documentation/pull/3478)
- [Correct what the url option does and what the admin URL defaults to](https://github.com/strapi/documentation/pull/3474)
- [Scope the admin cookie path requirement to the versions it affects](https://github.com/strapi/documentation/pull/3468)
- [Replace the dead GraphQL Armor forum link with the project documentation](https://github.com/strapi/documentation/pull/3467)
- [Add MCP server schema dialect and SDK v2 compatibility section](https://github.com/strapi/documentation/pull/3453)
- [Update URL upload progress description in beta Media Library](https://github.com/strapi/documentation/pull/3452)
- [Document audit log CSV export](https://github.com/strapi/documentation/pull/3446)
- [Document release actions in audit logs](https://github.com/strapi/documentation/pull/3443)

#### Repository
- [Fix "allow(s) to" grammar across CMS and Cloud documentation](https://github.com/strapi/documentation/pull/3492)
- [Nest the deployment guides under the Deployment entry](https://github.com/strapi/documentation/pull/3477)
- [Allow running the preview link workflow manually on an existing PR](https://github.com/strapi/documentation/pull/3472)
- [Add the Vercel preview link to PR descriptions automatically](https://github.com/strapi/documentation/pull/3471)
- [Remove the unused step separator from the NextSteps component](https://github.com/strapi/documentation/pull/3470)
- [Encode the callout scale and the doc card props in the Inki linter](https://github.com/strapi/documentation/pull/3469)
- [Fix the word boundary probe in the Inki style linter](https://github.com/strapi/documentation/pull/3466)
- [Fix the proxy header config keys and register nginx and toml code blocks](https://github.com/strapi/documentation/pull/3460)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/derrickmehaffy" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/8593673?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="derrickmehaffy"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/yfwmaniish" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/116950854?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="yfwmaniish"/>
</a>
</div>
<br/>
<br/>




## 7.1.2

<br />
### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document the new beta Media Library UI](https://github.com/strapi/documentation/pull/3433)
- [Move the beta Media Library usage documentation to its own page](https://github.com/strapi/documentation/pull/3450)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Replace the webhook payload examples with captured Strapi 5 payloads](https://github.com/strapi/documentation/pull/3455)
- [Document webhook entry payload content and drop populateRelations](https://github.com/strapi/documentation/pull/3454)
- [Clarify the entry points of a local plugin set up without the Plugin SDK](https://github.com/strapi/documentation/pull/3451)
- [Change content history retention period to 14 days](https://github.com/strapi/documentation/pull/3442)

#### Repository
- [Point Marketplace links to the Strapi Community Hub](https://github.com/strapi/documentation/pull/3457)
- [Fix the self-healing PR descriptions and avoids em dashes at creation](https://github.com/strapi/documentation/pull/3444)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
</div>
<br/>
<br/>




## 7.1.1

<br />
### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Add Tigris to S3-compatible providers in Amazon S3 provider documenta…](https://github.com/strapi/documentation/pull/3426)
- [Fix incorrect claim that Strapi deletes unknown database tables](https://github.com/strapi/documentation/pull/3421)
- [Document the component preview field for the dynamic zone picker](https://github.com/strapi/documentation/pull/3366)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Add async to TypeScript cron task function examples](https://github.com/strapi/documentation/pull/3436)
- [Document watch-admin default behavior change in the v4-to-v5 migration guide](https://github.com/strapi/documentation/pull/3428)
- [Fix the response shape of the localized GET by documentId example](https://github.com/strapi/documentation/pull/3424)
- [Document the publication behavior of localized POST and PUT requests](https://github.com/strapi/documentation/pull/3422)
- [Document MIME type detection for ambiguous file types in Media Library](https://github.com/strapi/documentation/pull/3418)
- [Remove duplicated words](https://github.com/strapi/documentation/pull/3414)

#### Repository
- [Add a scope note to the negative feedback form](https://github.com/strapi/documentation/pull/3434)
- [Hold auto-merge on PRs a human has commented on](https://github.com/strapi/documentation/pull/3431)
- [Verify the docs claims of AI issue answers before posting them](https://github.com/strapi/documentation/pull/3430)
- [Add REST API response shapes to the known-pitfalls catalog](https://github.com/strapi/documentation/pull/3425)
- [Make pitfalls-add write the canonical known-pitfalls catalog first](https://github.com/strapi/documentation/pull/3416)
- [Use bash {0} so a failing check does not abort the auto-merge eligibility run](https://github.com/strapi/documentation/pull/3409)
- [Stop the auto-merge eligibility run aborting on the first failing check](https://github.com/strapi/documentation/pull/3408)
- [Allow evaluating a PR's eligibility manually](https://github.com/strapi/documentation/pull/3406)
- [Add the ability to auto-merge self-healing documentation PRs](https://github.com/strapi/documentation/pull/3401)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/davidmyriel" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/62056091?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="davidmyriel"/>
</a>
<a href="https://github.com/eknathdj" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/180817810?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="eknathdj"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
</div>
<br/>
<br/>




## 7.1.0

<br />
### <Icon name='sparkle' /> New content

<br />

#### CMS
- [Document morphMany empty-array serialization](https://github.com/strapi/documentation/pull/3349)
- [Document publicationFilter for REST, GraphQL, and Document Service API](https://github.com/strapi/documentation/pull/3274)

#### Cloud
- [Document Cloud Observability dashboard and Billing & Invoices tab](https://github.com/strapi/documentation/pull/3323)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Add callout to mention the beta Media Library](https://github.com/strapi/documentation/pull/3402)
- [Document Users & Permissions Content API session endpoints](https://github.com/strapi/documentation/pull/3395)
- [Document auth.cookie.path requirement when customizing admin.url](https://github.com/strapi/documentation/pull/3390)
- [Document Content History retention and version creation scope](https://github.com/strapi/documentation/pull/3386)
- [Document the status parameter on REST create and update requests](https://github.com/strapi/documentation/pull/3382)
- [Document SVG denial in generated project upload defaults](https://github.com/strapi/documentation/pull/3378)
- [Document GraphQL operation limits startup warning and recommended security profile](https://github.com/strapi/documentation/pull/3377)
- [Clarify partial data transfer stage filtering and preservation behavior](https://github.com/strapi/documentation/pull/3376)
- [Document content-type filtering options for data management CLI](https://github.com/strapi/documentation/pull/3357)
- [Clarify repeatable component update workarounds](https://github.com/strapi/documentation/pull/3345)
- [Document dynamic database credentials with connection functions](https://github.com/strapi/documentation/pull/3333)

#### Repository
- [Top nav bar improvements](https://github.com/strapi/documentation/pull/3328)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Remove unsupported $eqi from RBAC condition operators](https://github.com/strapi/documentation/pull/3391)
- [Clarify sizeLimit applies to file replacement operations](https://github.com/strapi/documentation/pull/3388)
- [Improve the REST API reference structure and fix response inaccuracies](https://github.com/strapi/documentation/pull/3383)
- [Clarify contact process for Enterprise plan changes](https://github.com/strapi/documentation/pull/3381)
- [Document that MCP actions are recorded in audit logs](https://github.com/strapi/documentation/pull/3380)
- [Correct dbclient value from 'sql' to 'sqlite'](https://github.com/strapi/documentation/pull/3379)
- [Add proxy IP header configuration options to server config documentation](https://github.com/strapi/documentation/pull/3373)
- [Clarify that a release publishes the latest draft, not a snapshot](https://github.com/strapi/documentation/pull/3370)
- [Remove incorrect private-provider section from custom email providers doc](https://github.com/strapi/documentation/pull/3361)
- [Use matching SSO login screenshot for dark mode](https://github.com/strapi/documentation/pull/3358)
- [Fix Document Service API examples not rendering with the redesigned Endpoint](https://github.com/strapi/documentation/pull/3351)
- [Mention that local plugin server entry must be JavaScript without SDK](https://github.com/strapi/documentation/pull/3350)
- [General design improvements](https://github.com/strapi/documentation/pull/3347)
- [Add forgotPassword.expiresIn option for admin password-reset tokens](https://github.com/strapi/documentation/pull/3344)
- [Improve GraphQL configuration docs](https://github.com/strapi/documentation/pull/3332)
- [Document auth.cookie.name option in admin panel configuration](https://github.com/strapi/documentation/pull/3327)
- [Clarify that ForbiddenError custom messages are not included in API responses](https://github.com/strapi/documentation/pull/3322)

#### Cloud
- [Fix sidebar labels for many Cloud pages](https://github.com/strapi/documentation/pull/3340)
- [Update recommended maximum image upload sizes for Strapi Cloud](https://github.com/strapi/documentation/pull/3318)

#### Repository
- [Apply the merge pending release flag when the source has not shipped](https://github.com/strapi/documentation/pull/3399)
- [Fetch only the release script in the unflag workflow](https://github.com/strapi/documentation/pull/3398)
- [Automate the merge pending release flag on self-healing doc PRs](https://github.com/strapi/documentation/pull/3397)
- [Fix ApiCall request/response layout at narrow content width](https://github.com/strapi/documentation/pull/3396)
- [Automate docs issue triage into PR creation, Slack ping, or redirect](https://github.com/strapi/documentation/pull/3389)
- [Fix note admonition and linked inline-code contrast/consistency](https://github.com/strapi/documentation/pull/3371)
- [Wrap single-status API responses in one bordered content box](https://github.com/strapi/documentation/pull/3360)
- [Fix content column width and alignment on API reference pages](https://github.com/strapi/documentation/pull/3359)
- [Move data-management CLI pages under features to fix breadcrumbs](https://github.com/strapi/documentation/pull/3354)
- [Fix doc card width so cards fill their grid cell](https://github.com/strapi/documentation/pull/3353)
- [Fix inconsistent chevron on linked sidebar categories](https://github.com/strapi/documentation/pull/3348)
- [Correct package manager version handling on Strapi Cloud](https://github.com/strapi/documentation/pull/3346)
- [Restore Cloud qualifier in Cloud page titles and guard frontmatter edits](https://github.com/strapi/documentation/pull/3338)
- [Fix API Explorer homepage label, doc link CTA, and card height](https://github.com/strapi/documentation/pull/3335)
- [Fix vertical centering in homepage Quick start card](https://github.com/strapi/documentation/pull/3334)
- [Fix ScreenshotNumberReference number centering](https://github.com/strapi/documentation/pull/3330)
- [Unify homepage card styles and typography](https://github.com/strapi/documentation/pull/3329)
- [Tags UI improvements](https://github.com/strapi/documentation/pull/3320)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/OcneanuVlad" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/102417094?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="OcneanuVlad"/>
</a>
<a href="https://github.com/annakudelska" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/140526342?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="annakudelska"/>
</a>
<a href="https://github.com/butcherZ" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/8189028?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="butcherZ"/>
</a>
<a href="https://github.com/derrickmehaffy" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/8593673?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="derrickmehaffy"/>
</a>
<a href="https://github.com/dimasivan" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/42174681?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="dimasivan"/>
</a>
<a href="https://github.com/giu1io" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/6680957?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="giu1io"/>
</a>
<a href="https://github.com/innerdvations" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/999278?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="innerdvations"/>
</a>
<a href="https://github.com/lucasboilly" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/45385696?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="lucasboilly"/>
</a>
<a href="https://github.com/mariekirsch" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/63100752?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="mariekirsch"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/singhvishalkr" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/107715446?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="singhvishalkr"/>
</a>
<a href="https://github.com/unrevised6419" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/1881266?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="unrevised6419"/>
</a>
<a href="https://github.com/ww24" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/695166?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="ww24"/>
</a>
</div>
<br/>
<br/>


## 7.0.1

<br />
### <Icon name='sparkle' /> New content

<br />

#### Repository
- [Add Inki component authoring guides and a non-Claude-Code usage note](https://github.com/strapi/documentation/pull/3300)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Rework OpenAPI HTTP endpoint config for the new access setting](https://github.com/strapi/documentation/pull/3316)
- [Add note on Users & Permissions role documentId support](https://github.com/strapi/documentation/pull/3292)
- [Document AWS credential provider function support for S3 uploads](https://github.com/strapi/documentation/pull/3289)
- [Add guide on reusing built-in admin panel components in plugins](https://github.com/strapi/documentation/pull/3267)
- [Document unified addSettingsLink and related deprecations in admin nav docs](https://github.com/strapi/documentation/pull/3204)
- [Document OpenAPI HTTP endpoint serving](https://github.com/strapi/documentation/pull/3188)

#### Cloud
- [Update Cloud documentation for Essential, Pro, and Scale pricing](https://github.com/strapi/documentation/pull/3307)
- [Update Cloud CLI deploy documentation for link-first workflow](https://github.com/strapi/documentation/pull/3306)

#### Repository
- [Make Inki review verify docs against the strapi PR they document](https://github.com/strapi/documentation/pull/3305)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Document SendGrid EU data residency region option](https://github.com/strapi/documentation/pull/3293)
- [Document admin logo transfer in data export/import](https://github.com/strapi/documentation/pull/3278)

#### Repository
- [View mode switcher improvements](https://github.com/strapi/documentation/pull/3317)
- [Add shared Claude Code settings to auto-offer the Inki plugin](https://github.com/strapi/documentation/pull/3312)
- [Sidebar UI improvements](https://github.com/strapi/documentation/pull/3311)
- [Update documentation-related label in self-healing workflows](https://github.com/strapi/documentation/pull/3304)
- [Fix scrollbar and unequal heights on doc cards](https://github.com/strapi/documentation/pull/3301)
- [Add Inki authoring guides for redesign MDX components](https://github.com/strapi/documentation/pull/3299)
- [Add an Install Strapi Docs MCP entry to the toolbar dropdown](https://github.com/strapi/documentation/pull/3298)
- [Mention the Inki docs plugin on the What's new page](https://github.com/strapi/documentation/pull/3296)
- [Add note about many-to-many relation ordering with GraphQL pagination](https://github.com/strapi/documentation/pull/3290)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/lucasboilly" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/45385696?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="lucasboilly"/>
</a>
<a href="https://github.com/mariekirsch" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/63100752?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="mariekirsch"/>
</a>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/unrevised6419" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/1881266?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="unrevised6419"/>
</a>
</div>
<br/>
<br/>




## 7.0.0

The Strapi Documentation has a whole new design, complete with new reading modes, content width selector, redesigned API pages, a new feedback widget, and more! <Icon name="sparkle"/>. You can also contribute more easily to the documentation, with the [Inki plugin](https://github.com/strapi/documentation/tree/main/claude-plugins/inki) for Claude Code, specifically tailored to Strapi Docs. Check out all the new docs features on the [What's new?](/whats-new) page!

<br />
### <Icon name='sparkle' /> New content

<br />

#### Repository
- [Strapi Docs "v7" full redesign](https://github.com/strapi/documentation/pull/3281)
- [Elegant/Markdown/AI mode selector](https://github.com/strapi/documentation/pull/3156)

### <Icon name='pen-nib' /> Updated content

<br />

#### CMS
- [Document MCP capability builder helpers for plugin development](https://github.com/strapi/documentation/pull/3263)

### <Icon name='broom' /> Chore, fixes, typos, and other improvements

<br />

#### CMS
- [Document license sync delay when changing Growth plan seats](https://github.com/strapi/documentation/pull/3285)
- [Fix documentId character count in documentation](https://github.com/strapi/documentation/pull/3275)
- [Restrict MCP capability registration to register() and rename the tools group](https://github.com/strapi/documentation/pull/3268)
- [Document Vite client types for admin image imports](https://github.com/strapi/documentation/pull/3266)
- [Document that the Deploy widget only shows in local development](https://github.com/strapi/documentation/pull/3223)

#### Cloud
- [Document Strapi Cloud admin variable limitation](https://github.com/strapi/documentation/pull/3265)

#### Repository
- [Fix selection feedback failing on the n8n webhook](https://github.com/strapi/documentation/pull/3294)
- [Raise self-healing workflow max-turns to prevent mid-run failures](https://github.com/strapi/documentation/pull/3291)
- [Add inki pitfall: document MCP capability registration in register() only](https://github.com/strapi/documentation/pull/3270)
- [Make `inki:pr` derive the Vercel preview host robustly for long branch names](https://github.com/strapi/documentation/pull/3269)
- [Add review fix loop and max-review-fix-rounds flag to inki](https://github.com/strapi/documentation/pull/3264)

***
This release was made possible thanks to the following contributors. Thank you! 🫶
<div>
<a href="https://github.com/pwizla" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/4233866?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="pwizla"/>
</a>
<a href="https://github.com/singhvishalkr" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/107715446?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="singhvishalkr"/>
</a>
<a href="https://github.com/x270" target="_blank">
    <img className="no-zoom" src="https://avatars.githubusercontent.com/u/42441861?v=4" width="40" height="40" style={{borderRadius: '50%'}} alt="x270"/>
</a>
</div>
<br/>
<br/>




---

<p><Icon name="clock-counter-clockwise" /> <a href="/release-notes-archives">See older release notes</a> for all previous Strapi Docs versions (5.x and 6.x).</p>

</div>
