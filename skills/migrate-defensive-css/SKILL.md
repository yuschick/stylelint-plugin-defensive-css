---
name: migrate-defensive-css
description: Migrate a project from v2 to v3 of stylelint-plugin-defensive-css. Use when asked to upgrade, update or migrate that plugin, or to fix the problems and invalid options it reports after an upgrade to v3.
---

# Migrate to v3 of stylelint-plugin-defensive-css

v3 reads CSS more accurately than v2, so the same styles can give new problems, and some old ones go away. Your job is to move the config over without changing what the project asked for, then sort what's new so the user can decide.

You may change the config, update the comments and run `--fix` as described here. Ask before changing styles in any other way, turning a rule off, or adding a disable comment.

## 1. Check the project

- **Git:** if there are uncommitted changes, ask the user to commit or stash them first.
- **Versions:** v3 needs Node 22.12 or newer, in CI too, and Stylelint 16.7 or newer. If either is older, stop and say so. Upgrading Stylelint is a migration of its own, and belongs in a separate change.
- **Configs:** find every Stylelint config that uses the plugin, including `package.json`, shared configs and the packages of a monorepo. Search for `defensive-css`, and leave out `node_modules`.
- **Lint command:** find how the project lints its styles, usually a script in `package.json`. Use the same files and options in the steps below.

## 2. Record what v2 reports

Lint before you change anything, and save the report outside the project, or somewhere Git ignores:

```bash
npx stylelint "src/**/*.css" --formatter json --output-file /tmp/stylelint-v2.json
```

- Problems make Stylelint exit with `2`, which is fine.
- Run it once more with `--report-needless-disables` and another file name. You'll need that report in step 7.
- If v3 is already installed, there's nothing to compare with. Carry on without the reports, and mention it at the end.

## 3. Upgrade

Use the project's own package manager, as in:

```bash
npm install --save-dev stylelint-plugin-defensive-css@3
```

The package is now an ES module. A config that names the plugin and presets as strings needs no change. One that loads them with `require()` should use their names instead.

## 4. Update the config

Run the plugin's command for the changes that need no judgment. Name each config, unless the only one is in this folder:

```bash
npx stylelint-plugin-defensive-css migrate path/to/.stylelintrc.json
```

It edits JSON, and prints what it did. For any other format it prints what may need to change, from the rules and options it finds in the file, so make those changes yourself where they apply. It can't see options that come from another file. Keep the file's formatting and comments.

`no-unsafe-clamp-font-size` is now `no-unsafe-fluid-font-size`. The command renames it only in configs, so search the styles for the old name and update every `stylelint-disable` comment that uses it. Stylelint doesn't warn about those. The comment stops working, and the problem it covered comes back.

The other changes are in `node_modules/stylelint-plugin-defensive-css/migrations/v3.json`, which lists every breaking change with what to do about it. It's long, so read only the ones that depend on the project:

```bash
node -p "require('./node_modules/stylelint-plugin-defensive-css/migrations/v3.json').filter(({ handledBy }) => handledBy === 'review')"
```

Go through each one, and apply it only if this project's config or tooling is affected. These need the most care:

- **`ignore` patterns.** v2 read every string as a regular expression that could match anywhere. v3 matches a plain string exactly, and reads a string between slashes as a regular expression. Work out what each pattern was there to ignore, from its text and the styles it matches. Then check that v3 still needs it: if linting without the pattern reports nothing new, remove it, as with a pattern for a `var()` in `require-system-font-fallback`. The new pattern has to cover everything the old one covers in the project today. When its intent isn't clear, choose the wider pattern, which is closer to v2. If it leaves out something the old one could have matched later, say so in your summary.
- **`ignore` patterns for selectors.** They're now compared with the flat selector, so `.list { .handle {} }` is `.list .handle`. A pattern that starts with `^` no longer matches a nested selector, so it usually has to lose the `^`. The `no-user-select-none-ignore` entry has recipes, and the [Ignoring Patterns](https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/docs/guides/ignoring-patterns.md#recipes-for-selectors) guide explains them.
- **Severity.** Some rules reported warnings on their own in v2, and now report errors unless the config says otherwise. If the project's own `rules` turn one on without a severity, keep what it had:
  - `require-dynamic-viewport-height` reported only warnings, so set `"severity": "warning"` on the rule.
  - `no-fixed-sizes` reported both, so don't set it on the whole rule. Under `properties`, give `[true, { "severity": "warning" }]` to `line-height`, `letter-spacing`, `word-spacing`, `gap`, `row-gap`, `column-gap`, and `margin`, `padding`, `scroll-margin` and `scroll-padding` with their longhands, such as `padding-top` and `padding-inline-start`. The rule's `strict` preset in `node_modules/stylelint-plugin-defensive-css/rules.json` lists the longhands. Everything else was an error, `font-size` included.
- **`strict` options.** If the command removed `strict: true`, the project lost that check. Turn on the Stylelint rule it names, unless the config already has it.

## 5. Compare

Lint again with the same files, and save the report beside the first:

```bash
npx stylelint "src/**/*.css" --formatter json --output-file /tmp/stylelint-v3.json
```

Fix the config first. `invalidOptionWarnings`, or a problem with the text `Unknown rule`, means a change in step 4 was missed.

Then compare the two reports by file and rule, only for rules that start with `defensive-css/`. Don't match on the text, because every message was rewritten, or on the exact position, because v3 points at a smaller part of the code. One old problem can also become several, one for each value. If a check moved to another rule, such as from `strict` to one of Stylelint's own, compare it under its new name.

For a rule with new problems, read why in the same file. Each `id` about a rule starts with its name:

```bash
node -p "require('./node_modules/stylelint-plugin-defensive-css/migrations/v3.json').filter(({ id }) => id.startsWith('require-flex-wrap'))"
```

## 6. Sort what's new

Problems v2 already reported aren't part of the upgrade. Leave them, and count them separately in your summary. Put each new problem in one of these groups. Look for exceptions first, before `--fix` changes them:

1. **Fixable.** `no-list-style-none`, `require-dynamic-viewport-height` and `require-grid-minmax` can be fixed with `--fix`, so run it on the files with new problems from these rules. It fixes everything it can in a file, older problems and other rules' included. Read the diff, and mention those.
2. **Needs review.** The problem is real, and someone has to choose the fix. Suggest one for each, or for each pattern when many are alike.
3. **An exception.** The style is right for this project. Suggest an `ignore` pattern if it repeats, or a `stylelint-disable` comment with a reason if it's a single place.

A new rule from a preset can report a lot at once. The problems are real, but they don't have to be fixed as part of the upgrade. Suggest `"severity": "warning"` for that rule instead, so the user can come back to it.

## 7. Clean up comments

Some of the comments that kept v2 quiet aren't needed anymore:

```bash
npx stylelint "src/**/*.css" --report-needless-disables
```

Look only at comments that name a `defensive-css/` rule, and compare them with the report from step 2:

- **The problem is now reported a line or two away:** move the comment there.
- **The problem is gone with v3:** remove the comment.
- **It was already needless in v2:** leave it, even if the breaking change says to remove it, and mention it.

## 8. Report back

Lint one last time, and run the project's tests if they cover its styles or its Stylelint output. Then give the user a summary they can review:

- The versions before and after, and every change to a config, with the reason for each one that took judgment.
- What `--fix` changed. `100dvh` in place of `100vh` can look different on a phone, so say where to look.
- What's new, in the groups from step 6, with the number of problems for each rule and what you suggest.
- What was already reported by v2, as a count for each rule.
- Checks that were lost or turned off, and anything you couldn't verify.

Don't commit unless you're asked to.
