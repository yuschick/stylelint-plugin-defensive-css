---
title: require-dynamic-viewport-height
description: Use viewport units that know about the mobile address bar.
instruction: "Use `100dvh` instead of `100vh` for heights and maximum heights. The `strict` preset asks the same for minimum heights. For older browsers, put `100vh` on the line before it."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-dynamic-viewport-height

Use viewport units that know about the mobile address bar.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** 🔧 [Yes](#autofix)

<!-- /generated -->

## Why It Matters

`100vh` sounds like the full height of the screen. On a phone, it isn't. Mobile browsers measure it as if the address bar were already tucked away, so when the page first loads, a `100vh` layout is taller than what you can see. That's how a checkout button ends up below the fold on a page that isn't supposed to have one.

Dynamic units follow along. `100dvh` is the height that's visible right now, address bar or not.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-dynamic-viewport-height": true
  }
}
```

Out of the box, the rule checks `height`, `block-size`, `max-height` and `max-block-size`.

### `properties`

Turns a property on or off, or gives it a severity of its own. `min-height` and `min-block-size` are the two that start turned off, since a minimum that's a bit too tall rarely hides anything.

```json
{
  "rules": {
    "defensive-css/require-dynamic-viewport-height": [
      true,
      {
        "properties": {
          "max-height": false,
          "min-height": [true, { "severity": "warning" }]
        }
      }
    ]
  }
}
```

❌ Failing with these options, as a warning:

```css
.page {
  min-height: 100vh;
}
```

✅ Passing with these options:

```css
.modal {
  max-height: 100vh;
}
```

## Examples

### ❌ Failing Examples

```css
.hero {
  height: 100vh;
}

.panel {
  block-size: 100vb;
}

.content {
  height: calc(100vh - 4rem);
}

/* The static unit comes last, so it always wins */
.late {
  height: 100dvh;
  height: 100vh;
}

/* Narrow screens are left with 100vh, and that's where we need it most */
.wide {
  height: 100vh;

  @media (min-width: 40rem) {
    height: 100dvh;
  }
}
```

### ✅ Passing Examples

```css
.hero {
  height: 100dvh;
}

/* Small and large viewport units are a choice too */
.panel {
  height: 100svh;
}

/* A fallback for older browsers */
.content {
  height: 100vh;
  height: 100dvh;
}

/* The same fallback, with @supports */
.banner {
  height: 100vh;
}

@supports (height: 100dvh) {
  .banner {
    height: 100dvh;
  }
}

/* Only a full viewport height is checked */
.half {
  height: 50vh;
}
```

## Autofix

Running Stylelint with `--fix` swaps each static unit for its dynamic one. If you need a fallback for older browsers, add it above the fixed line.

❌ Before

```css
.content {
  height: calc(100vh - 4rem);
}
```

✅ After

```css
.content {
  height: calc(100dvh - 4rem);
}
```

## Good to Know

- **Dynamic isn't always the answer.** A `dvh` layout changes size as the address bar comes and goes, and that can feel jumpy. When it does, `svh` is the calmer option, and this rule is just as happy with it.

## Browser Support

Dynamic, small and large viewport units have been supported in every major browser since December 2022.

## References

- [MDN: viewport units](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length)
- [CSS Values specification: the large, small and dynamic viewport sizes](https://drafts.csswg.org/css-values/#viewport-variants)
