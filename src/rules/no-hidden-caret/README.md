---
title: no-hidden-caret
description: Show people where they are typing.
instruction: "Never make `caret-color` transparent on something people can type in."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-hidden-caret

Show people where they are typing.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Someone tabs into a search field and starts to type. A small, blinking line shows them where the letters will go. That's the caret, and it's so ordinary that we only notice it once it's gone.

Without it, there's no telling whether the field is ready, or where in the middle of a long email address the next letter will land. And if the focus ring was removed too, the caret was the last sign that the field had focus at all.

Hiding it usually starts with a good reason. We're building a select that looks like an input, or a code field with a box for each digit, and that blinking line spoils the effect. So `caret-color: transparent` it is. That's great until it isn't: the field still takes text, but now only the browser knows where.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-hidden-caret": true
  }
}
```

### `ignore`

Selectors where hiding the caret is a deliberate choice, such as a code field that draws its own. Each is an exact selector, a `"/regex/"` string or a `RegExp`, and it's compared with the **flat selector**, the one you'd see in the browser's developer tools. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md#recipes-for-selectors) has recipes to copy.

```json
{
  "rules": {
    "defensive-css/no-hidden-caret": [true, { "ignore": ["/\\.otp-input$/"] }]
  }
}
```

✅ Passing with this option:

```css
.otp-input {
  caret-color: transparent;
}

/* Compared as `.login .otp-input` */
.login {
  .otp-input {
    caret-color: transparent;
  }
}
```

❌ Failing with this option:

```css
.otp-input-label {
  caret-color: transparent;
}
```

## Examples

### ❌ Failing Examples

```css
.search {
  caret-color: transparent;
}

/* Just as invisible, however it's written */
.comment {
  caret-color: rgb(0 0 0 / 0%);
}

/* Someone can still type in the first one */
.email,
.email:disabled {
  caret-color: transparent;
}
```

### ✅ Passing Examples

```css
.search {
  caret-color: auto;
}

/* Add some color. It only has to be visible. */
.comment {
  caret-color: rebeccapurple;
}

/* Nobody types in these */
.email:disabled,
.email[readonly] {
  caret-color: transparent;
}
```

## Good to Know

- **Drawing your own caret? Test it.** It has to follow the text, the arrow keys and a click in the middle of a word. If yours does, that's what `ignore` is for.
- **Fields inherit the caret's color.** `caret-color: transparent` on a form hides the caret in every field inside it, so the rule checks every selector and not only the ones that look like a field.
- **`:not(:enabled)` and `:not(:read-write)` count too.** They're the long way to write `:disabled` and `:read-only`.
- **`aria-disabled` and `aria-readonly` are taken at their word.** Fields with either one may hide the caret, unless the value is `"false"`. Neither stops anyone from typing on its own though, so make sure something else does.
- **Blinking is fine here.** A caret that's transparent for part of an animation isn't reported. [`require-prefers-reduced-motion`](../require-prefers-reduced-motion/README.md) looks after the animation itself.
- **A visible caret can still be hard to see.** The rule can't measure contrast, so check a custom color against the field's background.

## Browser Support

`caret-color` has been supported in every major browser since January 2020. The `caret` shorthand is checked too, for the day browsers support it.

## References

- [MDN: `caret-color`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/caret-color)
- [CSS Basic User Interface specification: `caret-color`](https://drafts.csswg.org/css-ui/#caret-color)
- [WCAG 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
- [Sara Soueidan: The CSS caret-\* properties and custom caret accessibility](https://www.sarasoueidan.com/blog/caret-styling-accessibility/)
