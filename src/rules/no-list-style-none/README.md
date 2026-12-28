---
title: no-list-style-none
description: Hide list markers without hiding the list from VoiceOver.
instruction: 'Hide list markers with `list-style-type: ""` instead of `list-style: none`. Inside a `nav` element, when the selector says so, either one works.'
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# no-list-style-none

Hide list markers without hiding the list from VoiceOver.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** 🔧 [Yes](#autofix)

<!-- /generated -->

## Why It Matters

Removing the bullets from a list is something we've all done a thousand times. In Safari, `list-style: none` removes a little more than that. It takes the list out of the accessibility tree too, so VoiceOver no longer announces that there's a list or how many items are in it.

To someone who can see the page, nothing changed. To someone listening to it, the list is gone.

An empty string gives us the same look without the side effect. `list-style-type: ""` hides the marker, and the list stays a list.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/no-list-style-none": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`. Set `disableFix: true` to report problems without fixing them.

## Examples

### ❌ Failing Examples

```css
ul {
  list-style: none;
}

.menu ul {
  list-style-type: none;
}

/* .nav may be on any element, so this isn't enough */
.nav ul {
  list-style: none;
}

/* Beside the nav, not inside it */
nav + ul {
  list-style: none;
}

ol {
  @media (min-width: 40rem) {
    list-style: none;
  }
}
```

### ✅ Passing Examples

```css
ul {
  list-style-type: "";
}

/* Safari keeps the semantics of a list inside a nav */
nav ul {
  list-style: none;
}

nav {
  ul {
    list-style: none;
  }
}

/* Here, none removes the image and disc sets the marker */
.steps {
  list-style: none disc;
}
```

## Autofix

Running Stylelint with `--fix` replaces the `none` that hides the marker, and leaves the rest of the value alone.

❌ Before

```css
.menu {
  list-style: none;
}
```

✅ After

```css
.menu {
  list-style: "";
}
```

## Good to Know

- **Only the `nav` element counts.** A class or an ID like `.main-nav` could be on anything, so the rule can't trust it. If yours always sits on a real `<nav>`, a [disable comment](../../../docs/guides/ignoring-patterns.md#disable-comments) is the way to say so.
- **In a selector list, every selector needs a `nav`.** `nav ul, .menu ul` is reported because of `.menu ul`.

## Browser Support

A string for `list-style-type` has been supported in every major browser since April 2021.

## References

- [MDN: `list-style` accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style)
- [MDN: `list-style-type`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style-type)
- [WCAG 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)
