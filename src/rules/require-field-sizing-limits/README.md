---
title: require-field-sizing-limits
description: Let form fields grow, but only so far.
instruction: "Wherever you use `field-sizing: content`, set both `min-width` and `max-width`, or a `width` such as `100%`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-field-sizing-limits

Let form fields grow, but only so far.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Someone opens a form and the first field is missing. There's a thin little line where it should be, about as wide as the cursor. It's a text field with nothing in it yet, and we told it to be as wide as what's in it. It's only doing what we asked.

Then someone else pastes a long link into the same field, and it runs straight off the side of their phone. Same line of CSS, opposite problem.

`field-sizing: content` is a lovely feature. Fields that grow as we type used to take JavaScript, and now they take one declaration. It just doesn't know when to stop, in either direction. A minimum keeps an empty field easy to see and tap, and a maximum keeps a long value on the page. Everything in between is up to the content.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-field-sizing-limits": true
  }
}
```

### `ignore`

Selectors that don't need limits of their own, such as a utility class that's always used beside one that sets the width. Each is an exact selector, a `"/regex/"` string or a `RegExp`, and it's compared with the **flat selector**, the one you'd see in the browser's developer tools. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md#recipes-for-selectors) has recipes to copy.

```json
{
  "rules": {
    "defensive-css/require-field-sizing-limits": [
      true,
      { "ignore": [".field-sizing-content"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.field-sizing-content {
  field-sizing: content;
}
```

❌ Failing with this option:

```css
.comment {
  field-sizing: content;
}
```

## Examples

### ❌ Failing Examples

```css
textarea {
  field-sizing: content;
}

/* A long value still runs off the page */
.search {
  field-sizing: content;
  min-width: 10ch;
}

/* An empty field is still tiny */
.tag {
  field-sizing: content;
  max-width: 100%;
}

/* The height has limits, but the width doesn't */
.comment {
  field-sizing: content;
  min-height: 3lh;
  max-height: 10lh;
}
```

### ✅ Passing Examples

```css
/* As wide as its container, and as tall as its text */
textarea {
  field-sizing: content;
  width: 100%;
}

.search {
  field-sizing: content;
  min-width: 10ch;
  max-width: 100%;
}

/* No limits is fine too, when we choose it */
.code {
  field-sizing: content;
  min-width: 0;
  max-width: none;
}

/* The width comes from the parent rule */
.comment {
  width: 100%;

  &.comment--auto {
    field-sizing: content;
  }
}
```

## Good to Know

- **A `width` counts as both limits.** For a `textarea` it's usually all you need, since the height still grows with the text.
- **Tall fields are up to you.** The rule only asks about width, because growing taller is often the whole point. A long message can still push the rest of the page a long way down, so I'd add something like `max-height: 10lh` too.
- **The values are your call.** The rule checks that both limits are there, not what they are. `min-width: 0` and `max-width: none` pass, but the field will still collapse and overflow, so save them for when that's what you want.
- **`width: auto` and `width: fit-content` don't count.** They leave the field as wide as its content, which is where we started.
- **Flex items need limits too.** `flex: 1` alone doesn't stop a long value from stretching the field, so a chat box in a row still needs both, such as `min-width: 0` and `max-width: 100%`.
- **`size`, `cols` and `rows` won't save it.** Browsers ignore all three with `field-sizing: content`.
- **A `select` is fine on its own.** It's normally as wide as its longest option, even when a short one is chosen, so sizing it by its content only makes it smaller. The rule needs to see `select` in the selector to know, so a class such as `.sort-by` is still reported.
- **Limits in another rule aren't seen.** The rule can't know that `.auto` is always used with `.field`. Nest it as `.field { &.auto {} }`, or use `ignore`.

## Browser Support

`field-sizing` has been supported in every major browser since June 2026, starting with Chrome and Edge 123, Safari 26.2 and Firefox 152. Browsers without it keep the field at its usual fixed size.

## References

- [MDN: `field-sizing`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/field-sizing)
- [Chrome for Developers: CSS `field-sizing`](https://developer.chrome.com/docs/css-ui/css-field-sizing)
- [CSS Basic User Interface specification](https://drafts.csswg.org/css-ui/)
