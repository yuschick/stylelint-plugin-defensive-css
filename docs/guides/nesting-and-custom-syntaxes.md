---
title: Nesting and Custom Syntaxes
description: How the rules read nested CSS, SCSS and Less.
---

<a href="../../README.md"><img src="../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# Nesting and Custom Syntaxes

Nested CSS works out of the box, and so do SCSS and Less with a little setup. This guide covers how the rules read them, which helps when a report isn't quite what you expected.

## Nesting

There's one idea behind all of it: **nested CSS gives the same result as the same CSS written flat.**

Take [`require-flex-wrap`](../../src/rules/require-flex-wrap/README.md):

```json
{
  "rules": {
    "defensive-css/require-flex-wrap": true
  }
}
```

❌ These are different elements, so the wrapping doesn't help the list:

```css
/* .list and .list .item */
.list {
  display: flex;

  .item {
    flex-wrap: wrap;
  }
}
```

✅ This is the same element, just more specific:

```css
/* .list.is-wide is also .list */
.list {
  flex-wrap: wrap;

  &.is-wide {
    display: flex;
  }
}
```

If you're ever unsure what a rule sees, picture the flat version. Your browser's developer tools will show it to you.

### Messages Name the Flat Selector

The same goes for messages. Nest `&:hover` in `.card`, and the message says `.card:hover`. When a parent has several selectors, you get a problem for each, because that's how many there are once the CSS is flat.

### Conditions Count

A declaration inside `@media`, `@supports` or `@container` applies only when that condition does. So a safeguard inside one covers only that condition:

❌ Below 40rem, there's no wrapping:

```css
.list {
  display: flex;

  @media (min-width: 40rem) {
    flex-wrap: wrap;
  }
}
```

✅ Here, the two go together:

```css
.list {
  @media (min-width: 40rem) {
    display: flex;
    flex-wrap: wrap;
  }
}
```

## SCSS and Less

Stylelint needs a custom syntax to read anything that isn't plain CSS. For SCSS, install [`postcss-scss`](https://github.com/postcss/postcss-scss). For Less, it's [`postcss-less`](https://github.com/shellscape/postcss-less).

```bash
npm install --save-dev postcss-scss
```

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"],
  "overrides": [
    {
      "files": ["**/*.scss"],
      "customSyntax": "postcss-scss"
    }
  ]
}
```

If you already extend a config like `stylelint-config-standard-scss`, it has done this part for you.

### When a Rule Can't Know

Stylelint reads your source files, not the CSS that comes out of Sass or Less. A rule can't tell what `$gap` holds or what `@include card` adds. In those cases, the rules don't guess. **If a rule can't be sure there's a problem, it doesn't report one.**

✅ The mixin may well set `flex-wrap`, so this is left alone:

```scss
.list {
  @include row;
  display: flex;
}
```

✅ And this isn't an element until something extends it:

```scss
%row {
  display: flex;
}
```

❌ What the rule _can_ read is checked as usual:

```scss
.list {
  $gap: 1rem;
  display: flex;
  gap: $gap;
}
```

That means a few real problems can hide behind a mixin. If that worries you, lint the compiled CSS too. It's the one place where nothing is left to guess.

## CSS-in-JS and Everything Else

The rules work with whatever Stylelint can parse, but CSS, SCSS and Less are what this plugin is tested with. If something else gives you strange results, [open an issue](https://github.com/yuschick/stylelint-plugin-defensive-css/issues) and let's have a look.
