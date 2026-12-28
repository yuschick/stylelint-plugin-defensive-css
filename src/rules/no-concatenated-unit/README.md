---
title: no-concatenated-unit
description: Give a custom property its unit without breaking it.
instruction: "Multiply a custom property by one of its unit, as in `calc(var(--size) * 1px)`. Never write the unit after it, as in `var(--size)px`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-concatenated-unit

Give a custom property its unit without breaking it.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

`--size` is `10`, and we need 10 pixels. So we write `var(--size)px`, because that's how you'd do it in Sass, or in a JavaScript template string, or in pretty much any language that builds text.

CSS doesn't build text. It sees two separate things, the number `10` and the word `px`, and puts them side by side without ever joining them. `10 px` isn't a length, so the browser throws the declaration away. The width is gone, the padding is gone, and a perfectly good value from earlier in the rule doesn't step in to help.

Most tools stay quiet about it too, because they can't know what `var()` will turn out to be. This rule doesn't need to know. A unit after it never works.

What does work is math: ten times one pixel is ten pixels.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-concatenated-unit": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

<!-- prettier-ignore -->
```css
.box {
  width: var(--size)px;
}

.bar {
  width: var(--progress, 50)%;
}

.arrow {
  transform: rotate(var(--angle)deg);
}

/* The unit has to go inside the calculation */
.wide {
  width: calc(var(--size) * 2)px;
}

/* Nothing breaks here, but everything that uses --gutter does */
.grid {
  --gutter: var(--space)rem;
}
```

### ✅ Passing Examples

```css
.box {
  width: calc(var(--size) * 1px);
}

.bar {
  width: calc(var(--progress, 50) * 1%);
}

.arrow {
  transform: rotate(calc(var(--angle) * 1deg));
}

.wide {
  width: calc(var(--size) * 2px);
}

/* Or keep the unit in the property from the start */
.card {
  --padding: 1rem;

  padding: var(--padding, 1rem);
}
```

## Good to Know

- **I'd put the unit in the property when you can.** `--size: 10px` is easier to read and works anywhere a length does. Multiplying is for the numbers you don't control, or the ones you need both with and without a unit.
- **Multiplying needs a plain number.** If `--size` already holds `10px`, then `calc(var(--size) * 1px)` fails too. Use `var(--size)` as it is. That's one reason there's no autofix: the rule can't see what's in the property.
- **A space doesn't change anything.** Prettier turns `var(--size)px` into `var(--size) px`, so that's how you may find it. It's the same mistake, and gets the same report.
- **Four units are let through.** `in`, `x`, `cap` and `ex` are keywords as well, and `linear-gradient(var(--angle) in oklab, …)` is valid CSS.
- **Sass interpolation is fine.** `#{$size}px` is joined before a browser ever sees it.
- **`calc(1 + 2)px` isn't reported.** It's just as broken, but Stylelint's own [`declaration-property-value-no-unknown`](https://stylelint.io/user-guide/rules/declaration-property-value-no-unknown/) already catches it.

## Browser Support

`calc()` has been supported in every major browser since July 2015, and custom properties since April 2017.

## References

- [MDN: Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties)
- [MDN: `calc()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/calc)
- [CSS Variables specification: using cascading variables](https://drafts.csswg.org/css-variables/#using-variables)
