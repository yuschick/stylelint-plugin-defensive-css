---
title: require-pure-selectors
description: Style classes instead of the markup they happen to be on.
instruction: "Start every selector from a class or an ID, never from elements alone, such as `html` or `ul > li`. `:root` is fine. The `recommended` preset allows `*` too."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-pure-selectors

Style classes instead of the markup they happen to be on.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

`ul > li` is a perfectly good selector, right up until the list becomes a set of `div`s, or someone adds a second list to the page that was supposed to look nothing like it. Element selectors tie our styles to our markup, so changing one breaks the other.

A class says what something is, not which tag it's on. The markup is free to change, and the styles only go where we send them.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-pure-selectors": true
  }
}
```

### `ignoreElements`

Elements that are fine to style on their own, such as those in a reset.

```json
{
  "rules": {
    "defensive-css/require-pure-selectors": [
      true,
      { "ignoreElements": ["*", "html", "body"] }
    ]
  }
}
```

✅ Passing with this option:

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
}
```

### `ignoreAttributeModifiers`

Whether to allow an element with an attribute, such as `input[type="text"]`. It's off by default.

```json
{
  "rules": {
    "defensive-css/require-pure-selectors": [
      true,
      { "ignoreAttributeModifiers": true }
    ]
  }
}
```

✅ Passing with this option:

```css
input[type="text"] {
  border: 1px solid;
}
```

❌ Failing with this option:

```css
/* The button on its own is still just an element */
button {
  border: 1px solid;

  &[disabled] {
    opacity: 0.5;
  }
}
```

## Examples

### ❌ Failing Examples

```css
div {
  color: black;
}

ul > li {
  margin: 0;
}

button:active {
  color: black;
}

/* One class in the list doesn't cover for the element */
.btn,
button {
  color: black;
}
```

### ✅ Passing Examples

```css
.card {
  color: black;
}

/* An element is fine in the company of a class */
.card button {
  color: black;
}

/* Nested or not */
.article {
  p {
    margin: 0;
  }
}

.btn[disabled] {
  opacity: 0.5;
}

:root {
  --space: 1rem;
}
```

## Good to Know

- **Want no elements at all, even beside a class?** Stylelint already has a rule for that: [`selector-max-type`](https://stylelint.io/user-guide/rules/selector-max-type/) set to `0`, with `ignoreTypes` for the exceptions.
- **The [recommended preset](../../../docs/guides/presets.md#recommended) allows `*`,** since that's where so many resets start.

## Browser Support

Classes, IDs and elements work everywhere, as you'd expect.

## References

- [MDN: specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity)
- [Selectors specification: calculating specificity](https://drafts.csswg.org/selectors/#specificity-rules)
