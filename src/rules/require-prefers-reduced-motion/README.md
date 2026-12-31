---
title: require-prefers-reduced-motion
description: Only move things for people who are okay with motion.
instruction: "Put every `animation`, even a fade, inside `@media (prefers-reduced-motion: no-preference)`, and every `transition` of something that changes size or place, `box-shadow` included. The same goes for smooth scrolling, view transitions and `background-attachment: fixed`. Always name the properties in a `transition`. Colors, `opacity`, `filter`, `display` and `overlay` can transition anywhere."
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

/* It moves with the scroll, so it doesn't need a duration */
@supports (animation-timeline: view()) {
  .reveal {
    animation: slide-in linear;
    animation-timeline: view();
  }

  @keyframes slide-in {
    from {
      translate: 0 5rem;
    }
  }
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

/* Not even when the scroll drives it */
.photo {
  animation: fade-in linear;
  animation-timeline: view();
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}

/* Neither does something that happens at once */
.toggle {
  transition: transform 0s;
}
```

## Good to Know

- **What counts as motion?** Animations with a duration, scroll-driven animations and transitions of anything that changes size or place, `background-attachment: fixed`, `scroll-behavior: smooth` and view transitions. Transitions and scroll-driven animations of a color, `opacity` or `filter` don't. Neither do those of something that switches at once, such as `visibility` or `border-style`.
- **A global reset works.** An `!important` rule on `*` that turns off animations and transitions for `reduce` covers the rest of the file. So does a duration of 1ms or less, except for scroll-driven animations.
- **Hiding it works too.** An element with `display: none` for `reduce` can't move, and neither can its `::before` and `::after`. Make sure nothing important disappears with it.
- **A tiny duration doesn't stop a scroll-driven animation.** The well-known `animation-duration: 0.01ms` reset works because the animation is over before anyone sees it. When the scroll sets the pace, those 0.01ms stretch over the whole timeline, and everything still moves. Use `animation: none` or `animation-timeline: auto` instead.
- **The rule only sees one file at a time.** If your reset lives in another one, this file doesn't know about it. If a scroll-driven animation's `@keyframes` do, the rule can't tell what they move, so it doesn't report it.
- **Turning it off has to cover everywhere the motion applies,** so a `reduce` query limited to `(min-width: 40rem)` isn't enough.

## Browser Support

`prefers-reduced-motion` has been supported in every major browser since January 2020, and scroll-driven animations since October 2026.

## References

- [MDN: `prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
- [MDN: `animation-timeline`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline)
- [Media Queries specification: `prefers-reduced-motion`](https://drafts.csswg.org/mediaqueries-5/#prefers-reduced-motion)
- [WCAG 2.3.3: Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
