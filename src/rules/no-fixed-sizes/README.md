---
title: no-fixed-sizes
description: Swap fixed pixel sizes for units that can adapt.
instruction: "Use `rem`, `em`, `%` or `fr` instead of `px` for sizes, spacing, typography and breakpoints. The `strict` preset asks the same for borders, outlines, shadows and offsets."
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-fixed-sizes

Swap fixed pixel sizes for units that can adapt.

<!-- generated:rule -->

**Presets:** [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

A pixel value looks perfect on the screen it was designed for. Then someone opens the page on a smaller phone, a bigger monitor or with a larger default font size, and that `width: 500px` doesn't budge. Content overflows, text gets clipped and a preference someone set because they need it gets ignored.

Relative units like `rem`, `%` and `fr` move with the page and the person reading it. Our layouts should bend, not break.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-fixed-sizes": true
  }
}
```

Out of the box, the rule checks what's most likely to break a layout:

- **Sizes:** `width`, `height`, `font-size`, the `max-*` sizes and grid tracks
- **Spacing:** `margin`, `padding`, `gap`, `scroll-margin` and `scroll-padding`
- **Typography:** `line-height`, `letter-spacing` and `word-spacing`
- **Conditions:** `@media` and `@container`

### `properties`

Turns a property on or off, or gives it a severity of its own. Without one, it takes the severity of the rule.

These start out turned off, since a fixed size there is often a deliberate choice:

- **Decoration:** `border`, `border-radius`, `outline`, `outline-offset`, `box-shadow`, `text-shadow`, `column-rule-width`, `text-decoration-thickness` and `text-underline-offset`
- **Position:** `top`, `right`, `bottom`, `left`, `inset`, `transform` and `translate`

Each longhand and logical property, such as `border-top-width` or `padding-inline`, is an option of its own.

```json
{
  "rules": {
    "defensive-css/no-fixed-sizes": [
      true,
      {
        "properties": {
          "letter-spacing": false,
          "scroll-margin": [true, { "severity": "warning" }],
          "transform": true
        }
      }
    ]
  }
}
```

❌ Failing with these options:

```css
.toast {
  transform: translateY(20px);
}
```

✅ Passing with these options:

```css
.eyebrow {
  letter-spacing: 1px;
}
```

### `at-rules`

Turns `@media` or `@container` on or off, or gives it a severity of its own.

```json
{
  "rules": {
    "defensive-css/no-fixed-sizes": [
      true,
      { "at-rules": { "@container": false } }
    ]
  }
}
```

✅ Passing with these options:

```css
@container (min-width: 400px) {
  .card {
    padding: 2rem;
  }
}
```

> [!NOTE]
> The [strict preset](../../../docs/guides/presets.md#strict) turns every property on, and reports all but the sizes as warnings.

## Examples

### ❌ Failing Examples

```css
.box {
  width: 500px;
  font-size: 16px;
}

/* Each fixed length is its own problem, so this one gives two */
.card {
  padding: 10px 15px;
}

.grid {
  grid-template-columns: 100px 1fr;
}

/* Nothing in here can flex */
.sidebar {
  width: clamp(200px, 400px, 800px);
}

/* The calc() is fine. The 10px beside it isn't. */
.mixed {
  margin: 10px calc(1rem + 1px);
}

@media (min-width: 768px) {
  .box {
    padding: 2rem;
  }
}
```

### ✅ Passing Examples

```css
.box {
  width: 50%;
  font-size: 1.5rem;
}

.card {
  padding: 1em 2em;
}

/* One flexible value is enough to keep a function moving */
.sidebar {
  width: clamp(200px, 50%, 800px);
}

.grid {
  grid-template-columns: minmax(200px, auto) 1fr;
}

@media (min-width: 48rem) {
  .box {
    padding: 2rem;
  }
}

/* Zero is zero, whatever the unit */
.reset {
  margin: 0px;
}

/* A minimum still lets content grow */
.panel {
  min-height: 200px;
}
```

## Good to Know

- **A function counts as one length.** `calc()`, `clamp()`, `min()`, `max()` and `minmax()` are reported only when everything inside them is fixed.
- **Custom properties are taken at their word.** The rule doesn't look up what's behind `var(--width)`, so it's treated as flexible. Whether it _is_ flexible is up to whoever defined it.

## Browser Support

Relative units like `rem`, `em` and `%` work everywhere.

## References

- [MDN: CSS values and units](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Values_and_units)
- [CSS Values specification: relative lengths](https://drafts.csswg.org/css-values/#relative-lengths)
- [WCAG 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)
- [WCAG 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
