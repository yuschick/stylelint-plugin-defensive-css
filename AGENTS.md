# AGENTS.md

Guidance for AI agents and contributors working in this repository. `CLAUDE.md` imports this file, so it is the single source for every tool. [CONTRIBUTING.md](CONTRIBUTING.md) is the shorter introduction for people.

## Project

`stylelint-plugin-defensive-css` is a Stylelint plugin of rules that enforce defensive CSS practices. It ships as an ESM-only package and supports Stylelint 16.7 and newer on Node 22.12 and newer.

v3 is in progress on `release/v3.0.0`, which acts as the main branch until 3.0.0 ships. [ROADMAP.md](ROADMAP.md) records the decisions, the milestones and what is done.

## Commands

Use the Node version in `.nvmrc`.

| Command                           | What it does                                                                                               |
| :-------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| `npm test`                        | Run every test once                                                                                        |
| `npm test -- <path>`              | Run one test file, such as a single rule                                                                   |
| `npm run lint`                    | ESLint with zero warnings allowed                                                                          |
| `npm run typecheck`               | TypeScript without emitting                                                                                |
| `npm run check:unused`            | Find unused files, exports and dependencies with Knip                                                      |
| `npm run format`                  | Format everything with Prettier                                                                            |
| `npm run build`                   | Build `dist/` with tsdown                                                                                  |
| `npm run check:package`           | Validate the packed package with publint and attw                                                          |
| `npm run test:compat`             | Install the packed package for each supported Stylelint version and lint the fixtures in `scripts/compat/` |
| `npm run test:history`            | Show how test time changed across the full test runs recorded locally                                      |
| `npm run baseline`                | Record a baseline of the plugin in `baselines/`                                                            |
| `npm run baseline:compare -- a b` | Compare two recorded baselines, such as `2.10.1` and `local`                                               |
| `npm run docs:update`             | Write the generated parts of the documentation, `rules.json` and the skill again                           |
| `npm run scaffold:rule -- name`   | Create a new rule, registered and ready for tests                                                          |

Before finishing any change, run `npm run lint`, `npm run typecheck`, `npm run check:unused`, `npm run format:check` and `npm test`. CI also runs the tests on the lowest supported Stylelint 16.x, the latest 16.x, 17 and 18. Run `npm run test:compat` after changing the build, exports, presets or dependencies. When a change deliberately alters what the fixtures report, run `npm run test:compat -- --update` and read the diff of `scripts/compat/expected.json`. Every rule needs a case there, which the conformance test checks.

In a terminal, `npm test` prints one row per rule and per shared group of tests, such as the nesting matrix, with its test count and time. Every run is also recorded in the gitignored `.test-history/runs.jsonl`, so after a change that may affect speed, run `npm run test:history` to compare it with earlier full runs. CI shows the same rows in each test job's summary.

## Layout

```text
src/
├── index.ts            Plugin entry: every rule's plugin, in one array
├── configs/            Presets: accessibility, recommended, strict
├── lib/css-context/    Tree traversal and the conditions that apply to a node
├── lib/css-selectors/  What a selector tests, such as the pseudo-classes it uses
├── lib/css-values/     What a value contains, such as its functions
├── migrate/            The `migrate` command, which updates a v2 config
├── rules/<rule-name>/  One folder per rule
└── utils/              Helpers shared by two or more rules
test/
├── conformance.test.ts    Structural checks over every rule
├── docs.test.ts           Lints every example in the documentation
├── testNesting.ts         The `testNesting` suite every rule calls
├── testRule.ts            The `testRule` adapter used by rule tests
└── testStandardOptions.ts The `testStandardOptions` cases every rule calls
scripts/                Contributor scripts, such as the rule scaffold
baselines/              Measurements of released versions, for comparing releases
docs/
├── conventions/        Code conventions, each with a permanent ID
├── guides/             Guides for the plugin's users
├── migrations/         A migration guide for each major version
└── release-notes/      Written notes for a release that needs more than a list of commits
rules.json              Every rule with its options and presets, generated and shipped for other tools
skills/                 Skills for its users' agents, not for this repository
```

`src/index.ts`, `src/configs/*` and the generated `rules.json` are the only public entry points to import. The package's one command, `npx stylelint-plugin-defensive-css migrate`, is `src/migrate/`.

## Rule anatomy

Each rule lives in `src/rules/<rule-name>/`, and its Stylelint name is `defensive-css/<rule-name>`.

| File           | Purpose                                                            |
| :------------- | :----------------------------------------------------------------- |
| `index.ts`     | Creates the plugin with `stylelint.createPlugin`                   |
| `meta.ts`      | `name`, `messages` and `meta` (`url`, `fixable`, `deprecated`)     |
| `rule.ts`      | The rule, made with `createRule()`: walk the tree, report problems |
| `rule.test.ts` | Accept, reject and autofix cases through the global `testRule`     |
| `README.md`    | The rule's documentation page, which `meta.url` links to           |
| `utils.ts`     | Optional logic used only by this rule (`FS-04`)                    |

Create new rules with `npm run scaffold:rule -- <rule-name>` rather than by copying an existing rule. The scaffold starts from the shape every rule follows.

A rule must:

- Leave to Stylelint whatever it already provides, such as severity, custom messages and fixes, and follow its built-in rules' patterns before adding our own (`RULE-05`).
- Be made with `createRule()` from `@package-utils/create-rule`, which validates the options and attaches the metadata. A rule with its own secondary options lists what each accepts in `possibleOptions`: an array of possible items for an option that takes one item or a list, such as `ignore`, and a function that judges the whole value for any other. An on/off option is a `ToggleOption`, accepted with `isToggleOption` and read with `toToggle()`.
- Pass the message arguments to `report()` as `messageArgs`, and pass the message function itself as `message`, so users can override messages.
- Word each message as one short phrase that starts with `Expected` or `Disallowed`, without a link or a closing period (`RULE-06`).
- Set `meta.fixable: true` only when it passes a `fix` callback to `report()`. Never mutate the tree outside that callback.
- Set `meta.url` to its own `README.md` on GitHub.
- State its scope in a TSDoc comment on the exported rule, with a summary and **Reports:** and **Allows:** lists (`RULE-01`).
- Be registered in `src/index.ts`. The scaffold does this.

`test/conformance.test.ts` enforces these, along with the sections of each `README.md`.

Write `rule.ts` in this order: imports, `report`, the rule's `SecondaryOptions` and `possibleOptions` if it has them, any other types and constants, the scope comment and the exported rule, then any function only the rule calls. The conformance test checks it. A decision that takes more than a line or two goes in `utils.ts` (`RULE-02`).

### Shared modules

Rules read CSS through `src/lib/` and `src/utils/` instead of by hand. Each module's `index.ts` in `src/lib/` lists what it offers, and each function's comment says when to use it.

| Instead of                                        | Use                                                                                                                              |
| :------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------- |
| `walkRules`                                       | `styleRules()`, which skips keyframes and non-standard rules                                                                     |
| `.parent` reads                                   | `ancestors()`, `getOwner()`, `findLayer()` or `getCondition()`                                                                   |
| `.parent` reads on a selector node                | `enclosingPseudos()`                                                                                                             |
| Collecting a rule's declarations by hand          | `getOwnDeclarations()`, and treat its `unresolved` as unknown                                                                    |
| Pairing a declaration with one it needs           | `uncoveredTriggers()`                                                                                                            |
| Comparing conditions                              | `getCoverage()`                                                                                                                  |
| Comparing order and `!important` by hand          | `getOverrides()`                                                                                                                 |
| Regular expressions on values                     | `findKeywords()`, `getFunctions()`, `getDimensions()` or another reader in `css-values`                                          |
| Regular expressions on selectors                  | `getSelectors()`, `getFlatSelectors()`, `resolveSelector()`, `getCompound()`, `getUsedAttributes()` and `getUsedPseudoClasses()` |
| `word` in `report()`, or a range counted by hand  | `index` and `endIndex`, from `getValueOffset()` and `getValueEnd()`                                                              |
| `prop.toLowerCase()` or comparing `prop` directly | `normalizeProperty()`                                                                                                            |
| A check for SCSS or Less syntax                   | `isStandardSyntaxRule()` and `isStandardSyntaxDeclaration()`                                                                     |
| Reading an `ignore` or on/off option by hand      | `matchesIgnoredSelector()` or `matchesIgnorePattern()`, and `toToggle()`                                                         |

When a shared module lacks something a rule needs, extend it with its own tests rather than working around it in the rule.

## Writing tests

Rule tests call the global `testRule`:

```ts
import { messages, name } from './meta';

testRule({
  config: [true],
  fix: true,
  ruleName: name,

  accept: [{ code: 'a { color: red; }', description: 'why this passes' }],

  reject: [
    {
      code: 'a { color: blue; }',
      description: 'why this fails',
      fixed: 'a { color: red; }',
      message: messages.rejected('blue'),
    },
  ],
});
```

- Every reject case needs a `message`, or `warnings` for several problems.
- When the range matters, put `«` and `»` around the reported text, as in `a { color: «var(--a)»; }`. The adapter strips them and checks `line`, `column`, `endLine` and `endColumn`. With `warnings`, give one pair per warning, in the same order.
- With `fix: true`, every reject case needs `fixed`, or `unfixable: true` when the problem is reported but deliberately not fixed, such as with `disableFix`. The adapter also checks that accept cases are unchanged by the fix, that a second fix changes nothing, and that fixed output lints to the same result.
- With two or more reject cases, the adapter also lints them joined into one file and expects every problem in that one run (`RULE-03`).
- `parsers: ['scss', 'less']` reruns every case under `postcss-scss` and `postcss-less`, each as its own group.
- `caseVariants: true` reruns every case with property names and keywords uppercased, and expects the same problems at the same ranges. Selectors, strings, URLs and custom properties keep their case. Mixed case still needs cases of its own.
- Every rule also calls the global `testStandardOptions()` with one reject case that has exactly one problem. It generates the cases for `severity`, a custom `message`, both as a string with `%s` and as a function, and `disableFix` when the rule is fixable. A rule with an `ignore` option also gives `ignore`, the text it compares, such as the selector, and gets cases for an exact string, a `/regex/` string, a `RegExp` and a partial match. A rule with on/off options gives `toggles`, code with exactly one problem for each option, such as `columns` or `properties.width`, and gets cases for every form that's accepted or rejected. `invalidOptions` lists values of other options that must be rejected. The conformance test requires the call, and `ignore` and `toggles` where the rule has them.

```ts
testStandardOptions({
  ignore: '.grid',
  reject: {
    code: '.grid { grid-template-columns: 1fr 250px; }',
    message: messages.rejected,
  },
  ruleName: name,
});
```

- Every rule also calls the global `testNesting()`, the shared nesting test suite. It rewrites an accepted and a reported example into every nested form of the matrix in `scripts/baseline/nesting-forms.ts`, under each parser, and expects the same number of problems as the flat form. It checks the examples themselves first. A form only a preprocessor can resolve, such as SCSS `#{&}` or legacy `@nest`, may be skipped without a report, but never reports more than its flat form. A rule that pairs declarations gives `pair: [trigger, requirement]` and also gets the coverage cases. `differences` lists what a rule still gets wrong, with the reason, and may only shrink. A new rule never uses it. The conformance test requires the call.

```ts
testNesting({
  accept: { body: 'user-select: auto', selector: '.class' },
  reject: { body: 'user-select: none', selector: '.class' },
  ruleName: name,
});
```

- Cover nested CSS beyond the generated forms. Native nesting is the reference: a nested selector must give the same result as its flat equivalent, and syntax only a preprocessor can resolve must never crash a rule or produce a misleading report.

## Documentation

The `write-rule-docs` skill holds the template and the voice. In short:

- Write as the author would, in American English, for someone who has just met a report they don't understand.
- `test/docs.test.ts` lints every CSS, SCSS and Less block. Everything under ❌ must be reported, and everything under ✅ must pass, with the config above it. It also checks each config, relative link and autofix.
- Parts between `<!-- generated:… -->` and `<!-- /generated -->` come from the rules, the presets, each page's front matter and `migrations/v3.json`. The tests fail when they are stale. Run `npm run docs:update`, never edit them by hand. `rules.json` is generated the same way, and its descriptions and options come from each rule's page.
- The skill in `skills/defensive-css/` tells users' agents what to write before any lint runs. Each rule's line is the `instruction` in its page's front matter, and `examples.md` holds the examples from every page. Change an `instruction` when what the rule asks for changes.
- A change to what a rule reports updates its page in the same pull request.
- Images come from `assets/`, and those with a light and a dark version are shown in both.

## Conventions

The rules in [docs/conventions/](docs/conventions/README.md) apply to all code, and each has a permanent ID to cite in reviews:

- [general.md](docs/conventions/general.md): lint discipline and descriptive names (`GEN-*`)
- [structure.md](docs/conventions/structure.md): files, folders, imports and exports (`FS-*`, `RX-*`)
- [typescript.md](docs/conventions/typescript.md): types and function signatures (`TS-*`)
- [naming.md](docs/conventions/naming.md): function prefixes and the CSS vocabulary (`NAME-*`)
- [comments.md](docs/conventions/comments.md): what comments explain, and how they are written (`DOC-*`)
- [rules.md](docs/conventions/rules.md): a rule's scope, decisions and reports (`RULE-*`)

Most of these are enforced by ESLint and TypeScript. Fix violations instead of suppressing them. An unavoidable suppression names the exact rule and gives a reason (`GEN-01`).

## Pull requests and commits

- Branch from `release/v3.0.0` and open pull requests against it.
- Pull requests are squash merged, so the title becomes the changelog entry. Titles must follow Conventional Commits, scoped to the rule when one rule changes, such as `fix(require-flex-wrap): handle nested rules`.
- `feat`, `fix`, `perf`, `revert` and `docs` appear in the changelog. `build`, `chore`, `ci`, `refactor`, `style` and `test` don't.
- Mark a breaking change with `!`, and explain what users must do in a `BREAKING CHANGE:` footer in the squash commit body. That footer becomes the release note, unless the release has [written notes](#releases).
- Squash merges keep only the title, so the footer must be typed into GitHub's merge dialog. A breaking pull request opens its description with the exact footer, ready to paste.
- A breaking pull request also adds an entry to [`migrations/v3.json`](migrations/v3.json), the register the migration guide and skill are built from. Its `handledBy` says who handles the change during a migration:
  - `script`: a config change that needs no judgment, such as a removed or renamed option. `src/migrate/config.ts` makes it, and a test checks that it handles every one.
  - `review`: something outside the CSS, such as a config or a tool, where the right change depends on the project.
  - `lint`: CSS that Stylelint reports once v3 is installed, to fix by hand or with `--fix`.
  - `none`: nothing to do, and its `action` starts with `None.`
- Keep one rule per pull request when changing rule behavior.
- Never push to `main` or force-push a shared branch.

## Releases

Releases are automated by `.github/workflows/release.yaml`, and never published by hand:

- **Release candidates:** a merge into a `release/**` branch that changes `src/`, dependencies or build config stages `<version>-rc.<run>` for the `next` dist-tag, or for `v<major>-next` for an older release line.
- **Official releases:** the repository owner runs the **Release** workflow on the release branch.
- **Approval:** every version, RC or official, goes live only when the owner approves it with 2FA under **Staged Packages** on npmjs.com.

Run `npm run changelog:preview` to see the notes the next release will publish. They list its commits, unless `docs/release-notes/<version>.md` exists. That page then replaces the list in both `CHANGELOG.md` and the GitHub release, as it does for 3.0.0, so a change that belongs in the notes has to be added to it.

## Skills

The skills in `skills/` are for users of the plugin. The package ships `defensive-css`. `migrate-defensive-css` is needed once, before the upgrade, so users install it from GitHub instead. Skills for working on this repository live in `.claude/skills/`:

- `audit-rule`: audit an existing rule against the checklist every rule meets.
- `create-rule`: plan, scaffold, implement and test a new rule.
- `write-rule-docs`: write a rule's page or a guide, with tested examples.
