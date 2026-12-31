---
title: no-user-select-none
description: Let people select and copy the text on the page.
instruction: "Never use `user-select: none`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-user-select-none

Let people select and copy the text on the page.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

People select text for all sorts of reasons. To copy an address. To look up a word. To keep their place while reading, or to have a tool read a passage out loud. `user-select: none` takes that away, and usually from more of the page than we meant to.

There are good reasons to use it. Dragging a handle shouldn't highlight half the page, and nobody needs to select an icon. Those are exceptions though, and exceptions are what the `ignore` option is for.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-user-select-none": true
  }
}
```

### `ignore`

Selectors where `user-select: none` is a deliberate choice. Each is an exact selector, a `"/regex/"` string or a `RegExp`, and it's compared with the **flat selector**, the one you'd see in the browser's developer tools.

That means a plain string like `".drag-handle"` won't match `.list .drag-handle` or `.drag-handle:active`. Most of the time, a regular expression is what you want. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md#recipes-for-selectors) has recipes to copy.

```json
{
  "rules": {
    "defensive-css/no-user-select-none": [
      true,
      { "ignore": ["/\\.drag-handle$/", "/^\\.icon-/"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.drag-handle {
  user-select: none;
}

/* Compared as `.list .drag-handle` */
.list {
  .drag-handle {
    user-select: none;
  }
}

.icon-close {
  user-select: none;
}
```

❌ Failing with this option:

```css
/* Compared as `.drag-handle .label` */
.drag-handle {
  .label {
    user-select: none;
  }
}
```

## Examples

### ❌ Failing Examples

```css
.card {
  user-select: none;
}

/* Prefixes count too */
.banner {
  -webkit-user-select: none;
}

.article {
  .quote {
    user-select: none;
  }
}
```

### ✅ Passing Examples

```css
.card {
  user-select: auto;
}

.article {
  user-select: text;
}

/* One click selects the whole thing. Lovely for code snippets. */
.snippet {
  user-select: all;
}
```

## Good to Know

- **In a selector list, every selector has to match `ignore`.** `.card, .drag-handle` is still reported because of `.card`.
- **A keyframe or a mixin has no selector to compare,** so `ignore` can't reach it. Use a [disable comment](../../../docs/guides/ignoring-patterns.md#disable-comments) there.

## Browser Support

`user-select` has been supported in every major browser since December 2026, when Safari 27.3 dropped the need for a prefix. Older versions of Safari need `-webkit-user-select`.

## References

- [MDN: `user-select`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/user-select)
- [CSS Basic User Interface specification: content selection](https://drafts.csswg.org/css-ui/#content-selection)
