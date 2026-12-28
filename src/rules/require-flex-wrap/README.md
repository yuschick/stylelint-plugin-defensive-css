---
title: require-flex-wrap
description: Say what a flex container does when its items run out of room.
instruction: "Set `flex-wrap` on every flex container that is a row. Use `wrap`, or `nowrap` when the items have to stay on one line."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-flex-wrap

Say what a flex container does when its items run out of room.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Flexbox has been around for years, and its most common surprise hasn't changed. By default, flex items don't wrap. They squeeze, and when they can't squeeze any further, they push right out of their container.

It rarely shows up while we're building, because our test content always fits. Then a longer name, a translated label or a smaller screen comes along.

Content will forever and always change. This rule asks us to decide what happens when it does.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-flex-wrap": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

```css
.card {
  display: flex;
}

/* A direction, but nothing about wrapping */
.toolbar {
  display: flex;
  flex-flow: row;
}

/* Below 40rem, nothing wraps */
.gallery {
  display: flex;

  @media (min-width: 40rem) {
    flex-wrap: wrap;
  }
}

/* That's the wrapping of .item, not of .list */
.list {
  display: flex;

  .item {
    flex-wrap: wrap;
  }
}
```

### ✅ Passing Examples

```css
.card {
  display: flex;
  flex-wrap: wrap;
}

.toolbar {
  display: flex;
  flex-flow: row wrap;
}

/* Not wrapping is fine, as long as it's a decision */
.pagination {
  display: flex;
  flex-wrap: nowrap;
}

/* A column grows downward, so there's nothing to wrap */
.stack {
  display: flex;
  flex-direction: column;
}
```

## Good to Know

- **`nowrap` counts.** The goal isn't to wrap everything. It's to make sure somebody thought about it.
- **The wrapping has to apply wherever the flex container does.** One inside a media query only covers that media query.
- **A pseudo-element is on its own.** `&::before` doesn't inherit `flex-wrap` from its parent, so a flex container there needs one too.

## Browser Support

`flex-wrap` has been supported in every major browser since September 2015.

## References

- [MDN: `flex-wrap`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/flex-wrap)
- [CSS Flexbox specification: `flex-wrap`](https://drafts.csswg.org/css-flexbox/#flex-wrap-property)
