# v3 Roadmap

**Status:** In progress, December 2026. Target: 3.0.0 by the end of March 2027. Dates are estimates. Start with [Where things stand](#where-things-stand).

v3 makes the plugin accurate first and larger second. Every existing rule is audited and moved to real CSS parsing, the code is then refined as a whole, the project adopts Stylelint's own conventions, and releases become tokenless and verifiable. New rules come after that work is done.

## Where things stand

Last updated December 29, 2026, during Milestone 10. Update this section when a pull request finishes one of the items below.

- **Done:** Milestones 1 and 2. Merges into `release/v3.0.0` stage release candidates for approval on npm.
- **Done:** Milestone 3. The parsing foundations are `css-context`, `css-selectors` and `css-values` in `src/lib/`, and `createRule()` and `normalizeProperty()` in `src/utils/`. Every rule calls `testStandardOptions()` and `testNesting()`, the packed package is tested on each supported Stylelint version, and every test run is recorded.
- **Done:** Milestone 4. All 21 rules are audited against the same checklist and use the shared modules, each in its own pull request, listed in [Rules audited](#rules-audited). ESLint now keeps `.parent`, `walkRules` and type assertions from coming back (#328).
- **Done:** [Milestone 5](#milestone-5-code-refinement). The code is refined as a whole: the package is smaller, the four pairing rules take about half the time, and tools check the conventions that were broken more than once. The [result](#result) compares it with the start. One defect it found, with [legacy pseudo-elements](#legacy-pseudo-elements), is fixed in #346.
- **Done:** [Milestone 6](#milestone-6-documentation). Every rule has a page, the guides and the migration guide are written, and a test lints every example.
- **Done:** [Milestone 7](#milestone-7-new-rule-development). The plugin has 10 new rules, `no-unsafe-clamp-font-size` is now `no-unsafe-fluid-font-size` and covers plain viewport sizes, and `require-prefers-reduced-motion` covers scroll-driven animations. A [closing audit](#closing-audit) checked them together.
- **Done:** [Milestone 8](#milestone-8-agent-integrations-and-migration). The package ships `rules.json`, a skill for writing CSS and checking it with Stylelint, and the `migrate` command, which updates a v2 config. A second skill, installed from GitHub, walks an agent through the upgrade, and a guide covers popular agent tools. An MCP server and a dedicated migration agent were evaluated and decided against. The register of breaking changes stays open until 3.0.0.
- **Done:** [Milestone 9](#milestone-9-custom-property-resolution). Linting tokens by their values was piloted on one rule and decided against.
- **In progress:** [Milestone 10](#milestone-10-release). The first project is being migrated with `3.0.0-rc.95`. Only fixes for what release candidates turn up go in from here.

Measured with `npm run baseline -- --only nesting`:

| Measure | 2.10.1 | Now |
| --- | --- | --- |
| Nested forms that match their flat equivalent | 840 of 914 | 863 of 914 |
| Coverage cases correct, for the four pairing rules | 32 of 60 | 60 of 60 |

No nested form gives a duplicate report any more. The 51 forms that still differ are all deliberate: syntax only a preprocessor can resolve, whose flat form is reported while the nested one is not (`RULE-04`). A Less guard may be false, for example, and `#{&}` is interpolation the plugin can't read. The other 7 rules have none.

| Rules | Forms that differ, each |
| --- | --- |
| `require-background-repeat`, `require-flex-wrap`, `require-overscroll-behavior`, `require-scrollbar-gutter` | 5: `@nest`, `#{&}`, `@at-root`, a Less mixin and a Less guard |
| `no-accidental-hover`, `no-list-style-none`, `no-mixed-vendor-prefixes`, `require-at-layer`, `require-focus-visible` | 4: the same without the Less mixin |
| `require-forced-colors-focus` | 4: the same without `@nest` |
| `require-dynamic-viewport-height`, `require-prefers-reduced-motion` | 2: `@nest` and `@at-root` |
| `require-pure-selectors` | 2: `@at-root` and a Less guard |
| `require-named-grid-lines` | 1: a Less mixin, which may set `grid-template-areas` |

### What remains in Milestone 3

Every item is done. The first group blocked Milestone 4, because every audit uses it. The second didn't.

| # | Before the audits | Pull requests |
| --- | --- | --- |
| 1 | ~~Match `ignore` patterns by Stylelint's string and `/regex/` conventions.~~ Done in #291. | 1 |
| 2 | ~~Skip non-standard syntax, such as SCSS and Less, with one shared helper.~~ Done in #292. | 1 |
| 3 | ~~Apply the coverage principle to rules that pair declarations, piloted on `require-flex-wrap`.~~ Done in #296: `getCoverage()` compares a declaration's condition with others' as well as with guards. | 1 |
| 4 | ~~Test adapter: range markers, running each fix twice, and a test that every problem is reported in one run~~ Done in #293. | 1 |
| 5 | ~~Test adapter: the `parsers` option and letter-case variants~~ Done in #293, together with item 4. | 1 |
| 6 | ~~`testStandardOptions()`, required by the conformance test~~ Done in #297. | 1 |
| 7 | ~~The shared nesting test suite, with tests for the forms rules can't resolve, required by the conformance test~~ Done in #298. | 1 |
| 8 | ~~Review every rule for overlap with Stylelint's built-in rules, and where `checkAgainstRule()` can do the work.~~ Done in #299, recorded in [Milestone 4](#overlap-with-stylelints-built-in-rules). | 1 |

| # | Alongside the audits | Pull requests |
| --- | --- | --- |
| 9 | ~~The benchmark, recorded for 2.10.1~~ Done in #300. | 1 |
| 10 | ~~Cache parsed values, only if the benchmark shows it helps.~~ Not needed, decided in #300: each declaration's value is parsed once. | 0 |
| 11 | ~~`npm run test:compat`, which tests the packed package~~ Done in #301. | 1 |
| 12 | ~~The custom Vitest reporter~~ Done in #302. | 1 |
| 13 | ~~The test run history~~ Done in #302, together with item 12. | 1 |

## Decisions

| Topic | Decision |
| --- | --- |
| Stylelint support | 16 and newer. Drop 14 and 15. The exact 16.x floor is set by CI in Milestone 1. |
| Module format | ESM only. Stylelint 17 and 18 are ESM-only, and 16 can load ESM plugins. |
| v2 | Frozen at 2.10.0. All fixes ship in v3, and the accuracy gains are a reason to upgrade. The exception is [security fixes](SECURITY.md), until three months after 3.0.0. |
| Branching | All v3 work happens on `release/v3.0.0`, which acts as the release's main branch. `main` stays on v2 until 3.0.0 ships, so v2 work needs no cherry-picking. |
| Testing releases | Each qualifying merge into `release/v3.0.0` stages an RC for the `next` dist-tag, which goes live once approved, so `latest` stays on v2 until 3.0.0. |
| Landing v3 | The official release workflow publishes 3.0.0 and merges the branch into `main` with a merge commit, preserving the history. |
| Code conventions | Imported from an existing source and audited for this codebase. Anything a linter can check is enforced by CI, and the rest is written guidance. |
| Nesting | Native CSS nesting is the reference behavior. A nested selector must produce the same result as its flat equivalent, and syntax that only a preprocessor can resolve must never crash a rule or produce a misleading report. |
| Docs | Structured Markdown that can move to a site later without rewriting. Each rule's page is the `README.md` in its folder, so GitHub shows it beside the source. |
| New presets | None. A rule for a new feature reports only where that feature is used, so nobody needs to opt in, and it goes in `strict`. |
| Breaking changes | Anything that changes what gets reported or fixed ships in 3.0.0. Consistency and Stylelint's conventions are reasons enough to break something, as long as the migration guide covers it and the migration tools handle it where they can. |
| Conditions | Conditions are evaluated, not pattern matched, so an inverse form such as `not (prefers-reduced-motion: no-preference)` gives the same result as `(prefers-reduced-motion: reduce)`. |
| Hover | Any input that can hover counts. `(any-hover: hover)` is a guard as well as `(hover: hover)`, because the rules check for hover, not for a mouse. |
| Custom properties | A `var()` is never guessed. Fallbacks and `@property` types are checked from Milestone 3. A value that stays unknown is never reported. Reading definitions from Stylelint's `referenceFiles` was piloted in Milestone 9 and decided against. |
| Stylelint first | Anything Stylelint provides for every rule, such as severity, messages, fixes and option validation, is left to Stylelint, following the patterns of its built-in rules. Handling of our own is added only where Stylelint has no equivalent (`RULE-05`). |
| Scope | The plugin supplements Stylelint. Its presets enable only its own rules, never Stylelint's built-in rules. Where a rule overlaps a built-in, the overlapping mode is removed and the docs point to the built-in (#309). |
| Parsing | Values and conditions use the `@csstools` stack Stylelint's newer rules use: `css-tokenizer` and `css-parser-algorithms` for values, and `media-query-list-parser` for `@media`. Stylelint has no parser for `@supports` or `@container`, so their conditions are evaluated from the same component values. Selectors keep `postcss-selector-parser`. One tokenizer for values and conditions gives one model, with exact token types such as dimension, percentage and number. It costs about 1 µs per value, and selectors, at about 4 µs each, are where caching matters. `postcss-value-parser` is not used: it is faster and shared with every Stylelint version, but Stylelint's newer rules, such as `value-no-invalid` and `media-feature-range-notation`, use the tokenizer instead, and it would mean a second model beside the media parser. |
| Rule logic | Rules walk the tree with PostCSS, but make their decisions in pure functions over parsed values and conditions. These can be tested without Stylelint, and a port to other tools, such as StyleX through ESLint, stays possible without building for one. |
| Performance | Every test run is recorded and each rule is benchmarked, so a slowdown shows up as the plugin grows. |
| Baselines | 2.10.1 is measured and kept in `baselines/`, and 3.0.0 is measured the same way, so the launch shows the change in real data. |
| Legacy `@nest` | Not supported. It was removed from the spec and never shipped in a browser. Rules must only not crash on it. |

## Milestones

| # | Milestone | Target | Depends on |
| --- | --- | --- | --- |
| 1 | Tooling and CI | Nov–Dec | None |
| 2 | Release pipeline | Dec | 1 |
| 3 | Shared architecture | Dec–Jan | 1 |
| 4 | Audit of the existing rules | Jan | 3 |
| 5 | Code refinement | Jan–Feb | 4 |
| 6 | Documentation | Feb | 5 |
| 7 | New rule development | Feb–Mar | 5, 6 |
| 8 | Agent integrations and migration | Feb–Mar | 6 |
| 9 | Custom property resolution | Mar | 5 |
| 10 | Beta, release candidate and 3.0.0 | Mar | All |

Milestone 7 can continue in 3.x if time runs short, because new rules are not breaking changes unless they join an existing preset.

---

## Milestone 1: Tooling and CI

**Outcome:** every pull request proves the plugin builds, lints and passes on every supported Stylelint version.

### Release branch

- [x] Create `release/v3.0.0` from `main` at v2.10.0, so changelog generation has a reachable starting tag.
- [x] Extend the `Main` ruleset to `release/**`, requiring pull requests and squash merges, so each pull request is one changelog entry.
- [x] Open one bootstrap pull request to `main` containing the new `release.yaml` (#258). Dependabot's `target-branch: release/v3.0.0` already landed in #246. GitHub reads manually triggered workflows and Dependabot config from the default branch.
- [x] If `main` ever gets a v2 fix, merge `main` into `release/v3.0.0`. Done for 2.10.1 in #259. Squashing loses the merge, so open the pull request for review and CI, then land it by fast-forwarding the branch: `git push origin <branch>:release/v3.0.0`.

### Code conventions

This work comes before the Milestone 3 refactors, so all later code follows it.

- [x] Import the TypeScript and coding conventions from the source repository.
- [x] Audit each one: keep, adapt for this codebase, or remove.
- [x] Move everything a linter can check into `eslint.config.mts` and `tsconfig.json`.
- [x] Put the remaining guidance in `AGENTS.md` and focused files under `docs/conventions/`.
- [x] Add a `CLAUDE.md` that imports `AGENTS.md`, so every agent tool reads one source.
- [x] Bring existing code into line with the new lint settings.

### Pull request checks

- [x] Run lint, typecheck, build and tests. Today only tests run.
- [x] Add a compatibility matrix: lowest supported 16.x, latest 16.x, 17 and 18.
- [x] Set the 16.x floor from what the matrix proves, then update `peerDependencies`. The floor is 16.7.0: 27 autofix tests fail on 16.6.1 and every earlier version tested.
- [x] Add `engines.node` and raise `.nvmrc` to at least 24.15. It is on 24.10, below Stylelint 18's minimum.
- [x] Validate the published package shape with `publint` and `@arethetypeswrong/cli`.
- [x] Mark the required checks in the `Main` ruleset, which covers `main` and `release/**`.
- [x] Lint pull request titles as Conventional Commits, because squash merges turn the title into the changelog entry.

### Dependencies

- [x] Close the Dependabot backlog on `main` (#235, #236, #237, #238 and #239) and take those updates on `release/v3.0.0`.
- [x] Group Dependabot updates and add the `github-actions` ecosystem.
- [x] Remove `eslint-plugin-prettier` and run `prettier --check` directly.
- [x] Decide whether `vitest-stylelint-utils` stays or is replaced by a small local adapter.
- [x] Remove stale `external` entries from `tsdown.config.ts` and confirm `csstype` does not leak into published types.
- [x] Add `types` conditions to `exports`, and drop the CommonJS builds.
- [x] Move `V1-DOCUMENTATION.md` out of the repository root.

The plugin has only one runtime dependency, so there is little to remove. Milestone 3 may add a parser, and that is a good trade for correctness.

### Contributor automation

- [x] Add `AGENTS.md` with the rule anatomy, conventions and commands.
- [x] Add a `scaffold:rule` script that creates the source, test and doc files, and registers the rule.
- [x] Add a `create-rule` repository skill. The audit and docs skills come at the start of Milestones 4 and 5, once their checklists and templates exist.
- [x] Add a conformance test that runs over every rule and fails unless:
  - the rule is exported and has a test file and a doc page
  - `meta.url` points at that rule's doc page
  - `meta.fixable` matches whether the rule passes a `fix` callback
  - reports pass `messageArgs`
  - every preset references only rules that exist
  - the rule is registered with the nesting test suite from Milestone 3 (a pending test until then)

The conformance test enforces the rules. Skills speed up the writing, and the test catches what they miss. Every rule passes every check.

---

## Milestone 2: Release pipeline

**Outcome:** merging stages a testable RC automatically, and an official release is one button in GitHub with nothing to type. Nothing reaches npm until the owner approves it with 2FA. No token ever needs regenerating, and every npm version carries provenance.

### Current problems

- `NPM_TOKEN` and `GH_TOKEN` are long-lived secrets that have to be replaced by hand.
- The release job runs no lint or tests before publishing.
- `inputs.branch` is interpolated directly into a shell command.
- The package publishes first and merges to `main` afterwards, so a failed merge leaves npm ahead of the repository.
- The `Main` ruleset requires pull requests, so the release commit relies on `GH_TOKEN` holding admin bypass.

### Target design

| Credential today | Replacement | Upkeep |
| --- | --- | --- |
| `NPM_TOKEN` | npm trusted publishing (OIDC) | None. No secret exists. |
| `GH_TOKEN` | GitHub App with ruleset bypass, minting a one-hour token per run | None. The key does not expire unless rotated. |

One workflow, `release.yaml`, handles both paths, so npm needs only one trusted publisher. The version always comes from the branch name: `release/v3.0.0` means `3.0.0`.

**Release candidates run automatically** on a merge into a `release/**` branch, skipping merges that only touch docs or tests:

1. Verify: install, lint, typecheck, build and test.
2. Set the version to `3.0.0-rc.<workflow run number>` in CI only.
3. Stage it for the `next` dist-tag with `npm stage publish`. Nothing is committed back, so there are no CI loops or tag clutter.
4. Approve it under **Staged Packages** on npmjs.com, or with `npm stage approve <stage-id>`, to publish it. Reject RCs you don't need.

Test the latest RC with `npm install -D stylelint-plugin-defensive-css@next`.

**Official releases run manually:** open **Actions**, then **Release**, choose **Run workflow**, and select the release branch. Tick **dry run** to rehearse without pushing, publishing or merging.

1. Verify as above, and confirm the branch merges cleanly into `main` before anything is published.
2. Mint the GitHub App token.
3. Let `release-it` set the version, write the changelog, commit, tag, push and create the GitHub release.
4. Merge the release branch into `main` with a merge commit.
5. Stage the release on npm from the new tag.
6. Approve it on npmjs.com, or with `npm stage approve <stage-id>`. This is the moment it goes live.

Each step skips work that already succeeded, so a failed run can simply be re-run. Staging comes last, so a re-run only repeats it when staging itself failed, and npm is never ahead of the repository. If a staged release is rejected, ship the fix as the next patch version.

Later v2 work uses the same flow from a branch such as `release/v2.10.2`. A release older than the current `latest` publishes to `v2-latest`, and its RCs to `v2-next`, so it never moves `latest` or `next` back to v2. Its GitHub release isn't marked as the latest either.

### Setup steps for the repository owner

These need your npm and GitHub accounts. npm trusted publisher configurations expire if they don't complete a successful publish within 2 days, so do Part A on the day of the first RC.

Do Parts B and C at any time. Do Part A on the day you merge the pull request that adds `release.yaml`: that merge changes the workflow, so it publishes the first RC straight away. npm connections cannot be edited, only deleted and recreated.

#### Part A: npm trusted publisher

1. On npmjs.com, open the package's **Settings**, then **Trusted publishing**, and choose **GitHub Actions**.
2. Enter these values. They are case-sensitive, and npm doesn't validate them until publish time:
   - Organization or user: `yuschick`
   - Repository: `stylelint-plugin-defensive-css`
   - Workflow filename: `release.yaml`
   - Environment name: `npm`
   - Allowed actions: leave **Allow `npm publish`** and **Allow `npm dist-tag`** unchecked, so only `npm stage publish` is allowed and every version needs a 2FA approval

#### Part B: GitHub environment

1. In the repository, open **Settings**, then **Environments**, and create `npm`.
2. Restrict **Deployment branches** to the pattern `release/*`.

#### Part C: GitHub App, replacing `GH_TOKEN`

1. Open **GitHub Settings**, **Developer settings**, **GitHub Apps**, then **New GitHub App**.
2. Name it, set the homepage to the repository, and turn off **Webhook**.
3. Under repository permissions, set **Contents** and **Workflows** to read and write. Leave everything else off. **Workflows** is needed because merging a release into `main` can bring workflow changes with it.
4. Allow installation only on your own account and create the app.
5. Generate a private key, then install the app on this repository only.
6. In the repository's Actions settings, add a variable `RELEASE_APP_CLIENT_ID` with the App's **Client ID**, not its App ID, and a secret `RELEASE_APP_PRIVATE_KEY` with the whole private key file.
7. In **Settings**, **Rules**, add the app to the bypass list with **Always** on the `Main` ruleset, which covers both `main` and `release/**`. Select **Save changes** at the bottom of the page.

#### Part D: After the first successful RC and official-release dry run

1. On npmjs.com, open **Settings**, then **Publishing access**, and select the option that requires 2FA and disallows tokens. OIDC publishing is unaffected.
2. Delete the `NPM_TOKEN` and `GH_TOKEN` repository secrets, and revoke the originals.

### Workflow and configuration changes

- [x] Replace the old workflow with `release.yaml`, triggered by `push` to `release/**` for RCs and `workflow_dispatch` for official releases, with only a dry-run checkbox as input.
- [x] Limit RCs to changes under `src/` and to `package.json`, `package-lock.json`, build config, and the release workflow and its scripts.
- [x] Refuse to run unless the branch name matches `release/v<major>.<minor>.<patch>`.
- [x] Add a concurrency group so two releases can't overlap.
- [x] Set permissions to `id-token: write` and `contents: read`, and run both jobs in the `npm` environment. The App token handles pushes.
- [x] Mint the App token with `actions/create-github-app-token`, in the official job only.
- [x] Use `actions/setup-node` with `registry-url` set, `package-manager-cache: false`, and Node 24.
- [x] Install npm 11.21.3 in the jobs that publish, since Node 24.15 ships 11.12.1, and fail unless npm is 11.15.0 or newer, as staged publishing needs.
- [x] Stage every version with `npm stage publish`, so nothing reaches npm without a 2FA approval.
- [x] Remove the step that writes an auth token to `.npmrc`.
- [x] Set `npm.skipChecks: true` in the `release-it` config, because `npm whoami` has no token under OIDC.
- [x] Remove `requireCleanWorkingDir: false` and `requireBranch: false`, and require `release/*`.
- [x] Pin every action in the release workflow to a commit SHA.
- [x] Install with `--ignore-scripts` in the jobs that can publish.
- [x] Choose the dist-tag from the versions already on npm, so a maintenance release of an older line never moves `latest` or `next`.
- [x] Open the bootstrap pull request to `main` with `release.yaml`, removing the old workflow, so **Run workflow** appears (#258).

**Exit test:** a merge into `release/v3.0.0` stages `3.0.0-rc.<n>`, and once approved it is on `next` with provenance while `latest` stays on v2. A `release-it` dry run also succeeds on the branch and generates the expected changelog.

**Met on December 16, 2026:** `3.0.0-rc.2` was staged, approved and published to `next` with SLSA provenance. The official-release dry run passed, starting the 3.0.0 changelog at `v2.10.1` and choosing the `latest` dist-tag. `NPM_TOKEN` and `GH_TOKEN` are deleted.

### Changelog and release notes

- [x] Use rule names as commit scopes, such as `fix(require-grid-minmax): ...`, so entries say which rule changed.
- [x] Show a **Breaking Changes** section generated from `!` and `BREAKING CHANGE:` footers.
- [x] Hide `build`, `ci`, `chore`, `refactor`, `style` and `test`, so tooling work stays out of user-facing notes. A breaking commit of a hidden type still appears, under both **Breaking Changes** and its own section.
- [x] Publish the same content to `CHANGELOG.md` and the GitHub release.
- [x] Link the migration guide from the 3.0.0 release notes.
- [x] Generate the 3.0.0 changelog from the latest v2 tag on the branch to the release commit. RCs create no tags, so it reads as one complete summary. Once `main` is merged in, that tag is `v2.10.1`, so fixes already shipped in v2 aren't repeated.

The changelog is generated, apart from 3.0.0's, and the migration guide is written by hand. Commits explain what changed, while the guide explains what to do about it.

---

## Milestone 3: Shared architecture

[What remains](#what-remains-in-milestone-3) lists the open work in order. A bullet without a checkbox is a principle, or work that happens in each rule's Milestone 4 audit.

**Outcome:** rules contain only their CSS logic, each kind of parsing has one tested implementation, and the test suite makes deep coverage the easy path.

### Groundwork

These come first, so the refactors start from current dependencies and complete conventions.

- [x] Update every dependency to its latest compatible version. Hold `@types/node` at 22 to match the `engines` floor, so code can't call APIs that Node 22 lacks. TypeScript 7 waits until typescript-eslint and tsdown support it.
- [x] Extend `docs/conventions/` with rules drawn from the existing code, each with a permanent ID:
  - `GEN-03` minimal surface: no option, parameter or export without a caller, and no helper with a single caller unless it names a concept
  - `DOC-*` comments: what a comment explains, TSDoc on exports and file headers
  - `GEN-04` return early, and `TS-10` function declarations for named functions
  - `NAME-*` naming: predicates, iterators, parsers and what they return
  - `RULE-*` rule authoring: each rule states its scope, decisions live in pure functions over values, every problem is reported in one run, and unknown values are never reported
- [x] Move each new convention that a linter can check into `eslint.config.mts`, and add a conformance check for each rule's scope comment (`RULE-01`).

### Rule setup and tree traversal

- [x] Add `createRule()` to replace the option validation, metadata attachment and `createPlugin` setup repeated in all 21 rules. If it mirrors Stylelint's signature, it needs a described TS-03 suppression.
- [x] Choose the parsing stack. Evaluate `@csstools/css-tokenizer`, `@csstools/css-parser-algorithms` and `@csstools/media-query-list-parser`, all of which Stylelint 18 already depends on, and keep `postcss-selector-parser`. The result is in the **Parsing** decision above.
- [x] Add the chosen parsers as runtime dependencies with their first use, in the traversal module: `@csstools/css-tokenizer` and `@csstools/css-parser-algorithms` at `^4.0.3`, and `@csstools/media-query-list-parser` at `^5.0.3`. These match the copies Stylelint 17 and 18 install. `media-query-list-parser` 5.0.3 needs 4.0.3 of the other two.
- [x] Build one tree traversal module in `src/lib/css-context/`, so loops and tree logic live in one place. It is a central part of this library, not a future package of its own:
  - It has one `index.ts` as its public API, with TSDoc on every export.
  - Its type guards narrow, so a caller never needs an assertion. `isAtRule()` is the first guard that takes arguments.
  - It has type tests with `expectTypeOf`, which `npm run typecheck` checks, and a 100% coverage threshold for the folder that every `npm test` enforces.
  - It never throws. Syntax it doesn't recognize, and any parser failure, becomes unknown, so a parser change can't crash Stylelint.
  - It grows by adding table rows, not API: a media feature such as `prefers-contrast`, a vendor alias such as `@-webkit-keyframes`, or an at-rule's classification.
- [x] The module provides only what the existing rules need. Milestone 3 finishes this API (#282), and each item lands with one pilot rule that it fixes. Every other rule moves to the module during its Milestone 4 audit, so no rule is opened twice.
  - **Structure:**
    - [x] `ancestors(node)`, the only upward loop, which stops at the node's `Root` (#275)
    - [x] `followingSiblings(node)`, piloted on `require-dynamic-viewport-height`, the only rule with a sibling loop over CSS nodes (#282)
    - [x] `styleRules(root)`, for rules that select elements, which excludes keyframe selectors such as `from` and `50%`. Piloted on `require-pure-selectors`, which reported `from` and `to` in `@-webkit-keyframes` and `@KEYFRAMES` (#282). `isStyleRule(ruleNode)` takes a `Rule` and doesn't narrow, because a keyframe is a `Rule` too. `getOwner()` uses it, and it's exported when a rule needs it.
  - **Ownership:**
    - [x] `getOwner(decl)`, the block a declaration styles: a style rule, a keyframe, a descriptor block (`@font-face`, `@font-palette-values`, `@view-transition`) or unknown (#276)
    - [x] `getOwnDeclarations(ruleNode)`, which returns the declarations that style the rule's element, including through `@media`, `@supports`, `@container`, `@layer` and a bare `@scope`. It also returns `unresolved` content that may contribute but can't be read, such as `@include`, `@apply`, `@extend`, Less mixin calls, interpolated properties, unknown at-rule blocks and `@scope (<selector>)`. Piloted on `require-flex-wrap`, which counts a nested rule's `flex-wrap` as its own. It also replaces the local version in `no-accidental-hover` (#282).
  - **At-rules:**
    - [x] `getAtRuleName(atRule)`, lowercased, with vendor names resolved only through an explicit alias table (#276, exported in #278)
    - [x] `isAtRule(...names)`, typed so a misspelled name fails to compile, and narrowing, so `ancestors(decl).find(isAtRule('supports'))` returns an `AtRule` without an assertion. Piloted on `require-dynamic-viewport-height`, which replaces its own `isSupportsAtRule()` (#282).
    - [x] `findLayer(node)`, the node's full layer name built from every enclosing `@layer`, so `@layer a { @layer b {} }` and `@layer a.b {}` are both `a.b`. It returns anonymous when any layer in the chain is unnamed, and `undefined` outside any layer. It's unknown when a name can't be read, such as `#{$layer}`. Piloted on `require-at-layer`, which replaces its upward `while` loop (#282).
  - **Conditions:**
    - [x] `getCondition(node)`, the combined condition of every enclosing at-rule, with each at-rule's prelude parsed once and again only when its `params` change (#277)
    - [x] `getCoverage({ condition, within })`, which answers whether a condition always falls within any of the guards in `within`, with `covered`, `not-covered` or `unknown` (#277). `within` also takes other declarations' conditions, so a pairing rule asks whether the requirement applies everywhere the trigger does (#296).
    - [x] typed guard objects for the condition being asked about, such as `{ feature: 'hover', value: 'hover' }`, checked against the media feature table so a misspelled feature or an impossible value fails to compile (#277)
    - [x] a `@supports` guard, so every test whose value uses a dynamic viewport unit counts as the same capability. Piloted on `require-dynamic-viewport-height`, which read any `not` in the params as negated (#282). Capabilities join a table the same way media features do, and a test the module can read but doesn't list, such as `(display: grid)` or `selector()`, is independent.
- [x] Decide how a rule asks about a union or an inverse. A union is the `within` list on `getCoverage()`. An inverse needs no option, because each media feature's values are finite, so `not (forced-colors: active)` is `(forced-colors: none)`. `outside`, `anyOf()` and `not()` wait for a rule that needs them. Guards are typed objects rather than builders, so they need no `NAME-01` or `TS-03` exception.
- [x] Classify at-rules on two axes, condition and ownership (#276, #277). Everything not in this table is unknown, which keeps SCSS, Less and Tailwind names such as `@function`, `@mixin`, `@apply` and `@else` safe until the module knows the syntax.

  | At-rule | Condition | Ownership |
  | --- | --- | --- |
  | `@media` | Parsed | Passes through |
  | `@supports` | Parsed | Passes through |
  | `@container`, `@starting-style` | Independent atom | Passes through |
  | `@layer`, bare `@scope` | None | Passes through |
  | `@scope (<selector>)` | None | Unknown |
  | `@keyframes` and its `-webkit-`, `-moz-` and `-o-` aliases | None | Keyframe |
  | `@font-face`, `@font-palette-values`, `@view-transition` | None | Descriptors |
  | Anything else | Unknown | Unknown, and its contents are unresolved |

- Keep the boundary: the module answers where and when a node applies. What a value contains, such as the `px` in `@media` params for `no-fixed-sizes`, belongs to the value helpers.
- Rules ask about declarations, not rules, so `.a:hover { @media (hover: hover) { color: red } }` is judged by the declaration's condition. `no-accidental-hover` does this for every declaration its `:hover` applies to, nested rules included (#285). `require-forced-colors-focus` does since its audit (#324).
- [x] Deliver it in small steps, each tested before the next:
  - **First:** `ancestors()` with its tooling, which replaces `hasMatchingAncestor` in its 9 files and removes `src/utils/traversal.ts`, with no change to what rules report. The tooling is the `@package-lib` alias in `tsconfig.json` and `vitest.config.ts`, and the Vitest v8 coverage provider (#275).
  - **Then:** structure and ownership piloted on `require-system-font-fallback` (#276), then conditions piloted on `no-accidental-hover` (#277). Each media feature then joined the table with the rule that needed it: `prefers-reduced-motion` (#278) and `forced-colors` (#280).
  - **Then:** each remaining API item above, with its pilot rule, as one commit each in #282: `followingSiblings()` and `isAtRule()` on `require-dynamic-viewport-height`, `styleRules()` on `require-pure-selectors`, `findLayer()` on `require-at-layer`, `getOwnDeclarations()` on `require-flex-wrap` and `no-accidental-hover`, and the `@supports` guard on `require-dynamic-viewport-height`.
  - **Name fixes:** changes to letter case and vendor prefix handling are called out as fixes in each rule's pull request.
- Rules on the module so far: `no-accidental-hover`, `require-at-layer`, `require-dynamic-viewport-height`, `require-flex-wrap`, `require-forced-colors-focus`, `require-prefers-reduced-motion`, `require-pure-selectors` and `require-system-font-fallback`. Each pilot moved only the code its item replaced, so some keep other traversal code until their audit. Three more call `ancestors()` but keep other traversal code.
- [x] Add shared helpers for:
  - finding functions and dimensions in values (done in the css-values module: `getDimensions()` in #286, and `getFunctions()` in #287, piloted on `require-custom-property-fallback`)
  - walking selectors, including `:not()` and selector lists (done in the selector module, #283)
  - normalizing property and function case (done: `normalizeProperty()` in `src/utils/property.ts`, which keeps the case of custom properties, piloted on `require-flex-wrap` in #289, while `getFunctions()` and `getDimensions()` already give lowercase names. Each other rule moves to it in its audit.)
  - skipping non-standard syntax such as SCSS and Less (done: `isStandardSyntaxRule()` and `isStandardSyntaxDeclaration()` in `src/lib/css-context/standard-syntax.ts`, ported from Stylelint's utilities, which its docs ask plugins to copy rather than import, #292. `styleRules()` and `getOwner()` use them, so a `%placeholder` or `.mixin()` is not a style rule. Piloted on `require-flex-wrap` and `require-system-font-fallback`. Each other rule that walks declarations moves to it in its audit.)
  - matching `ignore` patterns using Stylelint's string and `/regex/` conventions (done: `matchesIgnorePattern()` in `src/utils/ignore.ts`, #291)

### Conditions and inverses

Conditions are evaluated with one model instead of pattern matching, so an inverse form gets the same result as its positive equivalent.

- [x] Give each discrete media feature its set of possible values, such as `hover: none | hover` and `prefers-reduced-motion: no-preference | reduce`.
- [x] Evaluate a query as the values it allows: `not` takes the complement, `and` intersects, and commas and `or` combine. A boolean form such as `(hover)` allows every value except `none`. Nested at-rules combine with `and`.
- [x] A context is guarded by a condition when every combination of values it allows also satisfies the condition. The sets are small, so every combination is checked.
- [x] Sort each part of a condition into one of three classes:
  - **Modelled:** discrete media features, whose values are checked exactly. These start with `hover`, `any-hover`, `prefers-reduced-motion` and `forced-colors`.
  - **Independent:** anything else the module can read, such as a media type, `width` or `(hover: maybe)`, an `@container` query, an `@supports` test, and `@starting-style`. Each may be true, and independent parts are assumed to be possible together, so `screen and (min-width: 40em) and (max-width: 60em)` can apply. Only a modelled guard covers a node, so `.btn:hover` inside that query is reported. An impossible combination, such as `(min-width: 60em) and (max-width: 40em)`, is still treated as possible: it never applies, so reporting it costs nothing, while distrusting every pair of independent parts would hide real problems.
  - **Unknown:** params that can't be parsed such as `#{$q}`, `@phone` and `${mq}`, custom media such as `(--narrow)`, and unknown at-rules such as `@include`. Any of these may hide a guard.
- [x] Define the three answers exactly:
  - **Covered:** no combination of values makes the condition true and the one asked about false.
  - **Not covered:** some combination of modelled values makes the condition true and the one asked about false, and the condition has no unknown part.
  - **Unknown:** a combination leaves the condition possibly true and the one asked about false, but the condition has an unknown part, which may be the guard. Unknown is never reported.
- [x] A condition that can never apply, such as `(prefers-reduced-motion: no-preference)` nested inside `(prefers-reduced-motion: reduce)`, is covered by everything.
- [x] Match feature names and values regardless of case.
- Apply the same model to `@supports not (…)` and `@container`. `@supports` is done (#282), and `@container` stays independent until a rule needs it.
- [x] Give selectors polarity (#283): `:not()` flips it, while `:is()`, `:where()` and `:has()` keep it. A pseudo-class counts as used only when its polarity is positive, so `:not(:not(:focus))` is `:focus`, and `:focus:not(:focus-visible)` is the focus-visible fallback. `getUsedPseudoClasses()` in the selector module answers this.
- [x] Count any input that can hover: `(any-hover: hover)` is a guard as well as `(hover: hover)`.
- [x] Test the model against every row of this table, in both directions. The first three rows are tested (#278), and `forced-colors` has its own (#280). The `:focus` row is tested in the selector module (#283). `pointer` joins the table with a rule that needs it.

| Written | Equivalent to |
| --- | --- |
| `(prefers-reduced-motion: reduce)` | `not (prefers-reduced-motion: no-preference)`, `(prefers-reduced-motion)` |
| `(prefers-reduced-motion: no-preference)` | `not (prefers-reduced-motion: reduce)`, `not all and (prefers-reduced-motion: reduce)` |
| `(hover: hover)` | `not (hover: none)`, `(hover)` |
| `not (pointer: coarse)` | `(pointer: none), (pointer: fine)`, which is wider than `(pointer: fine)` alone |
| `:focus` | `:not(:not(:focus))`, `:is(:focus)` |

### Values and custom properties

- [x] Parse values with the tokenizer, in `src/lib/css-values/`. `getDimensions(decl)` gives each number with a unit, where it is, and the functions and blocks that enclose it, so a rule can tell `var()` from `minmax()`. Piloted on `require-grid-minmax` (#286).
- [x] Check a `var()` fallback as a candidate value, as in `var(--x, 1fr)` (#286).
- Read `@property` registrations in the same file. A `syntax` such as `<length>` rules out values a rule looks for, such as `fr`, even when the value itself is unknown. No rule needs this yet, because an unknown value is never reported, so it waits for one that does (`GEN-03`).
- Leave a value that is still unknown unreported. `require-grid-minmax` does, including a `1fr` in arithmetic or an unfamiliar function (#286). The other rules follow in their audits.

Reading the definitions of custom properties was explored in Milestone 9 and decided against.

### Performance

The plugin must never be the reason someone's lint is slow.

- [x] Cache parsed selectors, media params and values per node in a `WeakMap`, stored with the raw string so a fix that changes it invalidates the entry. Selectors and conditions are cached. Values are not, because the benchmark shows each rule parses a declaration's value at most once, and the two rules that parse values rarely read the same declaration, so a cache would almost never be hit (#300). Revisit when more rules move onto the values module in their audits.
- Check cheaply before parsing, such as testing a selector for `hover` before running the selector parser, in line with returning early. The benchmark found the first case: `require-custom-property-fallback` parses every declaration, and testing for `var(` first cuts its time by a third with the same reports, so its audit added the check (#300, #316).
- Walk with property filters such as `walkDecls(/^display$/i)` instead of visiting every node.
- Stop each upward search at its first answer. This shortens the check for a single node only. Every node is still checked, so all of a file's problems are reported in one run, never revealed one fix at a time.
- [x] Add a benchmark that lints vendored stylesheets with Stylelint's `TIMING`, reporting each rule's time next to Stylelint's built-in rules. Record it for 2.10.1 in `baselines/2.10.1/`, like the nesting baseline. Done as the real-world and performance parts of `npm run baseline`, over Bootstrap 5.3.9 as CSS and SCSS, Open Props, Pico and modern-normalize in `scripts/baseline/fixtures/` (#300).

### Test utilities

- [x] Range markers: write `a { «display: flex»; }`, and the adapter strips the markers and checks `line`, `column`, `endLine` and `endColumn`. Piloted on `require-custom-property-fallback` (#293).
- [x] A `parsers: ['scss', 'less']` option that reruns a rule's cases under each custom syntax, reported as its own clearly labeled group. Piloted on `require-flex-wrap` (#293). Every rule passed under both parsers when it landed.
- [x] Run every fix twice, and fail unless the second run changes nothing (#293).
- [x] `testStandardOptions({ ignore, reject, ruleName })`, which generates the `disableFix`, custom `message` with `%s`, `severity`, and string and `/regex/` `ignore` cases from one reject case. The conformance test requires every rule to call it, and to give `ignore` when the rule has the option (#297). A custom message given as a function also checks that the `messageArgs` rebuild the rule's own message. Three rules are exempt until their audit: `no-fixed-sizes` changes its message with its severity, `require-dynamic-viewport-height` defaults some properties to `warning`, and `no-unsafe-will-change` lists property names in `ignore`, without the `/regex/` convention.
- [x] Opt-in case variants that uppercase property names and keywords, but never selectors, because class names are case-sensitive. `caseVariants: true`, piloted on `require-flex-wrap` (#293). When it landed, 13 rules failed it, so each opts in during its audit.
- [x] A test proving a file with several problems reports all of them in one run. The adapter joins every reject case of a `testRule()` call into one file, for every rule (#293).

### Test output and run history

- [x] Add a custom Vitest reporter: a banner, then one row per rule with its test count and time, then rows for the conformance test, the nesting matrix, each parser, the library and the utilities, then Vitest's summary. Failures print Vitest's full output. CI and non-interactive runs use the default and `github-actions` reporters (#302). The doc examples get their row when Milestone 6 tests them.
- [x] Add `npm run test:compat`, which packs the package, installs the tarball into a temporary project for each supported Stylelint version, and lints a fixture with known results under each parser. CI tests the source today, so this is the first test of what users actually install. Done with a `Compatibility` CI job: it installs without `--legacy-peer-deps`, so npm checks the peer range, and lints CSS, SCSS and Less fixtures with Stylelint's CLI through the `strict` preset (#301).
- [x] Record every test run: the time, commit, branch, whether there were uncommitted changes, which tests ran, Node, Stylelint, the OS and CPU, the total time and each group's time (#302).
  - Local runs append to a gitignored `.test-history/runs.jsonl`, and `npm run test:history` shows the trend across full runs.
  - CI runs write the record to the job summary and upload it as an artifact.
  - Each official release commits a snapshot with the benchmark results to `baselines/<version>/`, so the history stays in the repository. Moved to [Milestone 10](#milestone-10-release), because it belongs to the release workflow.

### Nesting and selector model

Stylelint lints source code, so the differences that matter are in how nesting is written. Lightning CSS and `postcss-nesting` accept the native syntax, and mainly change the compiled output. `postcss-nested`, SCSS and Less add forms that have no native equivalent.

| Group | Forms to cover |
| --- | --- |
| Native, explicit | `& .b`, `&.b`, `&:hover`, `& > .b`, `.b &`, `& + &` |
| Native, implicit | `.a { .b {} }`, `.a { > .b {} }`, `.a { :hover {} }` |
| Chained and compound | `.a.b`, `.a:hover.b`, `&.a.b:hover`, `.a .b:hover > .c` |
| Selector lists | `.a, .b { &:hover {} }`, `.a { &:hover, .b & {} }` |
| Functional pseudo-classes | `:is()`, `:where()`, `:not()`, `:has()`, including `&` inside them |
| Nested at-rules | `@media`, `@supports`, `@container` and `@layer` inside a rule, and rules inside each of those, at multiple depths |
| Scoping | `@scope`, with `:scope` and `&` |
| Preprocessor only | `&__element`, `&-suffix`, `#{&}`, `@at-root`, Less mixins and guards |
| Legacy | `@nest`, which only needs to not crash a rule |

- [x] Start with a spike: run all 21 rules against this matrix and record what each one does before any refactoring. `npm run baseline` records it in [`baselines/2.10.1/`](baselines/2.10.1/summary.md), as part of the 2.10.1 baseline:
  - 802 of 872 nested forms give the same result as their flat equivalent, and none crash.
  - 20 of 44 coverage cases are correct for the four pairing rules.
  - The current code gives the same result as 2.10.1 in every case.
  - The defects found are in the Milestone 4 table. Most come from walking every nested declaration as if it were the rule's own.
- [x] Decide whether `@scope (.p) { div {} }` is pure for `require-pure-selectors`, as `.p div` is, since the scope root limits where `div` matches. It's not reported: `@scope (<selector>)` leaves a selector unresolved, and unresolved is never reported (#284).
- [x] Decide deliberately how rules treat forms they can't resolve. A form only a preprocessor can resolve, such as SCSS `#{&}`, `@at-root`, `&__element` or a Less guard, and legacy `@nest`, may be skipped without a report, but never reports more than its flat form and never crashes (`RULE-04`). The nesting test suite checks every rule against this (#298).
- [x] Build a selector module in `src/lib/css-selectors/`, to the same standard as css-context: one `index.ts`, TSDoc on every export, full coverage, and it never throws. Each step lands with one pilot rule:
  - [x] Read selectors as written: `getSelectors(ruleNode)` gives each selector in the list, parsed once per rule, `getUsedPseudoClasses()` applies polarity, and `getCompound()` gives the parts that test the same element. Piloted on `require-focus-visible` (#283).
  - [x] Resolve nested selectors against their parents: `resolveSelector()` gives one flat selector for each selector in the parents' lists, using `@csstools/selector-resolve-nested`, as Stylelint 17 and 18 do. Piloted on `require-pure-selectors`, which reported `.p { div {} }` but not `.p div` (#284).
  - [x] Clearly mark selectors it cannot resolve: `resolveSelector()` gives `undefined`, so each rule handles them deliberately. The resolver doesn't detect them, and turns SCSS `.a { &__x {} }` into `__x.a` without an error, so the module catches preprocessor forms first (#284).
- [x] Add a guard check, piloted on `no-accidental-hover` (#285), that sees conditions on either side of a nested selector, such as `@media (hover: hover) { .a { &:hover {} } }` and `.a { @media (hover: hover) { &:hover {} } }`. Each declaration is reported once, on the nearest rule that writes `:hover`. It follows `getNestedRules()` in css-context and `shouldMatchParent()` in the selector module instead of resolving selectors, so `&__link:hover { .icon {} }` is still judged when a parent can't be resolved.
- [x] Apply one coverage principle to rules that pair declarations: the required declaration must apply everywhere the triggering declaration applies. Piloted on `require-flex-wrap` (#296). The other pairing rules follow in their audits. `& {}` and `&.b` still count as different elements, because `getOwnDeclarations()` reads only the rule's own block, so 3 of its 11 coverage cases still differ. Its audit fixed them with `isOwnedByParent()` and `getParentDeclarations()` (#305).
  - A nested `.b` never satisfies `.a`, because it targets a different element.
  - `.a { display: flex; @media (min-width: 40em) { flex-wrap: wrap } }` is reported, because `flex-wrap` is undefined below 40em.
  - `.a { @media (min-width: 40em) { display: flex; flex-wrap: wrap } }` passes, because both declarations share the same condition.
  - The requirement can be several declarations, so the trigger's condition is checked against all of their conditions together. `.a { display: flex; @media (width < 40em) { flex-wrap: wrap } @media (width >= 40em) { flex-wrap: wrap } }` is unknown until range features are modelled, so it isn't reported.
  - Coverage that can't be decided is unknown, and unknown is never reported (`RULE-04`). Unresolved content, such as an `@include` that may supply the requirement, also makes a missing requirement unknown.
  - Independent parts written the same way, apart from whitespace and comments, are the same condition. Different parts may be related in ways the module can't see, so a report needs a case that doesn't depend on how they relate: the trigger's parts are assumed possible together, and a part found only in the requirements is assumed possible either way on its own. `(min-width: 60em)` against `(min-width: 40em)` is therefore unknown, not reported.
- [x] Add a shared nesting test suite, `testNesting()`, which every rule calls (#298). The forms live in `scripts/baseline/nesting-forms.ts`, shared with `npm run baseline`. Each rule lists the differences it still has in `differences`, with the reason, and the list may only shrink. When it landed, 8 rules had differences: mostly duplicate reports from the three pairing rules that walk nested rules as their own, plus `no-list-style-none`, `require-at-layer`, the `& {}` and `&.b` coverage cases in `require-flex-wrap`, and selector lists in `no-accidental-hover` and `require-focus-visible`.
  - **Equivalence:** flat cases are rewritten into nested forms automatically, and must produce the same result as the flat version.
  - **Fixtures:** cases that can't be generated, such as guards and declaration pairing, are written by hand for each rule.
  - **Parsers:** cases run with the default parser, `postcss-scss` and `postcss-less`.
  - **Autofix:** fixes on nested code produce valid output that is stable when run twice.
- Record any intentional difference from the flat result in the rule's test file and docs. The test file records each in `differences` (#298), and the docs follow in Milestone 6.

### Adopt Stylelint's built-in behavior

- [x] Replace the custom `fix` option with Stylelint's `disableFix`. **Breaking.**
- [x] Pass `messageArgs` to `report()` so custom `message` options work.
- [x] Stop declaring `severity` in rule validation, and remove redundant `severity: 'error'` from presets where possible. Per-axis severities stay.
- [x] Give each rule its own `meta.url`, pointing at its `README.md`.
- Report precise ranges with `index` and `endIndex` where a problem is narrower than its node.
- Use `result.stylelint.postcss` when creating nodes. It is new in Stylelint 18, so 16 and 17 need a fallback. No rule creates a node today, so this waits for one that does (`GEN-03`).
- [x] Decide where `utils.checkAgainstRule()` does a built-in rule's work (#299). It was planned only for `no-fixed-sizes`, whose audit found it couldn't do the work (#326). The [overlap review](#overlap-with-stylelints-built-in-rules) records every decision.
- [x] Review each rule for overlap with built-in rules (#299).

---

## Milestone 4: Audit of the existing rules

**Outcome:** all 21 rules are migrated to the shared architecture and each passes the same checklist.

Every rule gets one pull request. Each case below starts as a failing test.

- [x] Add an `audit-rule` repository skill that walks through the checklist below.
- [x] Remove each audited rule from the conformance test's exemption lists. Only the `docs` list is left, for Milestone 6.
- [x] Move each rule onto the css-context module during its audit, replacing direct `.parent` reads and `walkRules`, which visits keyframe selectors, with `styleRules()`. The last of them went with `require-forced-colors-focus` (#324). The three pairing rules that used it moved in #306, #307 and #308. `no-fixed-sizes` reads `@media` params for `px` with the value helpers (#326). `require-pure-selectors` walked selector nodes with `next()` and `prev()` until its audit (#310).
- [x] Add lint restrictions against `.parent` and `walkRules` in `src/`, outside `css-context` and `css-selectors` (#328). Three rules still read the parent of a selector node, and now use `enclosingPseudos()` from `css-selectors`.
- [x] Enable `@typescript-eslint/consistent-type-assertions` to enforce TS-09 (#328). Two assertions remain, in scripts that read JSON the repository wrote itself, and each has a suppression with its reason.

### Audit checklist

Every rule was audited against each item, and a new rule must meet them too.

- [x] Uses the shared parsers instead of regular expressions on raw values
- [x] Uses the traversal module for all tree navigation
- [x] Compares property names with `normalizeProperty()`, and skips non-standard syntax with `isStandardSyntaxRule()` and `isStandardSyntaxDeclaration()`
- [x] A rule that pairs declarations requires the requirement wherever the trigger applies, judged with `isCoveredOrUnknown()`, which wraps `getCoverage()` (#296, #307), and reads requirements from a nested `& {}` and from the parents of a rule that narrows them with `isOwnedByParent()` and `getParentDeclarations()` (#305). All of it is now one function, `uncoveredTriggers()` (#335).
- [x] Handles uppercase and mixed-case CSS, and its tests set `caseVariants: true`
- [x] Gives inverse conditions and selectors the same result as their positive equivalents
- [x] Reports every problem in a file in one run
- [x] Passes the shared nesting test suite for every form in the Milestone 3 matrix
- [x] Ignores matches inside strings, comments, URLs and longer identifiers
- [x] Handles selector lists item by item
- [x] Handles `var()`, `calc()` and nested functions
- [x] Handles logical properties where a physical one is checked
- [x] Reports the correct source range, asserted with range markers
- [x] Walks with a property filter where it can, and checks cheaply before parsing
- [x] Never reports a value, condition or selector it can't resolve (`RULE-04`)
- [x] Records any intentional difference from the flat result in its test file and docs
- [x] Autofix output is valid CSS and stable when run twice
- [x] Tested with SCSS and Less syntaxes where relevant
- [x] Tested with `disableFix`, custom `message`, `severity` and `ignore`

### Overlap with Stylelint's built-in rules

Every rule was reviewed against Stylelint's built-in rules before the audits, so no audit polishes code that should change or go (#299). Each built-in below exists in Stylelint 16.7, the supported floor. A rule not listed has no built-in equivalent.

| Rule | Built-in | Decision |
| --- | --- | --- |
| `require-system-font-fallback` | `font-family-no-missing-generic-family-keyword` | **Breaking:** remove `strict`, which requires a generic family exactly as the built-in does. The rule keeps its default mode, where a web-safe font such as Arial also counts. The docs and migration entry point to the built-in, and its `ignoreFontFamilies`. Done in #309. The `strict` preset uses the default mode, because the plugin's presets don't enable Stylelint's own rules. |
| `require-pure-selectors` | `selector-max-type` | **Breaking:** remove `strict`, which reports any element as `selector-max-type: 0` does. The rule keeps its default mode, which requires at least one class or ID. The docs and migration entry point to `selector-max-type: [0, { ignoreTypes }]`. Done in #310. The `strict` preset uses the default mode. |
| `no-fixed-sizes` | `declaration-property-unit-disallowed-list`, `media-feature-name-unit-allowed-list` | Keep the rule and its own check, with one message for every severity. The plan was to run the built-ins through `checkAgainstRule()`, but they report every `px`, including in `clamp(200px, 50%, 800px)`, `minmax(200px, 1fr)` and `0px`, which this rule allows, and miss an uppercase `WIDTH`. Each result would need checking again with our own value helpers, which already find each `px`, so `createRule()` needs no async `lint`. Done in #326. |
| `require-dynamic-viewport-height` | `declaration-property-unit-disallowed-list` | Keep. The built-in can't tell a `vh` fallback from a mistake, and has no fix. |
| `require-focus-visible` | `selector-pseudo-class-disallowed-list` | Keep. The built-in reports `:not(:focus)` and the `:focus:not(:focus-visible)` fallback. |
| `no-list-style-none` | `declaration-property-value-disallowed-list` | Keep. The built-in has no fix, and can't exempt lists in a `nav`. |
| `no-user-select-none` | `declaration-property-value-disallowed-list` | Keep. The built-in can't ignore by selector. |
| `no-mixed-vendor-prefixes` | `selector-no-vendor-prefix` | Keep. The built-in disallows every prefix, while the rule only splits different vendors' prefixes into their own rules. |

### Confirmed defects

The audits fixed every defect listed here except these two, which concern how options are read and needed one decision for every rule. Milestone 5 fixed both.

| Rule | Input | Current result | Expected |
| --- | --- | --- | --- |
| `require-background-repeat`, `require-overscroll-behavior`, `require-scrollbar-gutter` | An axis option of `[false, { severity: 'warning' }]` | Still checked | Turned off, as in `require-named-grid-lines` (#318), done in #331 |
| Rules with an option of `[boolean, { severity }]` | The option as `{ severity: 'warning' }`, without the array | Accepted, but the severity is ignored | Rejected as a misconfiguration, done in #330 |

### Rules audited

Tick off as each rule's pull request merges.

- [x] `no-accidental-hover` (#311)
- [x] `no-fixed-sizes` (#326)
- [x] `no-list-style-none` (#314)
- [x] `no-mixed-vendor-prefixes` (#319)
- [x] `no-unsafe-clamp-font-size` (#320)
- [x] `no-unsafe-will-change` (#321)
- [x] `no-user-select-none` (#313)
- [x] `require-at-layer` (#322)
- [x] `require-background-repeat` (#306)
- [x] `require-custom-property-fallback` (#316)
- [x] `require-dynamic-viewport-height` (#323)
- [x] `require-flex-wrap` (#305)
- [x] `require-focus-visible` (#312)
- [x] `require-forced-colors-focus` (#324)
- [x] `require-grid-minmax` (#317)
- [x] `require-named-grid-lines` (#318)
- [x] `require-overscroll-behavior` (#307)
- [x] `require-prefers-reduced-motion` (#325)
- [x] `require-pure-selectors` (#310)
- [x] `require-scrollbar-gutter` (#308)
- [x] `require-system-font-fallback` (#309)

---

## Milestone 5: Code refinement

**Outcome:** a smaller, faster and more consistent codebase, with less technical debt and one clear way to do each thing.

Milestone 4 audits one rule per pull request, so nobody looks at the code as a whole until it ends. This milestone does, once every rule has its final shape and shared code has all its callers. It comes before the docs, new rules and custom property resolution, so they build on the refined code.

### Ground rules

- Refactors change no behavior: the rule tests, `scripts/compat/expected.json` and the nesting baseline stay the same. A defect found on the way gets its own `fix` pull request, with a failing test first and a migration entry if it is breaking.
- Review the whole codebase: `src/`, `test/`, `scripts/` and the build, lint and CI config.
- One theme per pull request, such as one shared helper and every caller it replaces. This is the exception to one rule per pull request, because no rule's behavior changes.
- Prefer deleting code to moving it. Shared code still needs a real use (`GEN-03`), so a repeat that only looks similar stays where it is.

### Survey

- [x] Record the starting point: lines of code, package size, full test time, and the `performance` and `real-world` parts of `npm run baseline`, all on one machine.
- [x] Review the codebase against each section below, and list every finding here with its files and a decision: do it, or leave it with a reason. The work below starts from this list.

#### Starting point

Recorded on December 26, 2026 at `67acb24`, on an Apple A18 Pro with Node 24.15.0 and Stylelint 18.2.0.

| Measure | Start |
| --- | --- |
| Lines in `src/`, without tests | 9,459 |
| Lines of tests, in `src/` and `test/` | 16,451 |
| Lines in `scripts/`, without fixtures | 2,955 |
| Shipped JavaScript | 193,490 bytes, 49,878 gzipped |
| Tarball | 68,598 bytes, 265,394 unpacked |
| Full test run | 7.2 s for 9,964 tests |
| All 21 rules on the real-world fixtures | 180.7 ms |
| Slowest rules in that run | `require-background-repeat` 37.3 ms, `require-custom-property-fallback` 18.5 ms, `require-focus-visible` 18.0 ms, `no-accidental-hover` 15.9 ms |
| Problems on the real-world fixtures | 6,249, with no errors |

A selector is parsed once and cached, so in a run of every rule, the first rule to read it pays for it. That is why `require-background-repeat` looks four times slower than the other pairing rules. Compare a rule's time on its own as well.

#### Result

Recorded on December 27, 2026 at `617c25e`, on the same machine and Node version, with Stylelint 18.3.0.

| Measure | Start | Result |
| --- | --- | --- |
| Lines in `src/`, without tests | 9,459 | 9,354 |
| Lines of tests, in `src/` and `test/` | 16,451 | 17,075 |
| Lines in `scripts/`, without fixtures | 2,955 | 2,962 |
| Shipped JavaScript | 193,490 bytes, 49,878 gzipped | 190,616 bytes, 48,780 gzipped |
| Tarball | 68,598 bytes, 265,394 unpacked | 68,531 bytes, 262,672 unpacked |
| Full test run | 7.2 s for 9,964 tests | 8.5 s for 10,364 tests |
| Problems on the real-world fixtures | 6,249, with no errors | 6,249, with no errors |

Speed changes from one session to the next, so both versions were built and timed again in one session, with Stylelint 18.3.0. These are medians, of 7 runs for all rules together and 3 for each rule on its own:

| Measure | Start | Result |
| --- | --- | --- |
| All 21 rules on the real-world fixtures | 197.6 ms | 182.0 ms |
| `require-background-repeat` on its own | 57.5 ms | 23.4 ms |
| `require-overscroll-behavior` on its own | 55.6 ms | 23.9 ms |
| `require-scrollbar-gutter` on its own | 54.3 ms | 24.4 ms |
| `require-flex-wrap` on its own | 52.6 ms | 26.6 ms |

The other 17 rules are within 1.3 ms of their start. The full test run takes longer, with 400 more tests.

#### Legacy pseudo-elements

`no-unsafe-will-change` reported `*::before`, but not `*:before`, the older spelling of the same pseudo-element. Comparing both spellings in every rule found two more: `require-prefers-reduced-motion` and `require-dynamic-viewport-height` didn't see that `.a::before` overrides `.a:before`. **Breaking.** Fixed in #346.

#### Findings to do

Each row is one pull request, in this order. Options come first, because the shared option code takes its final shape there.

| # | Finding | Where | Change |
| --- | --- | --- | --- |
| 1 | Every option of the plugin accepts some value it can't use. Stylelint validates each item of an array on its own, so `[true, { severity }]` is checked as `true` and then `{ severity }`, and a list option can't tell `".grid"` from `[".grid"]`. **15 options crash Stylelint:** the 8 on/off options outside `properties`, on `[true]`, and the 7 list options, such as `ignore`, on a single string. The others are misread: `maxRatio: [1, 9]` turns the check off, `ignoreAttributeModifiers: [false]` turns it on, and `properties: [{ width: false }]` and a misspelled `{ sverity: 'warning' }` in `properties` are ignored. | `create-rule.ts`, `validation.ts`, and the 14 rules with options | Validate each option's whole value in `createRule()`. **Breaking.** Done in #330. |
| 2 | `[false, { severity }]` still checks the axis, because 3 rules compare the option with `false`. Reading `boolean \| [boolean, { severity }]` is written out in 7 rules, in 3 ways. | `require-background-repeat`, `require-overscroll-behavior`, `require-scrollbar-gutter`, and the 4 other rules with the option | One function that reads the option, used by all 7. **Breaking.** Done in #331. |
| 3 | `getParentDeclarations()` parses a rule's selector before it checks that the rule has a parent, so the pairing rules parse every top-level selector for nothing. In a trial, checking first took each of the four from about 48 ms to 23 ms on its own. `require-background-repeat` also tests every declaration's syntax before its property. | `owner.ts`, `require-background-repeat/rule.ts` | Check the cheap condition first. Done in #332: each of the four takes 21 to 25 ms on its own, from 50 to 54 ms. |
| 4 | Unused code: `src/configs/index.d.ts`, which is neither shipped nor imported, 5 exports used only in their own file, `HISTORY_DIR`, and 12 exported types nothing imports. | Knip's report | Remove them, and run Knip in CI. Its one false alarm is the compat config, which a script loads by path. Done in #333, as `npm run check:unused`. |
| 5 | 7 of the 8 conformance exemption lists are empty. | `conformance.test.ts` | Keep a list only for `docs`. Done in #334, as `UNDOCUMENTED_RULES`. |
| 6 | The four pairing rules repeat the same walk: skip `& {}`, collect the element's and its parents' declarations, stop on unreadable content, compare conditions, and report the declaration without its `!important`. | `require-flex-wrap`, `require-background-repeat`, `require-overscroll-behavior`, `require-scrollbar-gutter` | One shared walk that gives each uncovered trigger. `require-forced-colors-focus` keeps its own, because it judges a removal and what restores it. Done in #335, as `uncoveredTriggers()`. |
| 7 | "The flat selectors of a rule, or as written when only a preprocessor can resolve them" is written out in 6 places. | `ignore.ts`, `no-accidental-hover`, `no-list-style-none`, `no-unsafe-will-change`, `require-focus-visible`, `require-forced-colors-focus` | A function in `css-selectors`. Done in #336, as `getFlatSelectors()`. |
| 8 | The values module repeats its own basics: top-level parts are filtered in 7 files, a value is split at commas by 5 functions, and `unknownFunctions` and `isVariable()` are copied in 3 files. | `font-families.ts`, `font-size-clamps.ts`, `grid-tracks.ts`, `keywords.ts`, `list-items.ts`, `list-style.ts`, `value-parts.ts` | Shared helpers inside `css-values`. This also simplifies `addPart()` in `list-items.ts`. Done in #337, in `parts.ts`. |
| 9 | Small repeats: `require-flex-wrap` has its own copy of `globalKeywords`, two rules share a vendor prefix pattern, and 4 rules test for `:is()` or `:where()`, two of them to ask whether a pseudo-class tests the subject. | `css.ts` and those rules | One definition each, in the module that matches it. Done in #338. The two rules that ask about the subject only look alike, so they share the test for `:is()` and `:where()`, not the question. |
| 10 | The longest and deepest functions: `getCoverage()`, and the loops in `require-focus-visible` and `require-system-font-fallback`. | Those files | Split where a name explains a step. Done in #339. |
| 11 | Leftovers: a comment in `overflow.ts` about a function that moved, one in `component-values.ts` over the line length, and one in `require-background-repeat/utils.ts` on a type instead of its function. `MAX_RESOLVED_SELECTORS` breaks `NAME-04`. | Those files, `resolve.ts` | Correct them. Done in #340. |
| 12 | Three rules have a second logic file, such as `cascade.ts`, which `FS-04` doesn't mention. | `structure.md` | Allow a file named after what it holds. Done in #340. |
| 13 | Messages follow no one pattern: some open with `Expected` or `Unexpected`, others with `Avoid`, `Use` or `The`, and only some link to a page. | Every `meta.ts` | One pattern for all. The link belongs in `meta.url`. **Breaking** for anyone who matches message text. Done in #341, as `RULE-06`. |
| 14 | The scaffold, `create-rule` and `AGENTS.md` describe the shape from before this milestone. | Those files | Update them last. Done in #342. |

#### Decisions on options

- `{ severity: 'warning' }` without the array is rejected, as are `[true]` and `[]`. The docs have only ever shown `boolean | [boolean, { severity }]`.
- A list option takes a single value too, so `ignore: ".grid"` means `[".grid"]`, as in Stylelint's built-in rules (`RULE-05`).
- An invalid regular expression in `ignore`, such as `"/(/"`, is reported as a misconfiguration. Stylelint's built-in rules throw, but a mistake in a config should never crash a run.

#### Findings left as they are

| Finding | Reason |
| --- | --- |
| `getOverrides()` is similar in `require-forced-colors-focus` and `require-prefers-reduced-motion` | Two uses with different inputs. A third is the signal to share it (`GEN-03`). |
| `getTruth()` and `isStandardSyntaxSelector()` have many branches | One flat branch per case. Splitting them would hide the list. |
| Keyword and function lists that Stylelint also has, such as color functions | Only `longhandSubPropertiesOfShorthandProperties` is public in `stylelint.reference`. |
| `standard-syntax.ts` | Compared with Stylelint 18.2.0, and nothing is missing. |
| The 5 runtime dependencies | Each is imported by `src/`. |
| Lint suppressions | 6 in our own code, all permanent, each with its reason. There is no `TODO` outside the scaffold's templates and the fixtures. |
| Caching parsed values | Profiles of the slowest rules show no single cost to remove. Tried again after finding 3: with a cache, a run of every rule takes 181 ms instead of 179 ms, because parsing every value takes only 8 ms of it (#332). |
| `css.ts`, `types.ts`, `independent.ts` and `media-features.ts` have no test file of their own | They hold data, or are covered fully through `condition.test.ts` and `coverage.test.ts`. |

### Dead code

- [x] Remove unused files, exports, types, parameters, options, test helpers, fixtures and dependencies. An export used only by its own test counts as unused.
- [x] Remove what the audits left behind, such as exports whose last caller moved to a shared module.
- [x] Delete the conformance test's exemption mechanism for each list that is empty. The audits emptied every list except `docs`, which Milestone 6 owns.
- [x] Evaluate a tool such as Knip to find unused files, exports and dependencies, and run it in CI if its reports are reliable. ESLint and TypeScript don't report an unused export. Knip runs in CI (#333). It counts a test as a use, so an export used only by its own test needs `npx knip --production`, which found types but no functions.

### Shared logic

- [x] Compare all 21 rules side by side for repeated logic, and move each real repeat to `src/lib/` or `src/utils/`. Known places to start:
  - `require-overscroll-behavior` and `require-scrollbar-gutter`, which follow the same steps for an `overflow` axis. Done in #335.
  - options that take `boolean | [boolean, { severity }]`, which 7 rules declare and validate one by one with `validateBasicOption()`. Done in #331.
- [x] Look for the same repeats in the rule tests, the shared test utilities and the scripts. The test helpers share one way to lint, find a rule and find a declaration (#344).
- [x] Merge helpers that answer the same question in different ways, and check that each one lives in the module that matches its purpose. Done in #344.

### Rule options

Every option of every rule works as its documentation says. These change behavior, so each fix gets its own pull request, as the ground rules say.

- [x] Decide what `{ severity: 'warning' }` without the array means for an option that takes `boolean | [boolean, { severity }]`, and do the same in every rule. `validateBasicOption()` accepts it, and the severity is then ignored, so the problem is reported as an error. Rejected: see [the decisions](#decisions-on-options).
- [x] Turn an axis off for `[false, { severity: 'warning' }]` in `require-background-repeat`, `require-overscroll-behavior` and `require-scrollbar-gutter`, which still check it.
- [x] Report an option given as an array of objects, such as `properties: [{ width: true }]`, as a misconfiguration. Stylelint validates each item of an array on its own, so it passes, and is then ignored. This affects every rule with an object option, and the README showed it for `no-fixed-sizes` until its audit (#326).
- [x] Review every option of all 21 rules: each accepted form changes the result as documented, on its own and with the others, and anything else is reported as a misconfiguration.
- [x] Generate the cases for the shared option forms from one place, as `testStandardOptions()` does for `severity` and `ignore`, and have the conformance test require them.

### Simplification

- [x] Simplify the code that is hardest to follow, starting with the longest functions and deepest nesting. `coverage.ts`, `owner.ts` and `condition.ts` are the largest files in `src/lib/`.
- [x] Review each shared module's API as a new contributor would: names, parameters, return types and comments. The rules in Milestone 7 are written against it. Done in #344.
- [x] Remove abstractions that no longer earn their place, such as a wrapper with one caller. Done in #344.
- [x] Resolve every `TODO` and lint suppression, or link the one that must stay to its issue.

### Stylelint and existing dependencies

A final pass over `RULE-05`, now that every helper is known.

- [x] Check each helper of ours against what is already installed, and replace it where the result is the same: Stylelint's public API (`stylelint.utils` and `stylelint.reference`), PostCSS, `postcss-selector-parser`, the `@csstools` packages and Node itself. One could be replaced, but not with the same result: see [legacy pseudo-elements](#legacy-pseudo-elements).
- [x] Only use an API that exists in every supported Stylelint version, from 16.7. Stylelint's internal utilities aren't public, so they are copied as its docs ask, never imported. The rules use only `createPlugin()`, `report()`, `ruleMessages()` and `validateOptions()`.
- [x] Compare each copied utility, such as those in `standard-syntax.ts`, with Stylelint's current version, and take any fixes.
- [x] Confirm each runtime dependency is still needed. Adding one is out of scope.

### Performance

- [x] Profile the slowest rules from the benchmark, and fix what stands out, such as a value parsed twice or a walk without a property filter.
- [x] Check again whether caching parsed values helps, now that every rule uses the values module (#300). It doesn't: see [the findings left as they are](#findings-left-as-they-are).

### Consistency, conventions and structure

- [x] Check all code against every rule in `docs/conventions/`, including code written before the rule existed.
- [x] Give every rule the same shape: file layout, order within a file, option types, message wording and test structure. Update the scaffold and the `create-rule` skill to match. The conformance test checks the order of `rule.ts` (#343).
- [x] Review the folder structure, including the line between `src/lib/` and `src/utils/`. `FS-07` records it (#344).
- [x] Turn a convention that was broken more than once into a lint rule or conformance check where a tool can check it, and retire or correct any that no longer fits. ESLint now checks early returns, function prefixes and regular expression names (#343).
- [x] Update `AGENTS.md` to match the result.

### Done when

- [x] Every finding in the survey is finished, or left with a reason.
- [x] The starting measurements are recorded again and compared here. No rule is slower beyond normal variation between runs, and the package is no larger. See [the result](#result).
- [x] Lint, types, tests and `npm run test:compat` pass, with no new suppressions or exemptions.

---

## Milestone 6: Documentation

**Outcome:** every rule has a complete page, and every example in the docs is proven by a test.

- [x] Reduce the README to the pitch, install, quickstart, presets and a generated rule table.
- [x] Write each rule's `src/rules/<rule>/README.md` from one template: why it matters, options, failing examples, passing examples, autofix before and after, browser support and references. Messages no longer explain themselves or hold links (`RULE-06`), so each page does: for example, `no-unsafe-clamp-font-size` covers WCAG 1.4.4 and its 2.5 ratio. The plugin has outgrown defensivecss.dev, so a page stands on its own and cites specifications, MDN or WCAG.
- [x] Add `docs/guides/` for getting started, presets, nesting and custom syntaxes, ignoring patterns and troubleshooting.
- [x] Add `docs/migrations/v3.md`.
- [x] Generate the rule and preset tables from rule metadata, and fail CI if they are stale.
- [x] Test the fenced CSS examples in each doc page against its rule, and give them their own row in the test reporter.
- [x] Use front matter and relative links, so the pages can be moved into a site later.
- [x] Add `CONTRIBUTING.md`, linked from `AGENTS.md`.
- [x] Add a `write-rule-docs` repository skill for the template, and update the scaffold's `README.md` to match it.

How it works:

- `test/docs.test.ts` proves the pages. It lints each example with the config above it, and expects a problem in every rule under ❌ and none under ✅. It also checks every config, relative link, autofix and generated part, and has its own **Documentation** row in the test reporter.
- The tables, the configs of the presets, the facts under each rule's title and the list of breaking changes are generated by `npm run docs:update`. The description of each rule comes from its page's front matter. CI fails when any of them is stale.
- The migration guide's steps are written by hand, and its full list comes from `migrations/v3.json`. Milestone 8 adds how to run the skill and the script.
- Browser support comes from `web-features` 3.51.0 and `@mdn/browser-compat-data` 8.1.14.

---

## Milestone 7: New rule development

**Outcome:** new rules that catch CSS that fails unsafely, each held to the same standard as the audited rules.

The list is final: 10 new rules and 2 changes to existing ones, which takes the plugin from 21 rules to 31. It comes from research over 53 production sites and 28 libraries, with failures reproduced in Chromium, Firefox and WebKit. Each rule is scoped in full when it is built, so the notes below record what is decided and known so far.

### New rules

Presets are planned, and confirmed as each rule is built. None of these rules has an autofix planned.

| Done | Rule | Reports | Presets |
| --- | --- | --- | --- |
| [x] | `no-fixed-root-font-size` | A fixed font size on the root, such as `html { font-size: 16px }` | All three |
| [x] | `no-cyclic-custom-property` | A custom property that refers to itself, such as `--size: var(--size, 1rem)` | `recommended`, `strict` |
| [x] | `no-concatenated-unit` | A unit joined to a `var()`, such as `var(--size)px` | `recommended`, `strict` |
| [x] | `require-if-else` | An `if()` without an `else` | `strict` |
| [x] | `no-hidden-caret` | An invisible caret, such as `caret-color: transparent` | `accessibility`, `strict` |
| [x] | `require-field-sizing-limits` | `field-sizing: content` without a min and max width | `strict` |
| [x] | `require-contain-intrinsic-size` | `content-visibility: auto` without a size to reserve | `strict` |
| [x] | `require-position-try` | An anchored element without a fallback position | `strict` |
| [x] | `require-forced-colors-mask` | A `url()` mask painted with a background that Forced Colors Mode replaces | `accessibility`, `strict` |
| [x] | `require-content-alt` | A symbol or emoji in `content` without alternative text | `accessibility`, `strict` |

- **`no-fixed-root-font-size`:** a fixed size ignores the text size someone chose in their browser, and every `rem` follows it. Percentages are allowed, including `62.5%`, because they still grow with that setting. The page can explain why the 62.5% hack is a poor idea anyway. There is no autofix, because converting `10px` to `62.5%` would write that hack into someone's code. In `strict`, `no-fixed-sizes` reports the same line, which is accepted because the messages explain different problems. Built in #350, as an error in all three presets. A size that mixes fixed lengths and viewport units, such as `clamp(14px, 1vw, 18px)`, is reported too, while `1vw` alone is left to `no-unsafe-fluid-font-size`. Styles only for print are allowed.
- **`no-cyclic-custom-property`:** browsers discard the value, fallback included, and Stylelint's standard config reports nothing. Tailwind's `@theme` uses this form on purpose. The advice is to rename the property. `inherit()` will be the better answer once browsers support it. Built in #351, as an error in both presets. It also reports a loop through several properties of one element, once, and a self-reference in a fallback, which can never work. Two properties that are each other's fallback are allowed, because setting either one gives both a value.
- **`no-concatenated-unit`:** joining a unit works in Sass, but in CSS the declaration is lost. Built in #352, as an error in both presets. A space between them is reported too, because Prettier adds one. `in`, `x`, `cap` and `ex` aren't, because they are also keywords. It covers `env()` and math functions with a `var()` in them too, and leaves `calc(1 + 2)px` to Stylelint's `declaration-property-value-no-unknown`. A custom property such as `--width: var(--size)px` is reported, because its value never works as a length. An autofix to `calc(var(--size) * 1px)` was considered and left out.
- **`require-if-else`:** when nothing matches, `color: if(style(--x: 1): blue)` loses its color in Chromium and WebKit, and an earlier `color: red` doesn't save it. Firefox doesn't support `if()`, so it keeps the red. The engines also disagree on `padding: 10px if(…)`: WebKit keeps `10px`, as the specification says, and Chromium drops the declaration. Built in #355, as an error in `strict`. It reports each `if()` on its own, at any depth, so an outer `else` doesn't cover an inner `if()`. An empty `else:` is allowed as an explicit choice, and it keeps the `10px` in both engines. A custom property is reported, because `var(--color, green)` falls back in Chromium but not in WebKit, where the property is empty. `else: initial` falls back in both. Conditions that seem to cover every case still need an `else`. A `var()` or `sass()` condition is allowed, and so is the older `if()` of Sass and Less.
- **`no-hidden-caret`:** covers `caret-color` and the `caret` shorthand, with `transparent` or a color with zero alpha. The default caret counts as a focus indicator for WCAG 2.4.7 Focus Visible, so hiding it can remove the only one a text field has. Disabled and read-only fields are skipped, and so is a `var()` the rule can't resolve. There is no autofix, since some interfaces draw their own caret. Its other caret concerns need no new rule: `require-prefers-reduced-motion` already reports caret animation, and caret contrast can't be proven from a stylesheet. Source: Sara Soueidan, [The CSS caret-\* properties and custom caret accessibility](https://www.sarasoueidan.com/blog/caret-styling-accessibility/). Built in #353, as an error in both presets, with an `ignore` option for fields that draw their own caret. `[aria-disabled]` and `[aria-readonly]` count as disabled and read-only, though neither stops typing on its own. Keyframes are allowed.
- **`require-field-sizing-limits`:** an empty field collapses, and a long value runs off the page. A limit may be set in the same rule or a parent it narrows. Utility classes, whose limit is another class, are the main false positive. Built in #356, as an error in `strict`, with an `ignore` option for those classes. It asks only about width: an empty field is about 8px wide, and a long value reached 1,400px in a 300px container, in all three engines. Any `min-width` and `max-width` count, including `0` and `none`, as an explicit choice, and a `width` covers both unless it depends on the content, such as `auto`. Flex sizing doesn't count: it was built and removed, because the rule can't see the container, and how flex items shrink is a separate problem. A `select` is allowed, because it is already as wide as its longest option.
- **`require-contain-intrinsic-size`:** without it, off-screen content has no height, so the page grows and the scrollbar jumps as someone scrolls. A set height is enough too. Built in #357, as an error in `strict`, with an `ignore` option for utilities such as `.content-auto`. With ordinary content above them, 20 sections made a 15,000px page start at 3,000px in all three engines. Any `contain-intrinsic-size` or `min-height` counts, including `none` and `0`, as an explicit choice, and so does a `height` that doesn't depend on the content. An `aspect-ratio` counts too, because it reserves a height in all three engines when the width is known. A reserved width alone doesn't count, and `content-visibility: hidden` isn't checked.
- **`require-position-try`:** without a fallback, a tooltip or menu near the edge of the screen covers its anchor or leaves the screen. Indicators that slide inside a component are the main false positive. Built in #354, as an error in `strict`. Only an element beside its anchor is reported, such as `position-area: top` or `top: anchor(bottom)`, so an indicator on top of its anchor is allowed. `position-try-fallbacks: none` is allowed as an explicit choice. `position-try-order` and `position-visibility: no-overflow` don't count, because neither gives the element another position. An `ignore` option covers a modifier class whose fallback is in another rule, and an underline just below its anchor.
- **`require-forced-colors-mask`:** Forced Colors Mode replaces `background-color`, so a shape painted that way disappears. This includes `currentColor`, which disappears in Chromium but not Firefox. System colors, `forced-color-adjust: none`, gradient masks, an unknown `var()` and a selector with a forced colors override are allowed. Built in #358, as an error in both presets, and not in `recommended`, with an `ignore` option for decoration and for a fix in another file. A gradient background is reported too, because both engines remove it, and so is any `color-mix()`, which Chromium replaces even with a system color in it. A `url()` background is kept. Any `var()` is allowed, even with a fallback, which leaves out icon systems built on `mask: var(--icon)`. The fix may be in any rule with the same flat selector, as USWDS writes it. `forced-color-adjust: none` also counts from the element a pseudo-element belongs to and from a nested parent, because it's inherited. `preserve-parent-color` counts only with `currentColor`, because Firefox still replaces other colors.
- **`require-content-alt`:** the author should decide what a screen reader says, even if that is nothing, because a symbol without alternative text is read by its default name. Both `"↗" / ""` and `"↗" / "Opens in a new window"` are allowed, and so is a line without alternative text as a fallback before one with it. `url()` images are allowed, because they aren't announced without alternative text. Words, spaces, punctuation and icon fonts are allowed too. The rule never suggests that the text should always be empty, since that can leave a button without a name. Its page says meaningful content belongs in HTML. Source: Sara Soueidan, [CSS to speech: alternative text for CSS-generated content](https://www.sarasoueidan.com/blog/alt-text-for-css-generated-content/). Built in #359, as an error in both presets, with an `ignore` option for icons that `aria-hidden` hides in the HTML. A symbol beside words is reported too, once per declaration. ASCII symbols, currencies, `©`, `®`, `™` and `°` are allowed, and so are `[aria-hidden="true"]` in the selector and styles only for print. A fallback counts only in the same block, and only when the `content` with alternative text wins, so a fallback with its alternative text in a separate `@supports` block is reported. A symbol inside `@supports not (content: "" / "")` is allowed, because browsers there have no alternative text. Only pseudo-elements are checked, because an element ignores a string.

### Changes to existing rules

- [x] **Breaking:** rename `no-unsafe-clamp-font-size` to `no-unsafe-fluid-font-size`, and also report a size that a viewport unit sets or limits on its own, such as `5vw` or `min(5vw, 3rem)`. Neither grows enough when someone zooms. Done in #360. The old name isn't kept as an alias. `clamp(none, 5vw, 3rem)` and a `clamp()` with a viewport min are reported too, whatever the options. `calc(1rem + 5vw)` and `max(1rem, 5vw)` are allowed, because whether they grow enough depends on the screen.
- [x] **Breaking:** extend `require-prefers-reduced-motion` to scroll-driven animations, which need no duration. An animation that only fades or changes color stays allowed. Done in #361. The rule reads the `@keyframes` in the same file, and one it can't find is allowed. In Chromium 156, a scroll-driven animation plays in full with `animation-duration: 0.01ms`, so that reset doesn't count for it. `0s`, `animation: none`, `animation-timeline: auto` and a paused animation do. An animation with a duration is still reported whatever its keyframes change, as before.

### Considered and left out

| Candidate | Why |
| --- | --- |
| `no-inverted-clamp` | On the list at first, then dropped while being scoped. Values can't always be compared as written: `background-position-x: clamp(50%, -60px, 20%)` works when the image is larger than its box |
| `no-overflowing-auto-grid` | Depends too much on the content and its container |
| `no-blocked-zoom` | Too opinionated to be reliable: sliders, maps and drag handles need `touch-action` |
| `no-impossible-media-query` | Too many combinations of media features, and it leads to container and style queries |
| `no-hidden-focus` | Not yet. What counts as a focus indicator is open to interpretation |
| `forced-color-adjust: none` | Most uses are deliberate and correct |
| `no-low-contrast`, `no-visible-closed-dialog`, `no-viewport-width-overflow`, `no-invisible-focusable`, `no-hover-only-content`, `no-forced-scrollbars`, `no-small-input-font-size` | Not planned |

### Process

- [x] Refresh browser support data from `web-features`, since these features are moving quickly.
- [x] Propose candidates in a shared list, deciding for each whether it is a new rule or an extension of an existing one.
- [x] Check each candidate against built-in Stylelint rules and popular plugins.
- [x] Assess whether it can be decided from one file, since Stylelint lints files individually.
- [x] Define and commit the final rule list.
- [x] Decide whether a new preset is justified. It isn't: a rule for a new feature reports only where that feature is used, so these rules go in `strict`.
- [x] Scope and build each rule through the scaffold, conformance test and docs template, in its own pull request.
- [x] Confirm each rule's presets as it is built. Adding a rule to an existing preset is a breaking change, so this is best settled before 3.0.0.

### Closing audit

The 10 new rules and the 2 changed ones were reviewed side by side after the last one was built, on December 28, 2026.

- [x] Measure what the rules claim in Chromium 161, Firefox 162 and WebKit 27.2, with 108 pieces of CSS linted and rendered, and the ones that disagreed measured again. The claims hold, including playback of scroll-driven animations, which #361 had measured only in Chromium: `0.01ms` still moves in every engine, and `0s` and `paused` hold the element still. The two gaps it found are the next two items.
- [x] Read every CSS math function. `pow(var(--n), 2)px` and `calc(16px * pow(1.25, 2))` were missed. Done in #362.
- [x] Treat `contrast-color()` as a color Forced Colors Mode replaces. Done in #363.
- [x] Share what the new rules repeat, such as `getOverrides()`, which had four copies. Done in #364.
- [x] Exercise every rule in the packed package. 22 of the 31 rules, all 10 new ones included, had no case in `scripts/compat/`. The conformance test now requires one. Done in #365.
- [x] Record the nesting baseline of 2.10.1 again, because the matrix had gained cases since. [Where things stand](#where-things-stand) compares the two. It covers the 21 rules 2.10.1 has, and the new ones run the same matrix through `testNesting()`. Done in #365.
- [x] Look for crashes and slow input: 170,000 runs of broken CSS, SCSS and Less gave no crash. The only slow case was one loop of 2,000 custom properties, improved in #364.
- [x] Count an `aspect-ratio` as a reserved height in `require-contain-intrinsic-size`, which #357 had left out. Done in #366.
- [x] Allow `:not(:enabled)` and `:not(:read-write)` in `no-hidden-caret`, which mean `:disabled` and `:read-only`. Done in #367.

Left as they are:

| Finding | Reason |
| --- | --- |
| `no-hidden-caret` allows `input:disabled + input`, where someone can type | Rare, and a missed report rather than a wrong one |
| `no-fixed-root-font-size` doesn't read a keyword inside a math function, such as `round(up, 16.5px, 1px)` | Rare on the root, and a missed report rather than a wrong one |

---

## Milestone 8: Agent integrations and migration

**Outcome:** agents follow the rules while generating CSS, and can move a project from v2 to v3.

### Generation-time guidance

- [x] Generate a `rules.json` manifest from rule metadata. It ships in the package as `stylelint-plugin-defensive-css/rules.json`, and gives each rule's name, description, options, autofix, page and setting in each preset. `npm run docs:update` writes it, the tests fail when it's stale, and the conformance test checks that each page describes exactly the options its rule accepts.
- [x] Ship `skills/defensive-css/SKILL.md`, generated from the rule docs, covering what to write before any lint runs. Each rule's page has an `instruction` in its front matter, one or two sentences that say what to write, and the skill lists them. `examples.md` beside it holds the tested examples from every page. In a trial with one brief and no linting, an agent with the skill wrote CSS with no problems on `strict`, and one without it wrote CSS with 139.
- [x] Document a verification loop: lint with the JSON formatter, fix, and repeat. It's the last step of the skill, and covers what makes an unfinished run look clean: the report goes to stderr, warnings exit with `0`, and an ignored file has no problems. Stylelint 16.7.0 and 18 behave the same in each case.
- [x] Publish usage docs for popular agent tools. The [AI Agents](docs/guides/ai-agents.md) guide covers Claude Code, Codex, Gemini CLI, GitHub Copilot and Grok Build, formerly Cursor. `npx skills sync` finds the skill in the installed package and links to it, so the skill always matches the plugin's version.
- [x] Evaluate an MCP server after the skill ships. Decided against one. The skill already has agents run Stylelint and read its JSON report, so a server would run the same check in another package to maintain. Linting is Stylelint's job, and its maintainers [left an MCP server to the community](https://github.com/stylelint/stylelint/issues/8676), where `stylelint-mcp` exists. Worth another look if people ask for one, or if a popular agent can't run commands.

### v2 to v3 migration

Consumers get help with the migration itself, not only a document about it. The guide, the skill and any script all come from one register, so they can't disagree.

- [ ] Keep a register of every breaking change in `migrations/v3.json`. Started in Milestone 3, and each breaking pull request adds its entry.
- [x] Ship a migration skill that reads the register, `skills/migrate-defensive-css/SKILL.md`, and:
  - updates the Stylelint config and peer version
  - replaces `fix` options with `disableFix`
  - corrects `ignore` patterns
  - runs Stylelint before and after
  - sorts new warnings into autofixable, needs review, and worth a suppression comment
  - summarizes the changes for the developer to review
- [x] Make the skill available to consumers, not only in this repository. It's installed from GitHub with `npx skills add`, which supports every agent in the [AI Agents](docs/guides/ai-agents.md) guide. The package leaves it out, because a skill that arrives with v3 comes too late to lint with v2 first, and would stay in every project after its one use.
- [x] Decide whether a dedicated migration agent adds anything to the skill, such as migrating several packages of a monorepo on its own. Decided against one. The skill already covers every config in a monorepo, and an agent would repeat its instructions in a second place.
- [x] Automate the config changes that need no judgment, such as removed and renamed options, with a script that works without an agent. The skill runs the same script, and handles what needs judgment. `npx stylelint-plugin-defensive-css migrate` edits JSON configs, and `package.json`. For YAML and JavaScript it lists the changes to make by hand, because editing those safely needs more parsers. Worth expanding if people ask.
- [x] Mark each entry in the register as automatic or needing review, so the script, the skill and the guide agree on which is which. Two labels weren't enough, so `handledBy` has four, described in [AGENTS.md](AGENTS.md#pull-requests-and-commits). Of 99 entries, 6 are for the script, 14 need review, 63 are CSS that Stylelint reports, and 16 need nothing.
- [x] Test the skill and the script against fixture projects with known expected configs. Tests cover the script. The skill was tried twice by an agent on a project with the published 2.10.1 and a JavaScript config, and what it found unclear is fixed. An agent's result varies, so the skill has no automated test.
- [x] Publish the human migration guide from the same register, and open it with how to run the skill and the script.

---

## Milestone 9: Custom property resolution

**Outcome:** explored and decided against. A `var()` whose value the plugin can't read stays unknown, and is never reported.

The idea was to lint design tokens by their values, so `transition: transform var(--duration)` is reported when the duration is 300ms. Stylelint already has the hard part: its [`referenceFiles`](https://stylelint.io/user-guide/configure/#referencefiles) configuration property, stable since 18.0, gives every rule the files that define a project's tokens. So a pilot used it, with no option of our own (`RULE-05`).

- [x] Measure what every rule would gain. Filling in the tokens of six published design systems added 140 reports to about 10,100, from three rules: `no-fixed-sizes` (83), `require-prefers-reduced-motion` (54) and `require-background-repeat` (3). For `no-fixed-sizes`, a token is often the fix, and most of its reports were for 1px borders.
- [x] Pilot it on `require-prefers-reduced-motion`, in #378, which was closed without merging.
- [x] Check the pilot's reports by hand, and decide.

| Stylesheets | Without | With | New reports |
| --- | --- | --- | --- |
| Polaris | 1 | 38 | 37 real |
| Radix | 13 | 16 | 3 real |
| Pico | 4 | 19 | 15 false alarms, because the rule doesn't recognize its global reset |
| Bootstrap, Primer and Spectrum | 30 | 30 | None |
| A real site | 0 | 0 | None |

Why it isn't worth it:

- **The gain is narrow.** Nearly every real report came from one library.
- **It can punish good code.** A token set to `0s` for `reduce`, in a file that isn't in `referenceFiles`, gives a false alarm on every transition that uses it.
- **It's the wrong kind of question.** Other rules mostly use `referenceFiles` to look up whether a name exists, which the files can answer. Ours ask what a value is once the cascade, themes and resets have applied, which they can't.

A future rule that asks whether a name exists somewhere, such as a container or a layer, should use `referenceFiles`.

---

## Milestone 10: Release

RCs are staged for `next` on every qualifying merge from Milestone 2 onward, and published when approved. These checkpoints decide when to ask for wider testing and when to ship.

| Checkpoint | Dist-tag | Exit criteria |
| --- | --- | --- |
| Internal testing | `next` | RC pipeline proven, and used on your own projects |
| Public testing | `next` | All rules audited, code refinement complete, and docs complete |
| Release ready | `next` | Migration skill verified on at least 2 real projects, with no open blockers |
| 3.0.0 | `latest` | At least 2 weeks of RCs with no breaking issues, then run the official release |

- [x] Decide whether `require-prefers-reduced-motion` should recognize a global reset on nearly every element, such as Pico's `*:not([aria-busy=true])`. It gives false alarms today, found in Milestone 9. Deferred to 3.x, because recognizing it only removes reports, so it isn't a breaking change.
- [ ] Test RCs on real projects. The owner's portfolio, a monorepo with a shared JavaScript config, comes first, and daily work in it decides when 3.0.0 is ready. A second project with a JSON config follows.
- [x] Open a pinned issue that asks existing users to try `next` and report false alarms (#382). The release doesn't wait for answers.
- [x] Rehearse the official release again with a dry run, since the last one was before most of v3. It passed on December 31, after `main` was merged in (#393).
- [x] Compare the generated release notes with `migrations/v3.json`, because each `BREAKING CHANGE:` footer was typed in by hand. Five breaking changes had no footer, including the Stylelint, Node and ES module requirements, and #271's was lost when it merged through #270. Most fixes were titled after our audit. The notes for 3.0.0 are written by hand instead, in `docs/release-notes/3.0.0.md`.
- [x] Add the baseline comparison to the 3.0.0 release notes.
- [ ] Read the release notes once more before the release.
- [ ] Publish the migration guide and release notes together.
- [x] Point Dependabot back at `main`, by removing its `target-branch`. GitHub reads the config from `main`, so it takes effect when 3.0.0 is merged there.
- [x] Add a README note pointing v2 users to the migration guide.
- [ ] Check the README's banner on npmjs.com in a release candidate. It was broken in `3.0.0-rc.98`, so its URLs are now absolute and name a commit, which works before and after `assets/` is on `main`. Check it again in the next one. The four images load from the URLs in `3.0.0-rc.104`, so only the rendered page is left to look at.
- [ ] Update the message shown in the banner, which is still the one from v2, in Figma and in `assets/`, then the commit in the README's banner URLs. It doesn't hold up the release.
- [ ] Once 3.0.0 is on `main`, confirm every rule's `meta.url` resolves. They link to each rule's `README.md` on `main`, so they 404 until the Milestone 6 pages land there.
- [x] Record every baseline for 3.0.0 with the same scripts, and [compare it with 2.10.1](baselines/3.0.0/compared-with-2.10.1.md). It's recorded with `--as 3.0.0`, before the version is on npm. Record it again if a rule changes before the release.
- [x] Decide whether the official release workflow should commit a snapshot of the test run history with the benchmark results to `baselines/<version>/`. Decided against it. Timings only compare when both versions run on one machine in one session, so the baselines are recorded locally and committed.
- [ ] Write a launch post covering what the audit found and why accuracy was the priority, using the baseline comparison as its data.

## Baselines

**Outcome:** the release notes, migration guide, docs and launch post show what v3 improves over v2 with measured data, not claims.

`npm run baseline -- --version <version>` records each part below in `baselines/<version>/`, as JSON with a readable `summary.md`. Version 2.10.1 is the reference. Every part that lints uses the same Stylelint for every version, so the plugin is the only difference. Not every comparison needs to be published, but every one is recorded.

| Part | Measures | Status |
| --- | --- | --- |
| Inventory | Rules, fixable rules, deprecated rules, presets, and rules with their own doc page | Recorded for both |
| Package | Tarball and unpacked size, install footprint, shipped JavaScript raw and gzipped, runtime dependencies, module conditions, types, and the Stylelint and Node ranges | Recorded for both |
| Tests | Test count per rule, and results on the lowest and latest release of every Stylelint major the version claims to support | Recorded for both |
| Nesting | Whether every nesting form matches its flat equivalent, and coverage cases for pairing rules | Recorded for both |
| Correctness | v3's rule tests run against each version, by category, such as letter case, strings and comments, `var()`, inverse conditions and nesting | Recorded for both |
| Autofix | Whether each fix gives valid CSS, is stable when run twice, and matches the expected output | Recorded for both, as part of correctness |
| Options | Whether custom messages with arguments, `disableFix`, `ignore` patterns and `severity` work, per rule | Not recorded. The rule tests cover it for v3 |
| Real-world CSS | Problems reported per rule on vendored, MIT-licensed stylesheets: Bootstrap 5 as CSS and SCSS, Open Props, Pico CSS and modern-normalize | Recorded for both |
| Performance | Each rule's time and the total, as the median of several runs over the same stylesheets | Recorded for both |

What 2.10.1 already shows:

- It claims Stylelint 14 and newer, but can't be loaded by 14.0.0, and its autofix tests fail on every release from 14.16.1 through 16.0.0.
- None of its 21 rules has a documentation page of its own.

Tasks:

- [x] Record inventory, package, tests and nesting for 2.10.1.
- [x] Correctness: collect every case from the rule tests through a collecting `testRule`, and run each against a published version. Compare problem counts, positions and fixed output, but not message text, which can change. Cases that set an option are left out, because an option may not exist in an older version, or may mean something else there.
- [x] Decide whether to group correctness results by category, and to report autofix and options separately. Decided against both, because the total is what the launch post needs.
- [x] Real-world CSS and performance, recorded with the Milestone 3 benchmark for 2.10.1 (#300). The current code is recorded beside it at launch, on the same machine.
- [x] Decide whether to classify a sample of real-world reports by hand as real problems or false alarms. Decided against it. Migrating real projects answers the same question.
- [x] Add `npm run baseline:compare -- 2.10.1 3.0.0`, which turns two baselines into a summary of percentages and changes for the release notes.
- [ ] Record 2.10.1 again whenever a part's cases change, so comparisons stay like for like.
- [x] At launch, record 2.10.1 and 3.0.0 on one machine in one session, since timings vary between machines and over time. Over repeated runs, the 21 shared rules took 1.4 to 1.6 times as long in 3.0.0, while the built-in rules measured 5 to 8% faster beside it.

## Breaking changes so far

| Change | Migration |
| --- | --- |
| Stylelint 14, 15 and 16.0–16.6 are no longer supported | Upgrade to Stylelint 16.7 or newer, on Node 22.12 or newer |
| CommonJS build removed | No change needed when loading through Stylelint. Direct `require()` callers must use ESM. |
| `fix` option removed | Remove it, and use `disableFix: true` to opt out |
| `ignore` patterns follow Stylelint's conventions: a plain string matches exactly, and `"/regex/"` or `"/regex/i"` is a regular expression | Write each string meant as a regular expression between slashes |
| Rules that only a preprocessor reads, such as `%placeholder`, `.mixin()` and Less guards, and values such as `$font-stack`, are skipped as Stylelint's own rules skip them | No change needed |
| More accurate rules report new problems | Run `--fix`, then review what remains |
| Conditions the plugin can't read, such as `@include mq {}`, `@media #{$q}` and `@media (--custom)`, are treated as unknown and no longer reported | No change needed |
| `require-at-layer` compares the full layer name, so `@layer a { @layer b {} }` is `a.b` and no longer matches `a` | List each layer, such as `'dy.reset'`. A `/regex/` isn't supported yet. |
| `require-flex-wrap` reads values as keywords, skips prefixed and unreadable values, and counts wrapping from `& {}` and from the parent of `&.b` | No change needed |
| The four rules that pair declarations, such as `require-flex-wrap`, no longer count a parent's declaration for a nested pseudo-element, such as `&::before`, which is a different element | Declare the property on the pseudo-element too |
| `require-background-repeat` no longer reports a gradient, which fills its box, so only a `url()` or `image-set()` triggers it | No change needed |
| `require-background-repeat` checks each layer of a `background` or `mask` shorthand, so `url(a.png), url(b.png) no-repeat` is reported for the first layer | Give each image layer its own repeat, or add a `background-repeat` or `mask-repeat` longhand |
| `require-background-repeat` judges each element and condition on its own, as `require-flex-wrap` does | Declare the repeat wherever the image applies |
| `require-overscroll-behavior` reads the two-value `overflow` shorthand per axis, so `overflow: hidden auto` needs only `overscroll-behavior-y`, and reports `overflow: overlay` | Set `overscroll-behavior` for each axis that scrolls |
| `require-overscroll-behavior` reports each scrollable `overflow` declaration, rather than once per rule | None beyond fixing what is reported |
| `require-overscroll-behavior` judges each element and condition on its own, as `require-flex-wrap` does | Declare `overscroll-behavior` wherever the overflow applies |
| `require-scrollbar-gutter` checks only vertical overflow, because `scrollbar-gutter` affects only the vertical scrollbar, and its `x` option is removed | Remove the `x` option from the rule's config |
| `require-scrollbar-gutter` reads the two-value `overflow` shorthand per axis, and reports `overflow: overlay` | Set `scrollbar-gutter` wherever the y axis scrolls |
| `require-scrollbar-gutter` reports each scrollable `overflow` declaration, rather than once per rule | None beyond fixing what is reported |
| `require-scrollbar-gutter` judges each element and condition on its own, as `require-flex-wrap` does | Declare `scrollbar-gutter` wherever the overflow applies |
| `require-system-font-fallback` no longer has a `strict` option, and the `strict` preset uses its default mode | Remove `strict`. To require a generic family, enable Stylelint's `font-family-no-missing-generic-family-keyword` |
| `require-system-font-fallback` reads each family, so `Times New Roman` and `Sans-Serif` count, and `font-family: caption` is reported | Add a fallback to each newly reported list |
| `require-pure-selectors` no longer has a `strict` option, and the `strict` preset uses its default mode | Remove `strict`. To reject any element, enable Stylelint's `selector-max-type: [0, { ignoreTypes }]` |
| `require-pure-selectors` no longer accepts the deprecated `ignoreAttributeSelectors` | Rename it to `ignoreAttributeModifiers` |
| `require-pure-selectors` gives a nested selector the result of its flat form, so `button` in `button { &[disabled] {} }` is reported under `ignoreAttributeModifiers` | Give the element a class, or add it to `ignoreElements` |
| `require-pure-selectors` matches `ignoreElements` in any letter case, and types it `string[]` | No change needed |
| `no-accidental-hover` reports a nested selector once for each flat selector it gives, and names the flat selector, so `.p, .q { & .b:hover {} }` is reported as `.p .b:hover` and `.q .b:hover` | None beyond fixing what is reported |
| `require-focus-visible` reports a nested selector once for each flat selector it gives, and names the flat selector, and allows the `:focus:not(:focus-visible)` fallback when nesting splits it | None beyond fixing what is reported |
| `no-user-select-none` compares `ignore` with the flat selectors of the rule that holds the declaration, rather than with every ancestor's selector as written, so `.list { .drag-handle {} }` is compared as `.list .drag-handle`, and a list is ignored only when every selector matches | Match nested selectors by their flat form, with the recipes in the rule's README, such as `"/\\.drag-handle$/"`. A keyframe or mixin can't be ignored, so use a disable comment |
| `no-user-select-none` reports `user-select` in any letter case and with any vendor prefix, such as `-ms-user-select`, on its value | None beyond fixing what is reported |
| `no-list-style-none` exempts only lists inside the `nav` element, so a class or id such as `.nav ul`, a sibling `nav + ul`, `ul:has(nav)`, `:is(nav, aside) ul` and a list such as `nav ul, .menu ul` are reported | Move the list inside a `nav`, use `list-style-type: ""`, or disable the rule for that line |
| `no-list-style-none` reports a declaration inside a condition, such as `ul { @media … { list-style: none } }`, in any letter case, on the `none` | Run `--fix` |
| `require-custom-property-fallback` no longer reports a `var()` in a custom property's own value, such as `--button-bg: var(--brand)`, whose fallback belongs where it's used | No change needed |
| `require-grid-minmax` compares `ignore` with the flat selectors of the rule that holds the declaration, as `no-user-select-none` does, so `.page { .legacy {} }` is compared as `.page .legacy`, and a list is ignored only when every selector matches | Match nested selectors by their flat form, with the recipes in the `no-user-select-none` docs |
| `require-grid-minmax` reports each raw `1fr` on its own, rather than once per declaration | None beyond fixing what is reported |
| `require-named-grid-lines` reports each unnamed track on its own, with the severity of its axis, and its message names the track and the property | Update any custom message that uses the old argument |
| `require-named-grid-lines` checks `grid-template`, and a single unnamed row in `grid`, and judges `repeat()` as if it were written out, so `repeat(2, [a] 1fr 2fr)` is reported for `2fr` | Name each newly reported track |
| `require-named-grid-lines` no longer reports `none`, `inherit`, `var(--columns)`, the sizes beside `auto-flow`, a row named by its area, such as `"head" 40px`, or a track where an area starts or ends | No change needed |
| `no-mixed-vendor-prefixes` reads prefixes in any letter case, and reports a nested rule whose prefix differs from its parent's, such as `a:-webkit-b { &:-moz-c {} }` | Put each prefix in its own top-level rule |
| `no-mixed-vendor-prefixes` reports the first pseudo-class or pseudo-element whose prefix differs, rather than the whole selector, and its message lists the prefixes | Move any disable comment to the reported line |
| `no-mixed-vendor-prefixes` no longer reports a prefix in a class, ID, element, attribute or string, or inside `:is()` and `:where()` | No change needed |
| `no-unsafe-clamp-font-size` reports each `clamp()` that sets the font size on its own, with the function as the range, in any letter case, and in a `var()` fallback | None beyond fixing what is reported |
| `no-unsafe-clamp-font-size` no longer reports a `clamp()` that is only a part of the size, a line height, or a min or max that can't be known, such as `env()`, `$min` or a custom function | No change needed |
| `no-unsafe-clamp-font-size` is renamed to `no-unsafe-fluid-font-size`, and also reports a size that viewport units set or limit on their own, such as `5vw` or `min(5vw, 3rem)` | Use the new name in the config and in disable comments, and give each reported size a minimum that grows, such as `clamp(1rem, 5vw, 2.5rem)` |
| `no-unsafe-will-change` reports each property the browser can't composite on its own, rather than once per declaration | None beyond fixing what is reported |
| `no-unsafe-will-change` reports `will-change` on every element inside a condition or a nested rule, such as `* { @media … { will-change: transform } }`, and on `*::before` or `*:before` | Move it to the elements that need it |
| `no-unsafe-will-change` no longer reports `* > .card` or `var(--property)`, and its `ignore` accepts `/regex/` strings and `RegExp` | No change needed |
| `require-dynamic-viewport-height` reports as an error by default, rather than a warning. The `recommended` preset still sets `severity: 'warning'`. | Set `severity: 'warning'` to keep warnings |
| `require-dynamic-viewport-height` reports each `100vh` or `100vb` on its own, in any letter case | None beyond fixing what is reported |
| `require-dynamic-viewport-height` compares the order, importance and condition of a fallback pair, so `height: 100vh !important; height: 100dvh` is reported, and a pair in two rules or in nested CSS is not | Declare the dynamic value after the static one, with the same importance |
| `require-forced-colors-focus` reports each unsafe `box-shadow` declaration instead of the whole rule | Move disable comments to the line above the `box-shadow` |
| `require-forced-colors-focus` judges each declaration where it applies, tracks an outline's style and width separately, and finds `:focus` anywhere it tests the styled element, so `outline: 0; outline-style: solid` and a `box-shadow` in a nested `@media` are reported |
| `require-forced-colors-focus` no longer counts a border color alone, such as `border-color: blue`, as a focus style, and counts a `transparent` border, because Forced Colors Mode replaces border colors | Add `outline: 2px solid transparent`, or use a system color such as `Highlight` | Add `outline: 2px solid transparent` where the `box-shadow` applies |
| `require-prefers-reduced-motion` reports each moving part on its own range, such as each property of a `transition`, instead of the whole declaration once | None beyond fixing what is reported |
| `require-prefers-reduced-motion` reads properties, keywords and units in any letter case, and no longer reports values it can't read, delays without a duration, or transitions that move nothing, such as `visibility` | Guard the uppercase motion it now finds |
| `require-prefers-reduced-motion` accepts motion turned off for `(prefers-reduced-motion: reduce)`, in the same rule, for the same selector or with an `!important` reset, and judges `transition-property` with `transition-duration` | Guard or turn off the longhand transitions it now finds |
| `require-prefers-reduced-motion` reports scroll-driven animations that move something, and an `animation-duration` such as `0.01ms` doesn't turn them off | Guard them, or turn them off with `animation: none` or `animation-timeline: auto` |
| `no-fixed-sizes` takes its severity from Stylelint, so spacing and typography are errors by default rather than warnings. The `strict` preset still reports them as warnings. | Set `severity: 'warning'` on the rule, or on each property |
| `no-fixed-sizes` reports each `px` length on its own range, including one beside a flexible function, such as `margin: 10px calc(1rem + 1px)`, and turns a property on for `true` without a `severity` | Replace the `px`, or turn the property off |
| `no-fixed-sizes` accepts only `@media` and `@container` in `at-rules`. The other names were accepted and did nothing. | Remove them |
| `require-at-layer` reports each rule with styles outside a layer, on its selector, so a nested rule is reported on its own, as its flat form is | Move the outermost rule into a layer, which fixes the rules nested in it too |
| `require-at-layer` no longer reports a rule without styles, a rule whose styles are in a `@layer` inside it, or what a mixin outputs | No change needed |
| `require-at-layer` checks where an `@keyframes` is, so an unlayered one is reported, and a layered one passes | Move it into a layer |
| An on/off option accepts only `true`, `false` or `[true, { severity }]`, and any option given a value the plugin can't use is reported as a misconfiguration, where it used to be ignored or crash Stylelint | Replace `{ severity: 'warning' }` with `[true, { severity: 'warning' }]`, and `[true]` with `true` |
| `ignore`, `ignoreElements` and `supportedLayerNames` accept a single value as well as a list | No change needed |
| `[false, { severity }]` turns off an axis or image in `require-background-repeat`, `require-overscroll-behavior` and `require-scrollbar-gutter`, where it used to be checked | Change `false` to `true` to keep the check |

## References

- [Writing Stylelint plugins](https://stylelint.io/developer-guide/plugins/)
- [Migrating to Stylelint 17](https://stylelint.io/migration-guide/to-17/)
- [Migrating to Stylelint 18](https://stylelint.io/migration-guide/to-18/)
- [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
- [release-it npm documentation](https://github.com/release-it/release-it/blob/main/docs/npm.md)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [web-features](https://github.com/web-platform-dx/web-features)
