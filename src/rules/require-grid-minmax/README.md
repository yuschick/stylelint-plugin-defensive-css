---
title: require-grid-minmax
description: Stop long content from stretching a grid column.
instruction: "Use `minmax(0, 1fr)` instead of `1fr` in `grid-template-columns` and `grid-auto-columns`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-grid-minmax

Stop long content from stretching a grid column.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** 🔧 [Yes](#autofix)

<!-- /generated -->

## Why It Matters

We tend to read `1fr` as "an equal share of the space." What it really says is "an equal share, but never smaller than my content." So one long word, a wide image or a pasted URL can stretch its column, and the grid stretches right along with it.

`minmax(0, 1fr)` takes that minimum away. The column gets its share and nothing more, whatever ends up inside it.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-grid-minmax": true
  }
}
```

### `ignore`

Selectors where a plain `1fr` is a deliberate choice. Each is an exact selector, a `"/regex/"` string or a `RegExp`, and it's compared with the **flat selector**, the one you'd see in the browser's developer tools. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md#recipes-for-selectors) has recipes to copy.

```json
{
  "rules": {
    "defensive-css/require-grid-minmax": [
      true,
      { "ignore": [".legacy-layout", "/^\\.grid-/"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.legacy-layout {
  grid-template-columns: 1fr 250px;
}

.grid-main {
  grid-template-columns: 1fr 250px;
}
```

❌ Failing with this option:

```css
/* Compared as `.page .legacy-layout` */
.page {
  .legacy-layout {
    grid-template-columns: 1fr 250px;
  }
}
```

## Examples

### ❌ Failing Examples

```css
.layout {
  grid-template-columns: 1fr 250px;
}

.gallery {
  grid-template-columns: repeat(3, 1fr);
}

.carousel {
  grid-auto-columns: 1fr;
}

/* One safe column doesn't cover for the other */
.split {
  grid-template-columns: minmax(0, 1fr) 1fr;
}
```

### ✅ Passing Examples

```css
.layout {
  grid-template-columns: minmax(0, 1fr) 250px;
}

.gallery {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

/* Any minmax() is a decision about the minimum */
.cards {
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
}

/* Rows are meant to grow with their content */
.stack {
  grid-template-rows: 1fr auto;
}
```

## Autofix

Running Stylelint with `--fix` wraps each plain `1fr` in `minmax()`.

❌ Before

```css
.layout {
  grid-template-columns: 1fr repeat(2, 1fr) 250px;
}
```

✅ After

```css
.layout {
  grid-template-columns: minmax(0, 1fr) repeat(2, minmax(0, 1fr)) 250px;
}
```

## Good to Know

- **Shrinking has to go somewhere.** The column no longer grows, so long content may overflow inside it. `overflow-wrap: anywhere` or `overflow: auto` on the item usually takes care of that.
- **Only `1fr` is reported.** Other sizes, such as `2fr`, are left alone.
- **The `grid` and `grid-template` shorthands aren't checked.**

## Browser Support

Grid and `minmax()` have been supported in every major browser since October 2017.

## References

- [MDN: `minmax()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/minmax)
- [CSS Grid specification: automatic minimum size of grid items](https://drafts.csswg.org/css-grid/#min-size-auto)
