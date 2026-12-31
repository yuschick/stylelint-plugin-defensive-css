---
title: require-system-font-fallback
description: End every font list with a font that's sure to be there.
instruction: "End every font list with a generic family, such as `sans-serif`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-system-font-fallback

End every font list with a font that's sure to be there.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Web fonts are a bit like guests. We've invited them, we expect them, and every now and then one doesn't show up. The network drops, a license runs out, or a file moves. Without a fallback, it's up to the browser to pick a stand-in, and its choice may look nothing like what we had in mind.

Ending the list with a font every system has means the text still looks the part, whatever happens on the way.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-system-font-fallback": true
  }
}
```

A fallback is either a generic family, such as `sans-serif` or `system-ui`, or a web-safe font: Arial, Brush Script MT, Courier New, Garamond, Georgia, Helvetica, Tahoma, Times New Roman, Trebuchet MS or Verdana.

### `ignore`

Font families that don't need a fallback. Each is an exact name, a `"/regex/"` string or a `RegExp`, and it's compared with the name without its quotes. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md) explains how they match.

```json
{
  "rules": {
    "defensive-css/require-system-font-fallback": [
      true,
      { "ignore": ["Icon Font", "/^Brand /"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.icon {
  font-family: "Icon Font";
}

.heading {
  font-family: "Brand Display";
}
```

## Examples

### ❌ Failing Examples

```css
.heading {
  font-family: "Fira Sans";
}

.body {
  font-family: "Fira Sans", "Open Sans";
}

/* In quotes, this is a font that happens to be called sans-serif */
.quoted {
  font-family: "Fira Sans", "sans-serif";
}

.shorthand {
  font: 1rem/1.5 "Fira Sans";
}
```

### ✅ Passing Examples

```css
.heading {
  font-family: "Fira Sans", sans-serif;
}

.body {
  font-family: "Fira Sans", Arial;
}

.shorthand {
  font:
    1rem/1.5 "Fira Sans",
    system-ui;
}

.inherited {
  font-family: inherit;
}

/* The fallback may be inside the custom property */
.token {
  font-family: var(--font-body);
}
```

## Good to Know

- **Want a generic family every time?** Stylelint already has a rule for that: [`font-family-no-missing-generic-family-keyword`](https://stylelint.io/user-guide/rules/font-family-no-missing-generic-family-keyword/).
- **`@font-face` is left alone.** That's where a font gets its name, not where it's used.

## Browser Support

Generic families like `serif`, `sans-serif` and `monospace` work everywhere. `system-ui` has been supported in every major browser since September 2021.

## References

- [MDN: `font-family`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-family)
- [CSS Fonts specification: generic font families](https://drafts.csswg.org/css-fonts/#generic-font-families)
