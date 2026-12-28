---
title: require-position-try
description: Give tooltips and menus somewhere else to go.
instruction: "When you place an element beside its anchor, with `position-area` or `anchor()`, set `position-try-fallbacks`, such as `flip-block`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-position-try

Give tooltips and menus somewhere else to go.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Picture a tooltip above a button. It looks great in the middle of the page. Then someone scrolls until the button is at the top of the screen, and the tooltip has nowhere to go. It either lands on the button it's describing or slips off the screen, along with whatever it had to say.

Anchor positioning makes it easy to put one thing beside another. What it doesn't do is guess where that thing should go when there's no room. That part is up to us, and it's easy to miss, because our own screen usually has plenty of space.

`position-try-fallbacks` gives the browser a plan B. With `flip-block`, the tooltip moves below the button when it doesn't fit above. One line, and it stays readable.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-position-try": true
  }
}
```

### `ignore`

Selectors that don't need a fallback of their own, such as a modifier class whose fallback is in another rule. Each is an exact selector, a `"/regex/"` string or a `RegExp`, and it's compared with the **flat selector**, the one you'd see in the browser's developer tools. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md#recipes-for-selectors) has recipes to copy.

```json
{
  "rules": {
    "defensive-css/require-position-try": [
      true,
      { "ignore": ["/\\.tooltip--[\\w-]+$/"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.tooltip {
  position-try-fallbacks: flip-block, flip-inline;
}

.tooltip--top {
  position-area: top;
}
```

❌ Failing with this option:

```css
.menu {
  position-area: bottom;
}
```

## Examples

### ❌ Failing Examples

```css
.tooltip {
  position: fixed;
  position-anchor: --button;
  position-area: top;
}

/* The same problem with anchor() */
.menu {
  position: fixed;
  top: calc(anchor(bottom) + 0.5rem);
  left: anchor(left);
}

/* An order needs something to put in order */
.hint {
  position-area: right;
  position-try-order: most-width;
}
```

### ✅ Passing Examples

```css
.tooltip {
  position: fixed;
  position-anchor: --button;
  position-area: top;
  position-try-fallbacks: flip-block;
}

.menu {
  position: fixed;
  top: calc(anchor(bottom) + 0.5rem);
  left: anchor(left);
  position-try-fallbacks: flip-block, flip-inline;
}

/* Staying put is fine too, when we choose it */
.hint {
  position-area: right;
  position-try-fallbacks: none;
}

/* On top of its anchor, so it goes wherever the anchor goes */
.tab-highlight {
  position: absolute;
  inset: anchor(inside);
}
```

## Good to Know

- **Only elements beside their anchor are reported.** A highlight that slides from tab to tab sits on its anchor, so it passes. An underline placed just below the tab, with `top: anchor(bottom)`, looks the same as a menu to the rule. Use `bottom: anchor(bottom)` to keep it inside the tab, or add it to `ignore`.
- **A fallback in another rule isn't seen.** The rule can't know that `.tooltip--top` is always used with `.tooltip`. Nest it as `.tooltip { &.tooltip--top {} }`, or use `ignore`. I'd avoid `none` there, since it can override the fallback you already have.
- **`position-visibility: no-overflow` doesn't count.** It hides the element when there's no room. The layout is safe, but whoever needed that tooltip is still without it.
- **Scrolling only counts for `position: fixed` and popovers.** With `position: absolute`, the browser checks whether the element fits in its containing block, not on the screen. A tooltip in a scrolling page can still slip off the top, fallback and all. If it has to stay in view, make it `fixed` or a `popover`.
- **A fallback isn't a promise.** If none of them fit, the element can still end up cut off. On a small screen, a long menu may need a `max-height` and a scrollbar as well.
- **Logical insets are read left to right, top to bottom.** `inset-block-start` is `top`, and `inset-inline-start` is `left`.

## Browser Support

`position-try-fallbacks` has been supported in every major browser since January 2026, starting with Chrome and Edge 128, Safari 26 and Firefox 147. Browsers without it don't move the element.

## References

- [MDN: `position-try-fallbacks`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position-try-fallbacks)
- [MDN: Fallback options and conditional hiding for overflow](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning/Try_options_hiding)
- [CSS Anchor Positioning specification](https://drafts.csswg.org/css-anchor-position/)
