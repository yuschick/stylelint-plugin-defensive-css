---
title: require-scrollbar-gutter
description: Save a spot for the scrollbar before it shows up.
instruction: "Wherever a box can scroll vertically, set `scrollbar-gutter`, such as `stable`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-scrollbar-gutter

Save a spot for the scrollbar before it shows up.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

A list fits its container, so there's no scrollbar. One more item loads, the scrollbar appears, and everything jumps to the side to make room for it. Remove the item, and it all jumps back.

`scrollbar-gutter: stable` holds that space from the start. The scrollbar comes and goes, and nothing else moves.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-scrollbar-gutter": true
  }
}
```

### `y`

Whether to check vertical overflow. It's on by default. Set it to `false` to turn it off, or give it a severity of its own.

```json
{
  "rules": {
    "defensive-css/require-scrollbar-gutter": [
      true,
      { "y": [true, { "severity": "warning" }] }
    ]
  }
}
```

❌ Failing with this option, as a warning:

```css
.list {
  overflow-y: auto;
}
```

## Examples

### ❌ Failing Examples

```css
.list {
  overflow-y: auto;
}

.panel {
  overflow: hidden scroll;
}

.log {
  overflow-block: auto;
}
```

### ✅ Passing Examples

```css
.list {
  overflow-y: auto;
  scrollbar-gutter: stable;
}

/* The same space on both sides keeps content centered */
.panel {
  overflow: hidden scroll;
  scrollbar-gutter: stable both-edges;
}

/* The default is fine too, when we choose it */
.log {
  overflow-block: auto;
  scrollbar-gutter: auto;
}

/* scrollbar-gutter does nothing for a horizontal scrollbar */
.carousel {
  overflow-x: auto;
}
```

## Good to Know

- **You may not see a difference on your own machine.** Overlay scrollbars, which are the default on phones and on a Mac with a trackpad, float above the content and take up no space. Plenty of your users have the other kind.
- **There's no `x` option,** because `scrollbar-gutter` only makes room for a vertical scrollbar.
- **The `scrollbar-gutter` has to apply wherever the overflow does.** One inside a media query only covers that media query.

## Browser Support

`scrollbar-gutter` has been supported in every major browser since December 2024. Older browsers ignore it, so it's safe to add today.

## References

- [MDN: `scrollbar-gutter`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-gutter)
- [CSS Overflow specification: `scrollbar-gutter`](https://drafts.csswg.org/css-overflow/#scrollbar-gutter-property)
