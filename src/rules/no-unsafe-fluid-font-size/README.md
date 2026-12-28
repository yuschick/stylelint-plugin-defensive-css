---
title: no-unsafe-fluid-font-size
description: Keep fluid type readable when someone zooms in.
instruction: "Never size text with viewport units alone. Use `clamp()` with a min and a max in `rem`, and a max of at most 2.5 times the min."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-unsafe-fluid-font-size

Keep fluid type readable when someone zooms in.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

Fluid typography is one of my favorite things in CSS. One line, no media queries, and our text scales with the screen. That's great until someone needs to zoom in.

Viewport units don't grow with browser zoom. The page gets bigger, but `5vw` is still 5% of the same window. So a heading set to `5vw` stays exactly as large as it was, however far someone zooms.

`clamp()` helps, because its minimum does grow. But if the maximum is too far from that minimum, text can still fail to reach twice its original size, even at 500% zoom. That's what [WCAG 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) asks for, and more importantly, it's what someone zooming in needs.

Luckily, the math is on our side. At 500% zoom, the minimum is 5 times larger. For that to always be at least twice the maximum, the maximum can be up to 2.5 times the minimum. Stay within that ratio, and we're good.

This comes from Maxwell Barvian's research for Smashing Magazine, [Addressing Accessibility Concerns With Using Fluid Type](https://www.smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type/). It's well worth a read.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-unsafe-fluid-font-size": true
  }
}
```

### `maxRatio`

How many times larger than its minimum the maximum of a `clamp()` may be. The default is `2.5`. A lower number is stricter.

```json
{
  "rules": {
    "defensive-css/no-unsafe-fluid-font-size": [true, { "maxRatio": 2 }]
  }
}
```

❌ Failing with this option:

```css
.title {
  font-size: clamp(1rem, 5vw, 2.5rem);
}
```

### `reportUnresolvable`

Whether to report a `clamp()` whose minimum and maximum can't be compared as written, because their units differ or one of them needs calculating. It's on by default. Set it to `false` to turn it off, or give it a severity of its own.

```json
{
  "rules": {
    "defensive-css/no-unsafe-fluid-font-size": [
      true,
      { "reportUnresolvable": [true, { "severity": "warning" }] }
    ]
  }
}
```

❌ Failing with this option, as a warning:

```css
.title {
  font-size: clamp(1rem, 5vw, 40px);
}
```

## Examples

### ❌ Failing Examples

```css
/* The same size at any zoom */
.banner {
  font-size: 5vw;
}

/* Until it reaches 3rem, this is 5vw too */
.capped {
  font-size: min(5vw, 3rem);
}

/* 5 times the minimum */
.hero {
  font-size: clamp(10px, 5vw, 50px);
}

/* 3 times the minimum. So close. */
.title {
  font-size: clamp(1rem, 2vw, 3rem);
}

/* How many rem is 40px? It depends on the reader's settings. */
.mixed {
  font-size: clamp(1rem, 5vw, 40px);
}

.shorthand {
  font:
    clamp(10px, 5vw, 50px) / 1.5 Helvetica,
    sans-serif;
}
```

### ✅ Passing Examples

```css
.hero {
  font-size: clamp(1rem, 2vw, 2.5rem);
}

.title {
  font-size: clamp(1rem, 0.5rem + 2vw, 2.5rem);
}

/* Part of it grows. Whether that's enough depends on the screen. */
.subtitle {
  font-size: calc(1rem + 1vw);
}

/* No viewport unit, so it scales with zoom */
.quote {
  font-size: clamp(1rem, 50%, 3rem);
}

/* The rule can't know what --min is, so it doesn't guess */
.token {
  font-size: clamp(var(--min), 5vw, 25px);
}

/* Only a part of the size, so its ratio isn't the ratio of the text */
.added {
  font-size: calc(1rem + clamp(0rem, 2vw, 1rem));
}
```

## Good to Know

- **This is a guardrail, not a guarantee.** The rule catches the most common ways fluid type fails WCAG 1.4.4. There's no substitute for zooming in and looking.
- **A value that can't be known is never reported,** such as `var()`, `env()` or a Sass variable, whatever `reportUnresolvable` says.
- **`max(1rem, 5vw)` passes, but keep an eye on it.** The `1rem` grows with zoom, so small screens are fine. On a wide one the `5vw` takes over, and nothing stops it. A `clamp()` with a maximum is safer.
- **The options are only about `clamp()`.** A size like `5vw` is reported whatever they say.
- **It used to be called `no-unsafe-clamp-font-size`.** If Stylelint says that rule is unknown, use the new name.

## Browser Support

`clamp()` has been supported in every major browser since July 2020, and viewport units since long before that.

## References

- [Smashing Magazine: Addressing Accessibility Concerns With Using Fluid Type](https://www.smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type/) by Maxwell Barvian
- [WCAG 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)
- [MDN: `clamp()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/clamp)
