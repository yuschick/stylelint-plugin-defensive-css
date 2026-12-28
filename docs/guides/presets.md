---
title: Presets
description: What each preset turns on, and how to choose between them.
---

<a href="../../README.md"><img src="../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# Presets

A preset is a set of rules somebody already configured for you. There are three, and you can change anything about them.

## Which One Should I Use?

It depends, but not that much:

- **Most projects:** `recommended`.
- **A codebase that isn't ready for that:** `accessibility`. It's the shortest list, and it's the one that affects people the most.
- **A new project or a design system:** `strict`, while there's nothing to clean up yet.

Add the one you want to your Stylelint config:

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"]
}
```

The presets turn on only this plugin's rules. Stylelint's own rules are up to you, and [`stylelint-config-standard`](https://github.com/stylelint/stylelint-config-standard) is a good companion.

## Recommended

Sensible defaults for most projects: the rules that catch real layout and accessibility bugs without asking you to change how you write CSS. Dynamic viewport units, named grid rows and font sizes the plugin can't compare are warnings. Everything else is an error.

<details>
<summary>See everything in <code>recommended</code></summary>

<!-- generated:preset:recommended -->

```json
{
  "plugins": ["stylelint-plugin-defensive-css"],
  "rules": {
    "defensive-css/no-accidental-hover": true,
    "defensive-css/no-concatenated-unit": true,
    "defensive-css/no-cyclic-custom-property": true,
    "defensive-css/no-fixed-root-font-size": true,
    "defensive-css/no-list-style-none": true,
    "defensive-css/no-mixed-vendor-prefixes": true,
    "defensive-css/no-unsafe-fluid-font-size": [
      true,
      { "reportUnresolvable": [true, { "severity": "warning" }] }
    ],
    "defensive-css/no-unsafe-will-change": true,
    "defensive-css/no-user-select-none": true,
    "defensive-css/require-background-repeat": true,
    "defensive-css/require-dynamic-viewport-height": [
      true,
      { "severity": "warning" }
    ],
    "defensive-css/require-flex-wrap": true,
    "defensive-css/require-focus-visible": true,
    "defensive-css/require-forced-colors-focus": true,
    "defensive-css/require-grid-minmax": true,
    "defensive-css/require-named-grid-lines": [
      true,
      { "columns": true, "rows": [true, { "severity": "warning" }] }
    ],
    "defensive-css/require-prefers-reduced-motion": true,
    "defensive-css/require-pure-selectors": [true, { "ignoreElements": ["*"] }],
    "defensive-css/require-system-font-fallback": true
  }
}
```

<!-- /generated -->

</details>

## Accessibility

The rules that affect whether people can perceive and operate a page: hover, focus, the text caret, lists, symbols, text selection, text size and motion.

Accessibility isn't all or nothing. These rules won't make a page accessible on their own, but they do catch some of the bugs that are easiest to miss with a mouse, a big screen and good eyesight.

<details>
<summary>See everything in <code>accessibility</code></summary>

<!-- generated:preset:accessibility -->

```json
{
  "plugins": ["stylelint-plugin-defensive-css"],
  "rules": {
    "defensive-css/no-accidental-hover": true,
    "defensive-css/no-fixed-root-font-size": true,
    "defensive-css/no-hidden-caret": true,
    "defensive-css/no-list-style-none": true,
    "defensive-css/no-unsafe-fluid-font-size": [
      true,
      { "reportUnresolvable": [true, { "severity": "warning" }] }
    ],
    "defensive-css/no-user-select-none": true,
    "defensive-css/require-content-alt": true,
    "defensive-css/require-focus-visible": true,
    "defensive-css/require-forced-colors-focus": true,
    "defensive-css/require-forced-colors-mask": true,
    "defensive-css/require-prefers-reduced-motion": true
  }
}
```

<!-- /generated -->

</details>

## Strict

Everything. Every rule, including the ones that ask for a certain way of working, like putting [all styles in a cascade layer](../../src/rules/require-at-layer/README.md) or [giving every custom property a fallback](../../src/rules/require-custom-property-fallback/README.md).

<details>
<summary>See everything in <code>strict</code></summary>

<!-- generated:preset:strict -->

```json
{
  "plugins": ["stylelint-plugin-defensive-css"],
  "rules": {
    "defensive-css/no-accidental-hover": true,
    "defensive-css/no-concatenated-unit": true,
    "defensive-css/no-cyclic-custom-property": true,
    "defensive-css/no-fixed-root-font-size": true,
    "defensive-css/no-fixed-sizes": [
      true,
      {
        "properties": {
          "block-size": true,
          "font-size": true,
          "height": true,
          "inline-size": true,
          "grid": true,
          "grid-template-columns": true,
          "grid-template-rows": true,
          "max-block-size": true,
          "max-height": true,
          "max-inline-size": true,
          "max-width": true,
          "width": true,
          "padding": [true, { "severity": "warning" }],
          "padding-top": [true, { "severity": "warning" }],
          "padding-right": [true, { "severity": "warning" }],
          "padding-bottom": [true, { "severity": "warning" }],
          "padding-left": [true, { "severity": "warning" }],
          "padding-inline": [true, { "severity": "warning" }],
          "padding-block": [true, { "severity": "warning" }],
          "padding-inline-start": [true, { "severity": "warning" }],
          "padding-inline-end": [true, { "severity": "warning" }],
          "padding-block-start": [true, { "severity": "warning" }],
          "padding-block-end": [true, { "severity": "warning" }],
          "margin": [true, { "severity": "warning" }],
          "margin-top": [true, { "severity": "warning" }],
          "margin-right": [true, { "severity": "warning" }],
          "margin-bottom": [true, { "severity": "warning" }],
          "margin-left": [true, { "severity": "warning" }],
          "margin-inline": [true, { "severity": "warning" }],
          "margin-block": [true, { "severity": "warning" }],
          "margin-inline-start": [true, { "severity": "warning" }],
          "margin-inline-end": [true, { "severity": "warning" }],
          "margin-block-start": [true, { "severity": "warning" }],
          "margin-block-end": [true, { "severity": "warning" }],
          "gap": [true, { "severity": "warning" }],
          "row-gap": [true, { "severity": "warning" }],
          "column-gap": [true, { "severity": "warning" }],
          "scroll-margin": [true, { "severity": "warning" }],
          "scroll-margin-top": [true, { "severity": "warning" }],
          "scroll-margin-right": [true, { "severity": "warning" }],
          "scroll-margin-bottom": [true, { "severity": "warning" }],
          "scroll-margin-left": [true, { "severity": "warning" }],
          "scroll-padding": [true, { "severity": "warning" }],
          "scroll-padding-top": [true, { "severity": "warning" }],
          "scroll-padding-right": [true, { "severity": "warning" }],
          "scroll-padding-bottom": [true, { "severity": "warning" }],
          "scroll-padding-left": [true, { "severity": "warning" }],
          "scroll-margin-block": [true, { "severity": "warning" }],
          "scroll-margin-block-start": [true, { "severity": "warning" }],
          "scroll-margin-block-end": [true, { "severity": "warning" }],
          "scroll-margin-inline": [true, { "severity": "warning" }],
          "scroll-margin-inline-start": [true, { "severity": "warning" }],
          "scroll-margin-inline-end": [true, { "severity": "warning" }],
          "scroll-padding-block": [true, { "severity": "warning" }],
          "scroll-padding-block-start": [true, { "severity": "warning" }],
          "scroll-padding-block-end": [true, { "severity": "warning" }],
          "scroll-padding-inline": [true, { "severity": "warning" }],
          "scroll-padding-inline-start": [true, { "severity": "warning" }],
          "scroll-padding-inline-end": [true, { "severity": "warning" }],
          "line-height": [true, { "severity": "warning" }],
          "letter-spacing": [true, { "severity": "warning" }],
          "word-spacing": [true, { "severity": "warning" }],
          "border": [true, { "severity": "warning" }],
          "border-width": [true, { "severity": "warning" }],
          "border-top-width": [true, { "severity": "warning" }],
          "border-right-width": [true, { "severity": "warning" }],
          "border-bottom-width": [true, { "severity": "warning" }],
          "border-left-width": [true, { "severity": "warning" }],
          "border-inline-width": [true, { "severity": "warning" }],
          "border-block-width": [true, { "severity": "warning" }],
          "border-inline-start-width": [true, { "severity": "warning" }],
          "border-inline-end-width": [true, { "severity": "warning" }],
          "border-block-start-width": [true, { "severity": "warning" }],
          "border-block-end-width": [true, { "severity": "warning" }],
          "border-radius": [true, { "severity": "warning" }],
          "border-top-left-radius": [true, { "severity": "warning" }],
          "border-top-right-radius": [true, { "severity": "warning" }],
          "border-bottom-right-radius": [true, { "severity": "warning" }],
          "border-bottom-left-radius": [true, { "severity": "warning" }],
          "border-start-start-radius": [true, { "severity": "warning" }],
          "border-start-end-radius": [true, { "severity": "warning" }],
          "border-end-start-radius": [true, { "severity": "warning" }],
          "border-end-end-radius": [true, { "severity": "warning" }],
          "box-shadow": [true, { "severity": "warning" }],
          "column-rule-width": [true, { "severity": "warning" }],
          "outline": [true, { "severity": "warning" }],
          "outline-width": [true, { "severity": "warning" }],
          "outline-offset": [true, { "severity": "warning" }],
          "text-shadow": [true, { "severity": "warning" }],
          "text-decoration-thickness": [true, { "severity": "warning" }],
          "text-underline-offset": [true, { "severity": "warning" }],
          "top": [true, { "severity": "warning" }],
          "right": [true, { "severity": "warning" }],
          "bottom": [true, { "severity": "warning" }],
          "left": [true, { "severity": "warning" }],
          "inset": [true, { "severity": "warning" }],
          "inset-inline": [true, { "severity": "warning" }],
          "inset-block": [true, { "severity": "warning" }],
          "inset-inline-start": [true, { "severity": "warning" }],
          "inset-inline-end": [true, { "severity": "warning" }],
          "inset-block-start": [true, { "severity": "warning" }],
          "inset-block-end": [true, { "severity": "warning" }],
          "translate": [true, { "severity": "warning" }],
          "transform": [true, { "severity": "warning" }]
        }
      }
    ],
    "defensive-css/no-hidden-caret": true,
    "defensive-css/no-list-style-none": true,
    "defensive-css/no-mixed-vendor-prefixes": true,
    "defensive-css/no-unsafe-fluid-font-size": true,
    "defensive-css/no-unsafe-will-change": true,
    "defensive-css/no-user-select-none": true,
    "defensive-css/require-at-layer": true,
    "defensive-css/require-background-repeat": true,
    "defensive-css/require-contain-intrinsic-size": true,
    "defensive-css/require-content-alt": true,
    "defensive-css/require-custom-property-fallback": true,
    "defensive-css/require-dynamic-viewport-height": [
      true,
      { "properties": { "min-block-size": true, "min-height": true } }
    ],
    "defensive-css/require-field-sizing-limits": true,
    "defensive-css/require-flex-wrap": true,
    "defensive-css/require-focus-visible": true,
    "defensive-css/require-forced-colors-focus": true,
    "defensive-css/require-forced-colors-mask": true,
    "defensive-css/require-grid-minmax": true,
    "defensive-css/require-if-else": true,
    "defensive-css/require-named-grid-lines": true,
    "defensive-css/require-overscroll-behavior": true,
    "defensive-css/require-position-try": true,
    "defensive-css/require-prefers-reduced-motion": true,
    "defensive-css/require-pure-selectors": true,
    "defensive-css/require-scrollbar-gutter": true,
    "defensive-css/require-system-font-fallback": true
  }
}
```

<!-- /generated -->

</details>

## Making a Preset Your Own

Whatever you add to `rules` wins over the preset. Change a rule's options, or turn it off with `null`:

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"],
  "rules": {
    "defensive-css/no-fixed-sizes": [true, { "severity": "warning" }],
    "defensive-css/require-named-grid-lines": null
  }
}
```

Your options replace the preset's rather than adding to them. So if you change [`require-pure-selectors`](../../src/rules/require-pure-selectors/README.md), which `recommended` configures to allow `*`, include `"ignoreElements": ["*"]` to keep that.
