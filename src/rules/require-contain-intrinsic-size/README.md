---
title: require-contain-intrinsic-size
description: Save room for content the browser hasn't drawn yet.
instruction: "Wherever you use `content-visibility: auto`, reserve a height with `contain-intrinsic-size`, such as `auto 40rem`."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-contain-intrinsic-size

Save room for content the browser hasn't drawn yet.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

You're reading a long article and glance at the scrollbar. Nearly done. Then you scroll a little further and the scrollbar shrinks and jumps back up, because there was a lot more page than it let on. It wasn't lying on purpose. It just hadn't been told.

`content-visibility: auto` lets the browser skip the parts of a page that are off the screen, which can make a long page load a lot faster. But a part that's been skipped has no height. As far as the page knows, it's empty, right up until someone scrolls to it.

`contain-intrinsic-size` tells the browser how much room to save in the meantime. It doesn't have to be exact. A decent guess keeps the scrollbar honest, and we still get the faster page.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-contain-intrinsic-size": true
  }
}
```

### `ignore`

Selectors that don't need a size of their own, such as a utility class whose size is set by another class. Each is an exact selector, a `"/regex/"` string or a `RegExp`, and it's compared with the **flat selector**, the one you'd see in the browser's developer tools. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md#recipes-for-selectors) has recipes to copy.

```json
{
  "rules": {
    "defensive-css/require-contain-intrinsic-size": [
      true,
      { "ignore": [".content-auto"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.content-auto {
  content-visibility: auto;
}
```

❌ Failing with this option:

```css
.comments {
  content-visibility: auto;
}
```

## Examples

### ❌ Failing Examples

```css
.section {
  content-visibility: auto;
}

/* An automatic height is zero while the content is skipped */
.comments {
  content-visibility: auto;
  height: auto;
}

/* The width is saved, but the page still grows */
.product {
  content-visibility: auto;
  contain-intrinsic-width: 20rem;
}
```

### ✅ Passing Examples

```css
.section {
  content-visibility: auto;
  contain-intrinsic-size: auto 40rem;
}

/* A height works too */
.row {
  content-visibility: auto;
  height: 3rem;
}

.product {
  content-visibility: auto;
  min-height: 20rem;
}

/* So does a ratio, since it turns the width into a height */
.video {
  content-visibility: auto;
  aspect-ratio: 16 / 9;
}

/* Saving nothing is fine too, when we choose it */
.footnotes {
  content-visibility: auto;
  contain-intrinsic-size: none;
}
```

## Good to Know

- **I'd reach for `auto` with a size.** With `contain-intrinsic-size: auto 40rem`, the browser starts with our guess, then remembers the real size once it has drawn the content.
- **A guess is enough.** Look at a few typical sections and pick something in the middle. The page still adjusts a little as people scroll, but in small steps instead of one big one.
- **The value is your call.** The rule checks that something is there, not what it is. `contain-intrinsic-size: none` passes, but the page will still jump.
- **`height: 100%` passes, but it may not help.** It only works when the parent has a height of its own, and the rule can't see the parent.
- **`aspect-ratio` needs a width to work with.** A block has one, so its height is saved. A flex item without a width doesn't, and it still collapses.
- **Images collapse too.** Without `width` and `height` attributes in the HTML, an image with `content-visibility: auto` has no height until someone scrolls to it. `loading="lazy"` is usually the better tool for images.
- **A size in another rule isn't seen.** The rule can't know that `.content-auto` is always used with `.section`. Nest it as `.section { &.content-auto {} }`, or use `ignore`.

## Browser Support

`content-visibility: auto` has been supported in every major browser since September 2025, starting with Chrome and Edge 85, Firefox 125 and Safari 26. `contain-intrinsic-size` has been supported everywhere since September 2023. Browsers without `content-visibility` draw the whole page as usual.

## References

- [MDN: `contain-intrinsic-size`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/contain-intrinsic-size)
- [MDN: `content-visibility`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility)
- [web.dev: `content-visibility`](https://web.dev/articles/content-visibility)
- [CSS Box Sizing specification](https://drafts.csswg.org/css-sizing-4/)
