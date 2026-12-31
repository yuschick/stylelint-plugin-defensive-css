---
title: Troubleshooting
description: What to do when the plugin does something you did not expect.
---

<a href="../../README.md"><img src="../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# Troubleshooting

Something's not right? Let's find out what.

## Stylelint Doesn't Report Anything

First, make sure the config you're editing is the one Stylelint is using. This prints the final config for a file, with every preset and override applied:

```bash
npx stylelint --print-config path/to/file.css
```

- **The rules aren't there:** the preset is missing from `extends`, or the plugin is in `plugins` but no rules are turned on. Adding the plugin only makes the rules available. It doesn't turn any of them on.
- **The rules are there:** have a look at the rule's page. It may be a case the rule leaves alone on purpose, such as a value it [can't read](./nesting-and-custom-syntaxes.md#when-a-rule-cant-know).
- **The terminal reports problems, but your editor doesn't:** reload the editor. Most extensions read the config only when they start. In VS Code, SCSS and Less also need to be listed in the extension's `stylelint.validate` setting.

## Unknown Rule

`Unknown rule defensive-css/…` means the rule was turned on without loading the plugin. Extend a preset, or add the plugin yourself:

```json
{
  "plugins": ["stylelint-plugin-defensive-css"],
  "rules": {
    "defensive-css/require-flex-wrap": true
  }
}
```

If the plugin is there, check the spelling. Upgrading from v1? The single `plugin/use-defensive-css` rule is gone. Replace it with the [`recommended` preset](./presets.md#recommended).

## Invalid Option

`Invalid value` or `Invalid option name` means a rule was given something it can't use. The usual suspects:

- **An on/off option written as an object.** It's `[true, { "severity": "warning" }]`, not `{ "severity": "warning" }`.
- **An option that's gone in v3,** such as `fix` or `strict`. The [migration guide](../migrations/v3.md) has the replacements.
- **A regular expression that isn't valid.** In JSON, every backslash needs a second one.

## The Plugin Won't Load

v3 is an ES module, and it needs Node 22.12 and Stylelint 16.7 or newer. Check both:

```bash
node --version
npx stylelint --version
```

On an older Node, the plugin stops with `needs Node 22.12.0 or newer`. If that only happens in CI, look at the version set there, often in an `.nvmrc` file.

If your config loads the plugin or a preset with `require()`, use its name as a string instead, and let Stylelint do the loading.

## A Report Looks Wrong

It happens. CSS has a lot of corners.

If the rule is right but the exception is yours, [Ignoring Patterns](./ignoring-patterns.md) shows how to make one. For a file from a library, that's usually an [override](./ignoring-patterns.md#overrides).

If the rule is wrong, please [open an issue](https://github.com/yuschick/stylelint-plugin-defensive-css/issues) with the smallest bit of CSS that shows it, your config, and your versions of Stylelint and the plugin. A rule that reports good CSS is a bug, and I'd like to fix it.
