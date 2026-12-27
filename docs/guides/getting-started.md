---
title: Getting Started
description: Install the plugin, turn on some rules and fix your first problems.
---

<a href="../../README.md"><img src="../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# Getting Started

Let's get the plugin running, then make it our own.

## Install

The plugin needs [Stylelint](https://stylelint.io/) 16.7 or newer and Node 22.12 or newer. If your project doesn't have Stylelint yet, set that up first. One command does it:

```bash
npm create stylelint@latest
```

Then add the plugin:

```bash
npm install --save-dev stylelint-plugin-defensive-css
```

Using Yarn or pnpm? `yarn add --dev` and `pnpm add --save-dev` work the same way.

## Start With a Preset

The quickest way in is a preset. Add it to the `extends` array in your Stylelint config. If there's something in there already, put the preset after it.

```json
{
  "extends": [
    "stylelint-config-standard",
    "stylelint-plugin-defensive-css/configs/recommended"
  ]
}
```

A preset loads the plugin too, so there's nothing else to add. [Presets](./presets.md) covers the three we have and how to choose.

## Run It

```bash
npx stylelint "**/*.css"
```

Each problem ends with the name of its rule, such as `defensive-css/require-flex-wrap`. Every rule has a page explaining why it matters and what to do, and they're all in the [list of rules](../README.md#rules).

Some rules can do the work for you. Those are marked with 🔧 in the list:

```bash
npx stylelint "**/*.css" --fix
```

## Pick Your Own Rules

Prefer to choose each rule yourself? Skip the preset, add the plugin and turn on what you need.

```json
{
  "plugins": ["stylelint-plugin-defensive-css"],
  "rules": {
    "defensive-css/require-flex-wrap": true,
    "defensive-css/require-focus-visible": true
  }
}
```

The two work together as well. Your own `rules` win over the preset, so you can change a rule, or turn it off with `null`.

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"],
  "rules": {
    "defensive-css/require-named-grid-lines": null,
    "defensive-css/require-at-layer": [true, { "severity": "warning" }]
  }
}
```

## Configuring a Rule

A rule is either `true`, or `true` along with some options:

```json
{
  "rules": {
    "defensive-css/require-flex-wrap": true,
    "defensive-css/no-unsafe-will-change": [
      true,
      { "maxProperties": 3, "severity": "warning" }
    ]
  }
}
```

Options like `maxProperties` belong to one rule, and that rule's page explains them. These come from Stylelint and work on every rule:

| Option           | What it does                                                                                                               |
| :--------------- | :------------------------------------------------------------------------------------------------------------------------- |
| `severity`       | Reports problems as an `"error"` or a `"warning"`. Without it, Stylelint's `defaultSeverity` decides, and that's an error. |
| `message`        | Replaces the message. Handy for pointing your team to your own guidelines.                                                 |
| `disableFix`     | Reports problems without fixing them, even with `--fix`.                                                                   |
| `reportDisables` | Reports the comments that turn the rule off.                                                                               |

Stylelint's [configuration docs](https://stylelint.io/user-guide/configure/) cover each of them in detail.

### On/Off Options

Some options turn a single check on or off, such as `columns` and `rows` in [`require-named-grid-lines`](../../src/rules/require-named-grid-lines/README.md). They accept `true`, `false`, or `true` with a severity of its own:

```json
{
  "rules": {
    "defensive-css/require-named-grid-lines": [
      true,
      {
        "columns": true,
        "rows": [true, { "severity": "warning" }]
      }
    ]
  }
}
```

## Adding It to an Existing Project

Turning on a linter in a codebase that has never had one can be a humbling experience. A few hundred errors on day one doesn't mean anyone did anything wrong. It means the rules are new.

So take it one step at a time:

1. Start with the `accessibility` or `recommended` preset.
2. Set `"defaultSeverity": "warning"` in your Stylelint config, so nothing blocks a pull request yet.
3. Run `--fix` and review the changes.
4. Work through what's left one rule at a time, and move each rule to `"severity": "error"` once it's clean.

For the exceptions, and there will be exceptions, there's [Ignoring Patterns](./ignoring-patterns.md).
