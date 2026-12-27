---
title: require-prefers-reduced-motion
description: Only move things for people who are okay with motion.
---

<a href="../../../README.md"><img src="../../../assets/icon.svg" width="64" height="64" alt="Stylelint Plugin Defensive CSS"></a>

# require-prefers-reduced-motion

Only move things for people who are okay with motion.

<!-- generated:rule -->

**Presets:** [accessibility](../../../docs/guides/presets.md#accessibility), [recommended](../../../docs/guides/presets.md#recommended), [strict](../../../docs/guides/presets.md#strict) · **Autofix:** No

<!-- /generated -->

## Why It Matters

For some people, a sliding panel or a parallax background is more than a distraction. It can bring on dizziness, nausea or a migraine that lasts long after they've closed the tab. Every major operating system has a setting to ask for less motion, and `prefers-reduced-motion` is how that request reaches our CSS.

All we have to do is listen.

There are two ways to go about it, and the rule accepts both:

- **Opt in.** Add motion only inside `@media (prefers-reduced-motion: no-preference)`. This is the one I'd recommend, because nothing moves unless it's welcome.
- **Opt out.** Add motion as usual, then turn it off inside `@media (prefers-reduced-motion: reduce)`.

## Options

### `true`

```json
{
  "rules": {
    "defensive-css/require-prefers-reduced-motion": true
  }
}
```

This rule has no options of its own. Like every rule, it accepts [Stylelint's options](../../../docs/guides/getting-started.md#configuring-a-rule), such as `severity`.

## Examples

### ❌ Failing Examples

```css
.card {
  transition: transform 0.3s;
}

.spinner {
  animation: spin 1s linear infinite;
}

.page {
  scroll-behavior: smooth;
}

.parallax {
  background-attachment: fixed;
}

/* Less motion is still motion */
.drawer {
  transition: transform 0.3s;

  @media (prefers-reduced-motion: reduce) {
    transition: transform 0.1s;
  }
}
```

### ✅ Passing Examples

```css
/* Opting in */
@media (prefers-reduced-motion: no-preference) {
  .card {
    transition: transform 0.3s;
  }
}

/* Opting out */
.drawer {
  transition: transform 0.3s;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

/* A fade doesn't move anything */
.tooltip {
  transition: opacity 0.3s;
}

/* Neither does something that happens at once */
.toggle {
  transition: transform 0s;
}
```

## Good to Know

- **What counts as motion?** Animations, transitions of anything that changes size or place, `background-attachment: fixed`, `scroll-behavior: smooth` and view transitions. Transitions of a color, `opacity` or `filter` don't.
- **A global reset works.** An `!important` rule on `*` that turns off animations and transitions for `reduce` covers the rest of the file. So does a duration of 1ms or less.
- **The rule only sees one file at a time.** If your reset lives in another one, this file doesn't know about it.
- **Turning it off has to cover everywhere the motion applies,** so a `reduce` query limited to `(min-width: 40rem)` isn't enough.

## Browser Support

`prefers-reduced-motion` has been supported in every major browser since January 2020.

## References

- [MDN: `prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
- [Media Queries specification: `prefers-reduced-motion`](https://drafts.csswg.org/mediaqueries-5/#prefers-reduced-motion)
- [WCAG 2.3.3: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
