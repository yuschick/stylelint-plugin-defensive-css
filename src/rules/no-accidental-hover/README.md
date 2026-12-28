---
title: no-accidental-hover
description: Keep hover styles on devices that can actually hover.
instruction: "Put `:hover` styles inside `@media (hover: hover)`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-accidental-hover

Keep hover styles on devices that can actually hover.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Hover effects tell us that something is interactive. That's great with a mouse or a trackpad. It's less great on a phone, where there's nothing to hover with. Tap a button on a touch screen and its `:hover` styles can stick around long after the finger is gone, leaving a button that looks pressed, selected or just plain broken.

The fix is to ask first. Wrapping hover styles in `@media (hover: hover)` keeps them for the people who can use them.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-accidental-hover": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

```css
.btn:hover {
  color: black;
}

/* A media query, but not one about hovering */
@media (min-width: 40rem) {
  .card:hover {
    color: black;
  }
}

/* The print query doesn't ask for hover */
@media (hover: hover), print {
  .link:hover {
    color: black;
  }
}

/* The guard covers the color, but not the background */
.tab:hover {
  background: white;

  @media (hover: hover) {
    color: black;
  }
}
```

### ✅ Passing Examples

```css
@media (hover: hover) {
  .btn:hover {
    color: black;
  }
}

/* The guard can live inside the rule */
.card:hover {
  @media (hover: hover) {
    color: black;
  }
}

/* Any input that can hover counts */
@media (any-hover: hover) {
  .link:hover {
    color: black;
  }
}

/* So does saying the same thing backwards */
@media not (hover: none) {
  .tab:hover {
    color: black;
  }
}

/* This styles the button when it isn't hovered */
.btn:not(:hover) {
  color: gray;
}
```

## Good to Know

- **Every query in a list has to hover.** One that doesn't, like `print` above, leaves the door open.
- **Nested selectors are reported by their flat form.** `.nav, .menu { & a:hover {} }` gives two problems, one for `.nav a:hover` and one for `.menu a:hover`, because that's the CSS the browser sees.
- **A condition the rule can't read gets the benefit of the doubt.** An SCSS `@include` may well be your hover guard, so what's inside it isn't reported.

## Browser Support

The `hover` and `any-hover` media features have been supported in every major browser since December 2018.

## References

- [MDN: `hover`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/hover)
- [MDN: `any-hover`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/any-hover)
- [Media Queries specification: hover capability](https://drafts.csswg.org/mediaqueries/#hover)
