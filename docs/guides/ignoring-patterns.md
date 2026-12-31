---
title: Ignoring Patterns
description: Make exceptions to a rule, from one line to a whole folder.
---

<a href="../../README.md"><img src="../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# Ignoring Patterns

Every rule has exceptions. The trick is making them small enough that the rule still does its job everywhere else.

From the smallest to the largest:

1. [A disable comment](#disable-comments), for one line
2. [The `ignore` option](#the-ignore-option), for a pattern that repeats
3. [An override](#overrides), for files that aren't yours

## Disable Comments

For a single line, Stylelint's own comments are the way to go. Everything after `--` is yours, so leave a note. The next person to read it will thank you, and it may well be you.

```json
{
  "rules": {
    "defensive-css/require-background-repeat": true
  }
}
```

✅ This one is on purpose, and says so:

```css
.pattern {
  /* stylelint-disable-next-line defensive-css/require-background-repeat -- the tiles are meant to repeat */
  background-image: url("tiles.webp");
}
```

Put the comment right above the declaration that's reported, or above the selector when that's what the problem points to. Stylelint's docs cover [the other kinds of comments](https://stylelint.io/user-guide/ignore-code/).

## The `ignore` Option

Eleven rules have an `ignore` option, and each compares it with something different:

| Rule                                                                                             | Compared with                       | For example             |
| :----------------------------------------------------------------------------------------------- | :---------------------------------- | :---------------------- |
| [`no-unsafe-will-change`](../../src/rules/no-unsafe-will-change/README.md)                       | A property in `will-change`         | `width`                 |
| [`no-hidden-caret`](../../src/rules/no-hidden-caret/README.md)                                   | The flat selector                   | `.login .otp-input`     |
| [`no-user-select-none`](../../src/rules/no-user-select-none/README.md)                           | The flat selector                   | `.list .drag-handle`    |
| [`require-contain-intrinsic-size`](../../src/rules/require-contain-intrinsic-size/README.md)     | The flat selector                   | `.page .content-auto`   |
| [`require-content-alt`](../../src/rules/require-content-alt/README.md)                           | The flat selector                   | `.rating .icon::before` |
| [`require-custom-property-fallback`](../../src/rules/require-custom-property-fallback/README.md) | The `var()`                         | `var(--ds-color-text)`  |
| [`require-field-sizing-limits`](../../src/rules/require-field-sizing-limits/README.md)           | The flat selector                   | `.form .auto-size`      |
| [`require-forced-colors-mask`](../../src/rules/require-forced-colors-mask/README.md)             | The flat selector                   | `.page .wavy-divider`   |
| [`require-grid-minmax`](../../src/rules/require-grid-minmax/README.md)                           | The flat selector                   | `.page .legacy-layout`  |
| [`require-position-try`](../../src/rules/require-position-try/README.md)                         | The flat selector                   | `.tabs .underline`      |
| [`require-system-font-fallback`](../../src/rules/require-system-font-fallback/README.md)         | The font family, without its quotes | `Brand Display`         |

Patterns follow the same conventions as Stylelint's built-in rules:

- **A plain string** has to match exactly. `".icon"` matches `.icon` and nothing else.
- **A string between slashes** is a regular expression, such as `"/^\\.icon-/"`. Add an `i` after the last slash to ignore letter case.
- **A `RegExp`** works too, if your config is a JavaScript file.

Remember to double each backslash in JSON. In JavaScript, a `RegExp` lets you skip that part:

```js
export default {
  rules: {
    "defensive-css/no-user-select-none": [true, { ignore: [/^\.icon-/] }],
  },
};
```

### Recipes for Selectors

[`no-hidden-caret`](../../src/rules/no-hidden-caret/README.md), [`no-user-select-none`](../../src/rules/no-user-select-none/README.md), [`require-contain-intrinsic-size`](../../src/rules/require-contain-intrinsic-size/README.md), [`require-content-alt`](../../src/rules/require-content-alt/README.md), [`require-field-sizing-limits`](../../src/rules/require-field-sizing-limits/README.md), [`require-forced-colors-mask`](../../src/rules/require-forced-colors-mask/README.md), [`require-grid-minmax`](../../src/rules/require-grid-minmax/README.md) and [`require-position-try`](../../src/rules/require-position-try/README.md) compare each pattern with the **flat selector** of the rule that holds the declaration. That's the selector in the compiled CSS, and the one your browser's developer tools show.

| You write                                      | It's compared as      |
| :--------------------------------------------- | :-------------------- |
| `.drag-handle {}`                              | `.drag-handle`        |
| `.list { .drag-handle {} }`                    | `.list .drag-handle`  |
| `.drag-handle { &:active {} }`                 | `.drag-handle:active` |
| `.drag-handle { .icon {} }`                    | `.drag-handle .icon`  |
| `.drag-handle { @media (pointer: coarse) {} }` | `.drag-handle`        |

A plain string fits only one of those, so most of the time you'll want a regular expression. Here are four to copy. Swap `drag-handle` for your own class.

| To ignore                         | Pattern                                   | Matches                                                                   | Doesn't match                               |
| :-------------------------------- | :---------------------------------------- | :------------------------------------------------------------------------ | :------------------------------------------ |
| That exact selector               | `".drag-handle"`                          | `.drag-handle`                                                            | `.list .drag-handle`, `.drag-handle:active` |
| The element, wherever it's nested | `"/\\.drag-handle$/"`                     | `.drag-handle`, `.list .drag-handle`                                      | `.drag-handle:active`, `.drag-handle .icon` |
| The element and its states        | `"/\\.drag-handle(?![\\w-])[^\\s>+~]*$/"` | `.drag-handle:active`, `.drag-handle::before`, `.drag-handle.is-dragging` | `.drag-handle .icon`                        |
| The element and everything in it  | `"/\\.drag-handle(?![\\w-])/"`            | `.drag-handle .icon`, `.list .drag-handle:active`                         | `.drag-handle-icon`                         |

The last one matches any selector that mentions the class at all, even `.item:not(.drag-handle)`. Check what it covers before you rely on it.

Here's the third in action:

```json
{
  "rules": {
    "defensive-css/no-user-select-none": [
      true,
      { "ignore": ["/\\.drag-handle(?![\\w-])[^\\s>+~]*$/"] }
    ]
  }
}
```

✅ The element and its states are ignored:

```css
.list {
  .drag-handle {
    user-select: none;

    &:active {
      user-select: none;
    }
  }
}
```

❌ What's inside it isn't:

```css
.drag-handle .label {
  user-select: none;
}
```

A few things to keep in mind:

- **In a selector list, every selector has to match.** `.card, .drag-handle` is reported because of `.card`.
- **A Sass or Less suffix is compared as written.** In `.card { &__handle {} }`, that's `&__handle`, so `"/__handle$/"` does the trick.
- **Keyframes and mixins have no selector to compare,** so use a disable comment there.

## Overrides

Styles from someone else aren't ours to fix. An override turns rules off for whole files or folders:

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"],
  "overrides": [
    {
      "files": ["vendor/**/*.css"],
      "rules": {
        "defensive-css/no-mixed-vendor-prefixes": null,
        "defensive-css/require-pure-selectors": null
      }
    }
  ]
}
```

If you'd rather not lint a folder at all, use Stylelint's [`ignoreFiles`](https://stylelint.io/user-guide/configure/#ignorefiles).

## Turning a Rule Off

Not every rule fits every team, and that's fine. Set it to `null`, and carry on:

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"],
  "rules": {
    "defensive-css/require-named-grid-lines": null
  }
}
```
