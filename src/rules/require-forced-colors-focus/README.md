---
title: require-forced-colors-focus
description: Keep focus visible in Forced Colors Mode.
instruction: "Never pair `outline: none` with a `box-shadow` as the focus style. Use `outline: 2px solid transparent` with it, which Forced Colors Mode makes visible."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-forced-colors-focus

Keep focus visible in Forced Colors Mode.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Forced Colors Mode, which you may know from Windows High Contrast, swaps the colors of a page for a small palette the user picked. To keep things readable, the browser also removes a few properties entirely. One of them is `box-shadow`.

That's a problem for a very common pattern. The design has a soft glow around the focused button, so we remove the outline and recreate the glow with a `box-shadow`. It looks just like the design. In Forced Colors Mode, there's no outline, no shadow and no way to tell what has focus.

Thankfully, there's a tidy fix. `outline: 2px solid transparent` is invisible until Forced Colors Mode gives it a color, and then it's exactly what we need.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-forced-colors-focus": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

```css
.btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px blue;
}

/* No width is still no outline */
.link:focus-visible {
  outline: 0 solid red;
  box-shadow: 0 0 0 2px blue;
}

/* The parent removes the outline for its focus styles too */
.tab {
  outline: none;

  &:focus-visible {
    box-shadow: 0 0 0 2px blue;
  }
}

/* Forced Colors Mode replaces this color, so nothing changes on focus */
.input:focus-visible {
  outline: none;
  border-color: blue;
  box-shadow: 0 0 0 2px blue;
}
```

### ✅ Passing Examples

```css
/* Invisible, until it's needed */
.btn:focus-visible {
  outline: 2px solid transparent;
  box-shadow: 0 0 0 2px blue;
}

/* The browser's own outline is still here */
.link:focus-visible {
  box-shadow: 0 0 0 2px blue;
}

/* A border survives Forced Colors Mode */
.input:focus-visible {
  outline: none;
  border: 2px solid blue;
  box-shadow: 0 0 0 2px blue;
}

/* The outline comes back when it matters */
.tab:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px blue;

  @media (forced-colors: active) {
    outline: 2px solid;
  }
}
```

## Good to Know

- **A `transparent` border counts,** for the same reason a `transparent` outline does.
- **A system color counts too.** `border-color: Highlight` is one of the colors Forced Colors Mode keeps.
- **An outline or a border the rule can't read is never reported,** such as `outline: var(--outline)`.

## Browser Support

The `forced-colors` media feature has been supported in every major browser since September 2022. On Apple's platforms, `forced-colors: active` never matches, because they don't have a forced colors mode.

## References

- [MDN: `forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors)
- [CSS Color Adjustment specification: properties affected by Forced Colors Mode](https://drafts.csswg.org/css-color-adjust/#forced-colors-properties)
- [WCAG 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
