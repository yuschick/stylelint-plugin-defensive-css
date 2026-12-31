---
title: require-custom-property-fallback
description: Give every custom property a fallback for when it isn't defined.
instruction: "Give every `var()` a fallback, including one inside another fallback. Only a `var()` in the value of another custom property can go without."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-custom-property-fallback

Give every custom property a fallback for when it isn't defined.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Mistype a property name, and most linters will tell you. Mistype a custom property, and nobody says a thing. There's no real certainty that `--color-primary` exists at the time it's used, and when it doesn't, the whole declaration goes down with it. The text is suddenly the wrong color, or the spacing is just gone.

A fallback is our plan B. If the custom property isn't there, the browser has something to work with.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-custom-property-fallback": true
  }
}
```

### `ignore`

Custom properties that don't need a fallback. This is the one to reach for with design tokens you can trust to be there. Each is an exact `var()`, a `"/regex/"` string or a `RegExp`, and it's compared with the plain form, `var(--name)`. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md) explains how they match.

```json
{
  "rules": {
    "defensive-css/require-custom-property-fallback": [
      true,
      { "ignore": ["var(--brand)", "/^var\\(--ds-/"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.card {
  border-color: var(--brand);
  color: var(--ds-color-text);
}
```

## Examples

### ❌ Failing Examples

```css
.card {
  color: var(--color-primary);
}

/* The fallback needs a fallback */
.banner {
  color: var(--color-primary, var(--color-brand));
}
```

### ✅ Passing Examples

```css
.card {
  color: var(--color-primary, #000);
}

.banner {
  color: var(--color-primary, var(--color-brand, #000));
}

/* One token defined by another is checked where it's used */
:root {
  --button-background: var(--brand);
}

.button {
  background: var(--button-background, blue);
}
```

## Good to Know

- **If you use design tokens, you may want a different rule.** A fallback for every token means writing its value a second time, which is what the token was there to avoid. Stylelint's own [`no-unknown-custom-properties`](https://stylelint.io/user-guide/rules/no-unknown-custom-properties/) checks that each name exists instead, so it still catches the typos. Tell it where your tokens live with [`referenceFiles`](https://stylelint.io/user-guide/configure/#referencefiles), and turn this rule off with `null`.
- **Defining one custom property with another is fine.** If `--brand` is missing, `--button-background` becomes invalid too, and the fallback on `.button` steps in.
- **An SCSS variable is different.** Sass copies `$background: var(--brand)` to wherever `$background` is used, where this rule can't follow it. So that one is reported.

## Browser Support

Custom properties and their fallbacks have been supported in every major browser since April 2017.

## References

- [MDN: `var()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/var)
- [CSS Custom Properties specification: guaranteed-invalid value](https://drafts.csswg.org/css-variables/#guaranteed-invalid)
