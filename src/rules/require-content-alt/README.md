---
title: require-content-alt
description: Decide what a screen reader says for a symbol.
instruction: 'Give every symbol or emoji in `content` alternative text, as in `content: "↗" / "Opens in a new window"`. When it is only decoration, use `/ ""`.'
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-content-alt

Decide what a screen reader says for a symbol.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

We add a small arrow after each external link: `content: "↗"`. It's neat, it needs no extra markup, and everyone who sees it knows what it means.

Now listen to the page instead. "Documentation, north east arrow, link." The arrow is text to a browser, so it becomes part of the link's name, and a screen reader does its best with the only name it has. A close button turns into "multiplication sign", and a rating into a small astronomy lesson.

CSS has an answer: a slash, and then the words to say instead. `"↗" / "Opens in a new window"` says what the arrow means. `"↗" / ""` says nothing at all, which is right when the arrow is only decoration.

Which one is up to you. The rule asks only that someone decides.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-content-alt": true
  }
}
```

### `ignore`

Selectors whose symbols a screen reader never reaches, such as an icon class that's always on an element with `aria-hidden="true"` in the HTML. Each is an exact selector, a `"/regex/"` string or a `RegExp`, and it's compared with the **flat selector**, the one you'd see in the browser's developer tools. [Ignoring Patterns](../../../docs/guides/ignoring-patterns.md#recipes-for-selectors) has recipes to copy.

```json
{
  "rules": {
    "defensive-css/require-content-alt": [
      true,
      { "ignore": ["/\\.icon::before$/"] }
    ]
  }
}
```

✅ Passing with this option:

```css
.icon::before {
  content: "★";
}

/* Compared as `.rating .icon::before` */
.rating {
  .icon::before {
    content: "★";
  }
}
```

❌ Failing with this option:

```css
.icon-link::before {
  content: "★";
}
```

## Examples

### ❌ Failing Examples

```css
.external-link::after {
  content: "↗";
}

/* An escape is the same symbol */
.close-button::before {
  content: "\2715";
}

/* The check mark is read along with the word */
.saved-message::before {
  content: "✓ Saved";
}

/* The last one wins, so the alternative text is never used */
.phone-link::before {
  content: "📞" / "Phone";
  content: "📞";
}
```

### ✅ Passing Examples

```css
/* Say what it means */
.external-link::after {
  content: "↗" / "Opens in a new window";
}

/* Or say nothing, when it's only decoration */
.section-title::before {
  content: "★" / "";
}

/* Leave out the symbol, and keep the word */
.saved-message::before {
  content: "✓ Saved" / "Saved";
}

/* The first line is for older browsers */
.phone-link::before {
  content: "📞";
  content: "📞" / "Phone";
}
```

## Good to Know

- **Empty isn't always the right answer.** If a button holds nothing but a `×`, then `"×" / ""` leaves it without a name. Give the button a name in the HTML, or say what the symbol does.
- **Content that matters belongs in the HTML.** Text in CSS may not be translated, and it's gone when the styles are. Alternative text is a good fix for an icon, not a new home for your copy.
- **Keep the fallback in the same block.** A browser that doesn't know the slash drops the whole line, so a plain `content` right before it still shows the symbol. The rule doesn't look for one in other rules or in a nested `@supports`. Styles inside `@supports not (content: "" / "")` are left alone though, because those browsers have no alternative text to add.
- **Some characters are left alone.** Punctuation such as `•` and `›`, symbols on your keyboard such as `+`, currencies, and `©`, `®`, `™` and `°` are all allowed. A `+` that opens an accordion may still deserve alternative text.
- **Icon fonts and images are allowed.** An icon font's characters have no name to read, and an image is silent without alternative text. The characters are still part of the text though, so a `/ ""` after them is a good habit. If the icon means something, say so.
- **Hidden and printed symbols are allowed.** The rule knows about `[aria-hidden="true"]` when it's in the selector, and about `@media print`.

## Browser Support

Alternative text in `content` has been supported in every major browser since July 2024, when it arrived in Firefox 128.

## References

- [MDN: `content`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content)
- [CSS Generated Content specification: alternative text](https://drafts.csswg.org/css-content/#alt)
- [WCAG 1.1.1: Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)
- [Sara Soueidan: CSS to speech, alternative text for CSS-generated content](https://www.sarasoueidan.com/blog/alt-text-for-css-generated-content/)
