---
title: require-named-grid-lines
description: Name grid lines instead of counting them.
instruction: "Name the line before every grid track, as in `[main] 1fr [aside] 250px`, for columns and rows, and inside `repeat()` too. A line where a grid area starts or ends already has a name."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-named-grid-lines

Name grid lines instead of counting them.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Quick, what does `grid-column: 2 / 4` mean? Without the grid it belongs to, there's no telling. And once someone adds a column at the start, it means something else entirely.

Names stay put. `grid-column: main` tells the next developer where the item goes, and keeps going there when the grid around it changes. That next developer is often us, six months later.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-named-grid-lines": true
  }
}
```

### `columns`

Whether to check columns. It's on by default. Set it to `false` to turn it off, or give it a severity of its own.

### `rows`

The same, for rows.

```json
{
  "rules": {
    "defensive-css/require-named-grid-lines": [
      true,
      {
        "columns": [true, { "severity": "warning" }],
        "rows": false
      }
    ]
  }
}
```

✅ Passing with these options:

```css
.stack {
  grid-template-rows: auto 1fr;
}
```

❌ Failing with these options, as a warning:

```css
.layout {
  grid-template-columns: 1fr 1fr;
}
```

## Examples

### ❌ Failing Examples

```css
/* Each unnamed track is its own problem, so this one gives two */
.layout {
  grid-template-columns: 1fr 250px;
}

.stack {
  grid-template-rows: auto 1fr;
}

/* The second track has no name in either copy */
.pairs {
  grid-template-columns: repeat(2, [label] 1fr 2fr);
}

.shorthand {
  grid: auto / 1fr 1fr;
}

/* The header spans both columns, so nothing names the line between them */
.areas {
  grid-template: "header header" 40px / 1fr 200px;
}
```

### ✅ Passing Examples

```css
.layout {
  grid-template-columns: [main] 1fr [aside] 250px;
}

.stack {
  grid-template-rows: [header] auto [content] 1fr;
}

.pairs {
  grid-template-columns: repeat(2, [label] 1fr [value] 2fr);
}

/* The areas already name every line here */
.areas {
  grid-template:
    "header header" 40px
    "main aside" 1fr
    / 1fr 200px;
}

/* These tracks come from the parent grid */
.nested {
  grid-template-columns: subgrid;
}
```

## Good to Know

- **Grid areas name lines for us.** An area called `main` gives us `main-start` and `main-end`, for columns and rows. It works with `grid-template-areas` too, as long as the areas apply wherever the tracks do.
- **`repeat()` is read as if it were written out,** so every copy needs its names.
- **Implicit tracks aren't checked.** `grid-auto-rows` and the sizes beside `auto-flow` can't have names.
- **This one is about maintainability, not a broken layout.** The [recommended preset](../../../docs/guides/presets.md#recommended) reports rows as warnings for that reason.

## Browser Support

Named grid lines have been supported in every major browser since October 2017.

## References

- [MDN: layout using named grid lines](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Named_grid_lines)
- [CSS Grid specification: named lines](https://drafts.csswg.org/css-grid/#named-lines)
