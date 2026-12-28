---
title: no-cyclic-custom-property
description: Keep custom properties from depending on themselves.
instruction: "Never use a custom property in its own value, not even with a fallback. Instead of `--size: var(--size, 1rem)`, give the result another name, as in `--button-size: var(--size, 1rem)`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-cyclic-custom-property

Keep custom properties from depending on themselves.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

We want a component with a default size that anyone can change from the outside. So we write `--size: var(--size, 1rem)`: use the size we were given, or 1rem if there isn't one. It reads perfectly.

It just doesn't work. `--size` on this element can't be made from `--size` on this element, so the browser throws the whole value away. The size from the outside is gone, and so is the `1rem` we added to be safe. Whatever uses `--size` quietly loses its value, and nothing in the console says why.

The same goes for a longer loop, where `--one` needs `--two` and `--two` needs `--one`. Each line looks fine on its own, which makes it a fun one to track down on a Friday afternoon.

The fix is usually a second name. One property for what comes in, and another for what we do with it.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-cyclic-custom-property": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

```css
/* The 1rem is lost too */
.button {
  --size: var(--size, 1rem);
}

/* This doesn't add to the parent's value */
.nested {
  --depth: calc(var(--depth) + 1);
}

/* Each needs the other */
.card {
  --gap: var(--space);
  --space: var(--gap, 1rem);
}

/* If --brand is missing, --color needs itself */
.link {
  --color: var(--brand, var(--color));
}
```

### ✅ Passing Examples

```css
/* One name for what comes in, another for what we use */
.button {
  --button-size: var(--size, 1rem);

  width: var(--button-size);
}

/* Or put the default where it's used */
.avatar {
  width: var(--size, 1rem);
}

/* The value from :root is finished by the time .card inherits it */
:root {
  --space: var(--gap, 1rem);
}

.card {
  --gap: var(--space);
}
```

## Good to Know

- **A loop is one report.** It's on the last declaration in the loop, and the message shows the path, such as `--space → --gap → --space`. Fix any one of them and the loop is gone.
- **Only properties on the same element can make a loop.** That includes a nested `&`, and a state such as `&:hover` that changes part of what its parent set. The rule doesn't compare separate rules, even when they style the same element.
- **Two properties can be each other's fallback.** `--left: var(--l, var(--right))` with `--right: var(--r, var(--left))` works as soon as `--l` or `--r` is set, so it isn't reported.
- **Tailwind's `@theme` is left alone.** `--font-sans: var(--font-sans)` means something else there.
- **Building on the parent's value is what `inherit()` is for.** `--depth: calc(inherit(--depth, 0) + 1)` isn't a loop, and the rule allows it. Of the major browsers, only Safari has it so far, since version 27.3.

## Browser Support

Custom properties have been supported in every major browser since April 2017.

## References

- [MDN: Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties)
- [MDN: `var()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/var)
- [CSS Values specification: how cycles are found](https://drafts.csswg.org/css-values-5/#cyclic-substitution-contexts)
- [CSS Values specification: `inherit()`](https://drafts.csswg.org/css-values-5/#inherit-notation)
