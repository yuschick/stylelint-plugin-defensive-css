---
title: require-forced-colors-mask
description: Keep icons made with a mask visible in Forced Colors Mode.
instruction: "When a background color shows through an image mask, such as in an icon, set it to a system color in `@media (forced-colors: active)`: `ButtonText` in a button, `LinkText` in a link, or else `CanvasText`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-forced-colors-mask

Keep icons made with a mask visible in Forced Colors Mode.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Picture a toolbar full of icons: search, share, settings. Now someone opens it in Forced Colors Mode, which you may know from Windows High Contrast, and the toolbar is empty. The buttons still work. There's just nothing on them.

Making an icon with a mask is a great trick. The SVG is the stencil and the background color is the paint, so one file can be any color we like. But Forced Colors Mode swaps the colors of a page for a small palette the user picked, and it replaces our paint with the color of the page behind it. The stencil is still there. It's a white icon on a white page.

It catches `currentColor` too, which feels like it should be safe. Firefox keeps it. Chrome and Edge don't.

What we need is a color from the user's own palette. Those are called system colors, and Forced Colors Mode leaves them alone. One `background-color: CanvasText` in the right place, and the icons are back.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-forced-colors-mask": true
  }
}
```

### `ignore`

Selectors for shapes that are fine to lose, such as a wavy divider, or whose fix is in another file. Each is an exact selector, a `"/regex/"` string or a `RegExp`, and it's compared with the **flat selector**, the one you'd see in the browser's developer tools. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md#recipes-for-selectors) has recipes to copy.

```json
{
  "rules": {
    "defensive-css/require-forced-colors-mask": [
      true,
      { "ignore": [".wavy-divider"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.wavy-divider {
  mask: url("wave.svg");
  background-color: rebeccapurple;
}
```

❌ Failing with this option:

```css
.search-icon {
  mask: url("search.svg");
  background-color: rebeccapurple;
}
```

## Examples

### ❌ Failing Examples

```css
.search-icon {
  mask: url("search.svg") center / contain no-repeat;
  background-color: currentColor;
}

/* A gradient is removed entirely */
.logo {
  mask: url("logo.svg");
  background: linear-gradient(rebeccapurple, hotpink);
}

/* The system color only helps on a wide screen */
.menu-icon {
  mask: url("menu.svg");
  background-color: rebeccapurple;

  @media (width > 40em) {
    background-color: CanvasText;
  }
}
```

### ✅ Passing Examples

```css
/* Any color we like, and one of theirs when it matters */
.search-icon {
  mask: url("search.svg") center / contain no-repeat;
  background-color: currentColor;

  @media (forced-colors: active) {
    background-color: CanvasText;
  }
}

/* A system color all the time works too */
.close-icon {
  mask: url("close.svg");
  background-color: ButtonText;
}

/* These colors mean something, so we keep them */
.brand-logo {
  mask: url("logo.svg");
  background: linear-gradient(rebeccapurple, hotpink);
  forced-color-adjust: none;
}

/* A fade has no shape to lose */
.teaser {
  mask: linear-gradient(black, transparent);
  background-color: white;
}
```

## Good to Know

- **Match the color to the element.** `ButtonText` for an icon in a button, `LinkText` in a link and `CanvasText` for most of the rest.
- **I'd be careful with `forced-color-adjust: none`.** It keeps our color, and we don't know what color the user's background is. A dark icon on a black page is just as gone. It's a good fit when the color itself is the point, such as a logo.
- **`forced-color-adjust: preserve-parent-color` only counts with `currentColor`.** Firefox still replaces any other color.
- **The fix can be somewhere else in the file.** A separate `@media (forced-colors: active)` block works, as long as it uses the same selector. For `forced-color-adjust: none`, the rule also looks at the element a `::before` belongs to, and at every parent it's nested in.
- **A `var()` is never reported,** in the mask or the background, even with a fallback. The rule can't know what it holds, so check those icons yourself.

## Browser Support

The `forced-colors` media feature has been supported in every major browser since September 2022, and masks without a prefix since December 2023. The rule checks `-webkit-mask` too. On Apple's platforms, `forced-colors: active` never matches, because they don't have a forced colors mode.

## References

- [MDN: `mask`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mask)
- [MDN: system colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/system-color)
- [MDN: `forced-color-adjust`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/forced-color-adjust)
- [CSS Color Adjustment specification: properties affected by Forced Colors Mode](https://drafts.csswg.org/css-color-adjust/#forced-colors-properties)
- [WCAG 1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
