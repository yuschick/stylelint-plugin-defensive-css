---
title: no-unsafe-will-change
description: Save will-change for the elements and properties it can help.
instruction: "Use `will-change` only on the elements that need it, never on `*`. Give it at most two properties, and only ones the browser can composite, such as `transform` and `opacity`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-unsafe-will-change

Save will-change for the elements and properties it can help.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

`will-change` gives the browser a heads-up that something is about to move, so it can get ready. Used sparingly, that can smooth out a janky animation. Used everywhere, it does the opposite. Every hint can cost the browser a new layer to keep in memory, and a page full of them can end up slower than if we'd never said a word.

MDN puts it plainly: it's a last resort for a performance problem you already have, not a way to prevent one you might.

This rule catches the three ways it tends to go wrong: too many properties, properties the browser can't hand off to the GPU, and putting it on every element at once.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-unsafe-will-change": true
  }
}
```

### `maxProperties`

How many properties a single `will-change` may list. The default is `2`.

```json
{
  "rules": {
    "defensive-css/no-unsafe-will-change": [true, { "maxProperties": 3 }]
  }
}
```

✅ Passing with this option:

```css
.modal {
  will-change: transform, opacity, filter;
}
```

### `ignore`

Properties to allow even though the browser can't composite them. Each is an exact name, a `"/regex/"` string or a `RegExp`. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md) explains how they match.

```json
{
  "rules": {
    "defensive-css/no-unsafe-will-change": [
      true,
      { "ignore": ["width", "/^margin/"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.drawer {
  will-change: transform, width;
}
```

An ignored property still counts toward `maxProperties`.

## Examples

### ❌ Failing Examples

```css
/* Every. Single. Element. */
* {
  will-change: transform;
}

.list > * {
  will-change: opacity;
}

/* One more than the default limit */
.modal {
  will-change: transform, opacity, filter;
}

/* These need a new layout, so the GPU can't help */
.drawer {
  will-change: width, height;
}
```

### ✅ Passing Examples

```css
.card {
  will-change: transform;
}

.modal {
  will-change: transform, opacity;
}

/* The universal selector isn't what's being styled here */
* > .card {
  will-change: transform;
}

.toast {
  will-change: auto;
}
```

## Good to Know

- **These properties are considered safe:** `transform`, `transform-origin`, `translate`, `rotate`, `scale`, `opacity`, `filter`, `backdrop-filter` and `perspective`, along with the keywords `auto`, `contents` and `scroll-position`.
- **Each property is reported on its own,** so `width, height` above gives two problems.

## Browser Support

`will-change` has been supported in every major browser since January 2020.

## References

- [MDN: `will-change`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change)
- [CSS Will Change specification](https://drafts.csswg.org/css-will-change/)
