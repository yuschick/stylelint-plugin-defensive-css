---
title: require-overscroll-behavior
description: Keep scrolling inside the thing being scrolled.
instruction: "Wherever `overflow` is `auto` or `scroll`, set `overscroll-behavior`. Use `contain` to keep the page behind from scrolling."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-overscroll-behavior

Keep scrolling inside the thing being scrolled.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

We've all been there. You scroll to the end of a menu or a modal, keep going for a moment, and the page behind it starts to move. Close the modal, and you're nowhere near where you left off.

It's called scroll chaining, and it's the default. `overscroll-behavior: contain` puts an end to it, so scrolling a modal scrolls the modal. That's it.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-overscroll-behavior": true
  }
}
```

### `x`

Whether to check horizontal overflow. It's on by default. Set it to `false` to turn it off, or give it a severity of its own.

### `y`

The same, for vertical overflow.

```json
{
  "rules": {
    "defensive-css/require-overscroll-behavior": [
      true,
      {
        "x": false,
        "y": [true, { "severity": "warning" }]
      }
    ]
  }
}
```

✅ Passing with these options:

```css
.carousel {
  overflow-x: auto;
}
```

❌ Failing with these options, as a warning:

```css
.modal {
  overflow-y: auto;
}
```

## Examples

### ❌ Failing Examples

```css
.modal {
  overflow: auto;
}

.carousel {
  overflow-x: scroll;
}

/* Contains the wrong axis */
.menu {
  overflow-y: auto;
  overscroll-behavior-x: contain;
}
```

### ✅ Passing Examples

```css
.modal {
  overflow: auto;
  overscroll-behavior: contain;
}

.carousel {
  overflow-x: scroll;
  overscroll-behavior-x: contain;
}

/* The default is fine too, when we choose it */
.sidebar {
  overflow-y: auto;
  overscroll-behavior: auto;
}

/* Nothing to scroll, nothing to chain */
.clip {
  overflow: hidden;
}
```

## Good to Know

- **`contain` or `none`?** Both stop the page behind from scrolling. `none` also turns off the bounce at the end on devices that have one.
- **Logical properties are read left to right, top to bottom.** `overflow-inline` is `x`, and `overflow-block` is `y`.
- **The `overscroll-behavior` has to apply wherever the overflow does.** One inside a media query only covers that media query.

## Browser Support

`overscroll-behavior` works in every major browser as of Safari 16, for boxes with something to scroll. For a box whose content fits, it has an effect only from Chrome and Edge 144 and Firefox 150, and not yet in Safari.

## References

- [MDN: `overscroll-behavior`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overscroll-behavior)
- [CSS Overscroll Behavior specification](https://drafts.csswg.org/css-overscroll/)
