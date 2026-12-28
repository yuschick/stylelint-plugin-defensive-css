---
title: no-fixed-root-font-size
description: Let the reader's text size reach the whole page.
instruction: "Set the font size of `:root` in `%`, never in `px`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-fixed-root-font-size

Let the reader's text size reach the whole page.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Somewhere in every browser's settings is a font size. Most people never touch it. The ones who do usually have a good reason: small text is hard to read, or tiring, or both.

Then they open a page that starts with `html { font-size: 16px }`, and nothing happens. The text is exactly as small as before. And because every `rem` counts from the root, all that careful work we did with relative units is now counting from a number that never moves.

It's an easy one to write. 16 pixels _is_ the default, so it looks like we're only saying it out loud. But `16px` means "always 16 pixels", while `100%` means "whatever you chose". For most people the two look identical. For someone who changed that setting, only one of them listens.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-fixed-root-font-size": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

```css
html {
  font-size: 16px;
}

/* Points, centimeters and the rest are just as fixed */
:root {
  font: 12pt / 1.5 sans-serif;
}

/* Fluid, but it follows the screen and not the reader */
html.fluid {
  font-size: clamp(14px, 1vw, 18px);
}

@media (min-width: 60em) {
  html {
    font-size: 18px;
  }
}
```

### ✅ Passing Examples

```css
html {
  font-size: 100%;
}

/* A little larger than the default, whatever the default is */
:root {
  font-size: 112.5%;
}

/* Part of it follows the reader, and that's enough for this rule */
html.fluid {
  font-size: calc(100% + 0.25vw);
}

/* Paper doesn't have a font size setting */
@media print {
  html {
    font-size: 12pt;
  }
}
```

## Good to Know

- **`100%` is usually the same size.** Browsers start at 16 pixels unless someone changes it, so for a different size, divide by 16: `18px` becomes `112.5%`. You can also leave the declaration out and get the default for free.
- **`62.5%` passes, but I'd still skip it.** It makes `1rem` 10 pixels by default, which is handy for the math, and it does grow with the reader's setting. It also shrinks all the text that doesn't set a size of its own, and any component that expects a normal `rem` with it.
- **Zoom isn't the same thing.** Browser zoom enlarges pixels too, so a fixed size can look fine when you test it that way. Change the font size in the browser's settings instead.
- **Only the root is checked.** `body { font-size: 16px }` ignores the reader's setting too, but it doesn't change what a `rem` is. [`no-fixed-sizes`](../no-fixed-sizes/README.md) covers pixels everywhere else. With both rules on, a pixel size on the root gives two reports.
- **A viewport unit on its own isn't reported here.** `font-size: 1vw` isn't a fixed size. It does ignore the reader's setting and their zoom though, so [`no-unsafe-fluid-font-size`](../no-unsafe-fluid-font-size/README.md) reports it instead.

## Browser Support

Percentages for `font-size` work everywhere.

## References

- [MDN: `font-size`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-size)
- [CSS Values specification: the `rem` unit](https://drafts.csswg.org/css-values/#rem)
- [WCAG 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)
- [WCAG Technique C12: Using percent for font sizes](https://www.w3.org/WAI/WCAG22/Techniques/css/C12)
