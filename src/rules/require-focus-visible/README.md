---
title: require-focus-visible
description: Show focus styles to the people who need them.
instruction: "Use `:focus-visible` instead of `:focus`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-focus-visible

Show focus styles to the people who need them.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

`:focus` matches whenever an element has focus, including after a mouse click. So we add a focus style, someone asks why the button has a ring around it when they click it, and before long there's an `outline: none` in the codebase. The ring is gone. So is the only thing telling a keyboard user where they are.

`:focus-visible` lets the browser decide. It matches when a focus indicator is helpful, such as when tabbing through a page, and usually stays out of the way after a click. Everyone gets what they need, and nobody has to remove anything.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-focus-visible": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

```css
.btn:focus {
  outline: 2px solid blue;
}

.link:focus {
  outline: none;
}

/* The second selector doesn't help the first */
.tab:focus,
.menu:focus-visible {
  outline: 2px solid blue;
}
```

### ✅ Passing Examples

```css
.btn:focus-visible {
  outline: 2px solid blue;
}

.form:focus-within {
  border: 1px solid blue;
}

/* This styles the input when it isn't focused */
.input:not(:focus) {
  border: 1px solid gray;
}

/* Removes focus styles only where the browser wouldn't show them */
.link:focus:not(:focus-visible) {
  outline: none;
}
```

## Good to Know

- **Text inputs always match `:focus-visible`,** even when clicked, because knowing where you're about to type is useful for everyone.
- **Nested selectors are reported by their flat form.** `.nav, .menu { & a:focus {} }` gives two problems, one for `.nav a:focus` and one for `.menu a:focus`.
- **Pair it with [`require-forced-colors-focus`](../require-forced-colors-focus/README.md),** which makes sure those focus styles survive high contrast settings.

## Browser Support

`:focus-visible` has been supported in every major browser since March 2022.

## References

- [MDN: `:focus-visible`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible)
- [Selectors specification: `:focus-visible`](https://drafts.csswg.org/selectors/#the-focus-visible-pseudo)
- [WCAG 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
