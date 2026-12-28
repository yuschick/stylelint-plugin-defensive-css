---
title: require-background-repeat
description: Decide whether a background or mask image repeats.
instruction: 'Set `background-repeat` or `mask-repeat` for every `url()` image, or add it to the shorthand, as in `url("hero.webp") no-repeat`.'
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-background-repeat

Decide whether a background or mask image repeats.

<!-- generated:rule -->

**Presets:** [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

When using a background image, it's easy to forget how it behaves on a screen larger than the one we're working on. By default, it repeats. So the hero that looked great on a laptop shows up on a big monitor with a second hero peeking in from the side.

Maybe we want a pattern, maybe we don't. Either is fine, as long as it's on purpose.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-background-repeat": true
  }
}
```

### `background-repeat`

Whether to check background images. It's on by default. Set it to `false` to turn it off, or give it a severity of its own.

### `mask-repeat`

The same, for mask images.

```json
{
  "rules": {
    "defensive-css/require-background-repeat": [
      true,
      {
        "background-repeat": [true, { "severity": "warning" }],
        "mask-repeat": false
      }
    ]
  }
}
```

✅ Passing with these options:

```css
.icon {
  mask-image: url("icon.svg");
}
```

## Examples

### ❌ Failing Examples

```css
.hero {
  background-image: url("hero.webp");
}

.banner {
  background: url("banner.webp") center / cover;
}

.icon {
  mask-image: url("icon.svg");
}

/* The first image has no repeat of its own */
.layers {
  background:
    url("stars.webp"),
    url("sky.webp") no-repeat;
}

/* Below 40rem, nothing says how the image repeats */
.promo {
  background-image: url("promo.webp");

  @media (min-width: 40rem) {
    background-repeat: no-repeat;
  }
}
```

### ✅ Passing Examples

```css
.hero {
  background-image: url("hero.webp");
  background-repeat: no-repeat;
}

.banner {
  background: url("banner.webp") no-repeat center / cover;
}

/* Repeating is fine. We only have to say so. */
.pattern {
  background: url("dots.webp") repeat;
}

.icon {
  mask: url("icon.svg") no-repeat;
}

/* A gradient fills its box, so there's nothing to repeat */
.fade {
  background-image: linear-gradient(white, black);
}
```

## Good to Know

- **The repeat has to apply wherever the image does.** One inside a media query only covers that media query.
- **A pseudo-element is on its own.** `&::before` doesn't inherit `background-repeat` from its parent, so it needs one too.

## Browser Support

`background-repeat` works everywhere. `mask-repeat` has been supported in every major browser without a prefix since December 2023.

## References

- [MDN: `background-repeat`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-repeat)
- [MDN: `mask-repeat`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mask-repeat)
- [CSS Backgrounds specification: `background-repeat`](https://drafts.csswg.org/css-backgrounds/#the-background-repeat)
