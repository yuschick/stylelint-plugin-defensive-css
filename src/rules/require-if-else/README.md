---
title: require-if-else
description: Give if() an answer for when nothing matches.
instruction: "End every `if()` with an `else`, even when the other conditions seem to cover every case."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-if-else

Give if() an answer for when nothing matches.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

A featured card gets a gold border color. With `if()` that fits on one line, and the featured card looks great. Then we look at all the other cards, and their border isn't the gray we set just above. It's whatever the text color happens to be.

It's an easy one to miss, because `@media` and `@supports` have taught us that a condition that doesn't match does nothing. The styles from before are still there. `if()` doesn't work like that. By the time the browser finds out that nothing matched, it has already picked this declaration and forgotten the earlier one. So there's no gold, and no gray either.

An `else` is the answer for everyone else. It goes right there in the same value, and the other cards get their gray back.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-if-else": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

<!-- prettier-ignore -->
```css
/* The gray is gone when the card isn't featured */
.card {
  border-color: gray;
  border-color: if(style(--featured: true): gold);
}

.sidebar {
  width: calc(10rem + if(media(width >= 60em): 5rem));
}

/* The inner if() needs its own else */
.badge {
  color: if(
    style(--status: error): if(style(--theme: dark): pink);
    else: black;
  );
}

/* The problem moves to everything that uses --accent */
.theme {
  --accent: if(style(--brand: ocean): teal);
}
```

### ✅ Passing Examples

<!-- prettier-ignore -->
```css
.card {
  border-color: gray;
  border-color: if(style(--featured: true): gold; else: gray);
}

.sidebar {
  width: calc(10rem + if(media(width >= 60em): 5rem; else: 0rem));
}

.badge {
  color: if(
    style(--status: error): if(style(--theme: dark): pink; else: crimson);
    else: black;
  );
}

.theme {
  --accent: if(style(--brand: ocean): teal; else: navy);
}

/* Nothing extra is fine too, when we choose it */
.button {
  padding: 1rem if(style(--wide: true): 2rem; else:);
}
```

## Good to Know

- **Keep the earlier declaration for browsers without `if()`.** They skip the line they don't understand and use the one before it. It just can't stand in for an `else` in the browsers that do understand it.
- **An empty `else:` is for part of a value.** In `padding: 1rem if(…; else:)`, it leaves the `1rem` on its own. When the `if()` is the whole value, there's nothing left, and the declaration is lost all the same. The rule allows it either way, because someone wrote it on purpose.
- **A fallback in `var()` isn't enough.** When nothing matches in `--accent`, `var(--accent, navy)` gives navy in Chrome, but Safari sees an empty value and uses that. If you want the fallback, write `else: initial`, which works in both.
- **Covering every case still needs an `else`.** The rule doesn't work out whether `width < 40em` and `width >= 40em` leave anything out. Turn the last condition into the `else`, and there's less to read as well.
- **Sass and Less have an `if()` too.** `if($wide, 2rem, 1rem)` and `if(sass($wide): 2rem)` are resolved before a browser ever sees them, so they're left alone.

## Browser Support

`if()` is supported in Chrome and Edge since version 137, and in Safari since version 27.3. Firefox doesn't support it yet.

## References

- [MDN: `if()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/if)
- [CSS Values and Units specification: the `if()` notation](https://drafts.csswg.org/css-values-5/#if-notation)
