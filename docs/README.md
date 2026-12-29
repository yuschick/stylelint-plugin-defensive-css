---
title: Documentation
description: Every guide and rule of Stylelint Plugin Defensive CSS.
---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/social-preview--dark.avif" type="image/avif">
  <source media="(prefers-color-scheme: dark)" srcset="../assets/social-preview--dark.webp" type="image/webp">
  <source srcset="../assets/social-preview--light.avif" type="image/avif">
  <img src="../assets/social-preview--light.webp" width="1280" alt="Defensive CSS, a Stylelint plugin: lint rules that catch layout and accessibility bugs before they ship.">
</picture>

# Documentation

New here? Start with [Getting Started](./guides/getting-started.md). Already set up and staring at an error? Its rule has a page in the table below.

## Guides

- [Getting Started](./guides/getting-started.md): install the plugin and configure its rules
- [Presets](./guides/presets.md): what each preset turns on
- [Nesting and Custom Syntaxes](./guides/nesting-and-custom-syntaxes.md): nested CSS, SCSS and Less
- [Ignoring Patterns](./guides/ignoring-patterns.md): make exceptions, with recipes to copy
- [AI Agents](./guides/ai-agents.md): teach an agent to write CSS that passes
- [Troubleshooting](./guides/troubleshooting.md): when something isn't working

## Rules

✅ reports an error, ⚠️ reports a warning, and 🔧 can be fixed with `--fix`.

<!-- generated:rules -->

| Rule                                                                                          | What it does                                                     | Recommended | Accessibility | Strict | Fix |
| :-------------------------------------------------------------------------------------------- | :--------------------------------------------------------------- | :---------: | :-----------: | :----: | :-: |
| [`no-accidental-hover`](../src/rules/no-accidental-hover/README.md)                           | Keep hover styles on devices that can actually hover.            |     ✅      |      ✅       |   ✅   |     |
| [`no-concatenated-unit`](../src/rules/no-concatenated-unit/README.md)                         | Give a custom property its unit without breaking it.             |     ✅      |               |   ✅   |     |
| [`no-cyclic-custom-property`](../src/rules/no-cyclic-custom-property/README.md)               | Keep custom properties from depending on themselves.             |     ✅      |               |   ✅   |     |
| [`no-fixed-root-font-size`](../src/rules/no-fixed-root-font-size/README.md)                   | Let the reader's text size reach the whole page.                 |     ✅      |      ✅       |   ✅   |     |
| [`no-fixed-sizes`](../src/rules/no-fixed-sizes/README.md)                                     | Swap fixed pixel sizes for units that can adapt.                 |             |               |   ✅   |     |
| [`no-hidden-caret`](../src/rules/no-hidden-caret/README.md)                                   | Show people where they are typing.                               |             |      ✅       |   ✅   |     |
| [`no-list-style-none`](../src/rules/no-list-style-none/README.md)                             | Hide list markers without hiding the list from VoiceOver.        |     ✅      |      ✅       |   ✅   | 🔧  |
| [`no-mixed-vendor-prefixes`](../src/rules/no-mixed-vendor-prefixes/README.md)                 | Give each vendor prefix a rule of its own.                       |     ✅      |               |   ✅   |     |
| [`no-unsafe-fluid-font-size`](../src/rules/no-unsafe-fluid-font-size/README.md)               | Keep fluid type readable when someone zooms in.                  |     ✅      |      ✅       |   ✅   |     |
| [`no-unsafe-will-change`](../src/rules/no-unsafe-will-change/README.md)                       | Save will-change for the elements and properties it can help.    |     ✅      |               |   ✅   |     |
| [`no-user-select-none`](../src/rules/no-user-select-none/README.md)                           | Let people select and copy the text on the page.                 |     ✅      |      ✅       |   ✅   |     |
| [`require-at-layer`](../src/rules/require-at-layer/README.md)                                 | Put every style in a cascade layer.                              |             |               |   ✅   |     |
| [`require-background-repeat`](../src/rules/require-background-repeat/README.md)               | Decide whether a background or mask image repeats.               |     ✅      |               |   ✅   |     |
| [`require-contain-intrinsic-size`](../src/rules/require-contain-intrinsic-size/README.md)     | Save room for content the browser hasn't drawn yet.              |             |               |   ✅   |     |
| [`require-content-alt`](../src/rules/require-content-alt/README.md)                           | Decide what a screen reader says for a symbol.                   |             |      ✅       |   ✅   |     |
| [`require-custom-property-fallback`](../src/rules/require-custom-property-fallback/README.md) | Give every custom property a fallback for when it isn't defined. |             |               |   ✅   |     |
| [`require-dynamic-viewport-height`](../src/rules/require-dynamic-viewport-height/README.md)   | Use viewport units that know about the mobile address bar.       |     ⚠️      |               |   ✅   | 🔧  |
| [`require-field-sizing-limits`](../src/rules/require-field-sizing-limits/README.md)           | Let form fields grow, but only so far.                           |             |               |   ✅   |     |
| [`require-flex-wrap`](../src/rules/require-flex-wrap/README.md)                               | Say what a flex container does when its items run out of room.   |     ✅      |               |   ✅   |     |
| [`require-focus-visible`](../src/rules/require-focus-visible/README.md)                       | Show focus styles to the people who need them.                   |     ✅      |      ✅       |   ✅   |     |
| [`require-forced-colors-focus`](../src/rules/require-forced-colors-focus/README.md)           | Keep focus visible in Forced Colors Mode.                        |     ✅      |      ✅       |   ✅   |     |
| [`require-forced-colors-mask`](../src/rules/require-forced-colors-mask/README.md)             | Keep icons made with a mask visible in Forced Colors Mode.       |             |      ✅       |   ✅   |     |
| [`require-grid-minmax`](../src/rules/require-grid-minmax/README.md)                           | Stop long content from stretching a grid column.                 |     ✅      |               |   ✅   | 🔧  |
| [`require-if-else`](../src/rules/require-if-else/README.md)                                   | Give if() an answer for when nothing matches.                    |             |               |   ✅   |     |
| [`require-named-grid-lines`](../src/rules/require-named-grid-lines/README.md)                 | Name grid lines instead of counting them.                        |     ✅      |               |   ✅   |     |
| [`require-overscroll-behavior`](../src/rules/require-overscroll-behavior/README.md)           | Keep scrolling inside the thing being scrolled.                  |             |               |   ✅   |     |
| [`require-position-try`](../src/rules/require-position-try/README.md)                         | Give tooltips and menus somewhere else to go.                    |             |               |   ✅   |     |
| [`require-prefers-reduced-motion`](../src/rules/require-prefers-reduced-motion/README.md)     | Only move things for people who are okay with motion.            |     ✅      |      ✅       |   ✅   |     |
| [`require-pure-selectors`](../src/rules/require-pure-selectors/README.md)                     | Style classes instead of the markup they happen to be on.        |     ✅      |               |   ✅   |     |
| [`require-scrollbar-gutter`](../src/rules/require-scrollbar-gutter/README.md)                 | Save a spot for the scrollbar before it shows up.                |             |               |   ✅   |     |
| [`require-system-font-fallback`](../src/rules/require-system-font-fallback/README.md)         | End every font list with a font that's sure to be there.         |     ✅      |               |   ✅   |     |

<!-- /generated -->

## Other Versions

- [Migrating to v3](./migrations/v3.md)
- [v2 documentation](https://github.com/yuschick/stylelint-plugin-defensive-css/tree/v2.10.1#readme)
- [v1 documentation](./archive/v1.md)

## For Contributors

- [Contributing](../CONTRIBUTING.md)
- [Code conventions](./conventions/README.md)
