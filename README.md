<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/yuschick/stylelint-plugin-defensive-css/a703fe9236051fd651edbeb37443ec4aa1aabf35/assets/banner--dark.avif" type="image/avif">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/yuschick/stylelint-plugin-defensive-css/a703fe9236051fd651edbeb37443ec4aa1aabf35/assets/banner--dark.webp" type="image/webp">
  <source srcset="https://raw.githubusercontent.com/yuschick/stylelint-plugin-defensive-css/a703fe9236051fd651edbeb37443ec4aa1aabf35/assets/banner--light.avif" type="image/avif">
  <img src="https://raw.githubusercontent.com/yuschick/stylelint-plugin-defensive-css/a703fe9236051fd651edbeb37443ec4aa1aabf35/assets/banner--light.webp" width="1920" alt="Defensive CSS, a Stylelint plugin: lint rules that catch layout and accessibility bugs before they ship.">
</picture>

[![License](https://img.shields.io/github/license/yuschick/stylelint-plugin-defensive-css?style=for-the-badge)](./LICENSE)
[![npm version](https://img.shields.io/npm/v/stylelint-plugin-defensive-css?style=for-the-badge)](https://www.npmjs.com/package/stylelint-plugin-defensive-css)
[![npm downloads](https://img.shields.io/npm/dw/stylelint-plugin-defensive-css?style=for-the-badge)](https://www.npmjs.com/package/stylelint-plugin-defensive-css)

CSS rarely breaks while we're writing it. It breaks later, when a name is longer than expected, a phone hides its address bar, or someone tabs through the page and can't tell where they are.

Most of those bugs come down to one missing line, and it can be overwhelming to keep every one of them in mind. This Stylelint plugin remembers them for us, so layout and accessibility bugs get caught before they ship.

Developers forget. Linters do not.

> [!IMPORTANT]
> Coming from v2? The [migration guide](./docs/migrations/v3.md) covers what changed and what to do about it. The docs for [v2](https://github.com/yuschick/stylelint-plugin-defensive-css/tree/v2.10.1#readme) and [v1](./docs/archive/v1.md) are still around too.

## Getting Started

You'll need [Stylelint](https://stylelint.io/) 16.7 or newer and Node 22.12 or newer. Then install the plugin:

```bash
npm install --save-dev stylelint-plugin-defensive-css
```

Add a preset to your Stylelint config:

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"]
}
```

And that's it. Now let's give it something to find.

❌ Nothing here says what happens when the items run out of room:

```css
.card {
  display: flex;
  gap: 1rem;
}
```

So Stylelint speaks up:

```text
card.css
  2:3  ✖  Expected "flex-wrap" with the flex container in ".card"  defensive-css/require-flex-wrap
```

[Getting Started](./docs/guides/getting-started.md) goes a little further, with picking your own rules, changing severities and fixing problems automatically.

## Presets

| Preset                                                    | What it's for                                                      |
| :-------------------------------------------------------- | :----------------------------------------------------------------- |
| [`recommended`](./docs/guides/presets.md#recommended)     | Sensible defaults for most projects. Start here.                   |
| [`accessibility`](./docs/guides/presets.md#accessibility) | Only the rules that affect how people perceive and operate a page. |
| [`strict`](./docs/guides/presets.md#strict)               | Every rule. Great for a new project, a lot for an old one.         |

## Rules

✅ reports an error, ⚠️ reports a warning, and 🔧 can be fixed with `--fix`.

<!-- generated:rules -->

| Rule                                                                                       | What it does                                                     | Recommended | Accessibility | Strict | Fix |
| :----------------------------------------------------------------------------------------- | :--------------------------------------------------------------- | :---------: | :-----------: | :----: | :-: |
| [`no-accidental-hover`](src/rules/no-accidental-hover/README.md)                           | Keep hover styles on devices that can actually hover.            |     ✅      |      ✅       |   ✅   |     |
| [`no-concatenated-unit`](src/rules/no-concatenated-unit/README.md)                         | Give a custom property its unit without breaking it.             |     ✅      |               |   ✅   |     |
| [`no-cyclic-custom-property`](src/rules/no-cyclic-custom-property/README.md)               | Keep custom properties from depending on themselves.             |     ✅      |               |   ✅   |     |
| [`no-fixed-root-font-size`](src/rules/no-fixed-root-font-size/README.md)                   | Let the reader's text size reach the whole page.                 |     ✅      |      ✅       |   ✅   |     |
| [`no-fixed-sizes`](src/rules/no-fixed-sizes/README.md)                                     | Swap fixed pixel sizes for units that can adapt.                 |             |               |   ✅   |     |
| [`no-hidden-caret`](src/rules/no-hidden-caret/README.md)                                   | Show people where they are typing.                               |             |      ✅       |   ✅   |     |
| [`no-list-style-none`](src/rules/no-list-style-none/README.md)                             | Hide list markers without hiding the list from VoiceOver.        |     ✅      |      ✅       |   ✅   | 🔧  |
| [`no-mixed-vendor-prefixes`](src/rules/no-mixed-vendor-prefixes/README.md)                 | Give each vendor prefix a rule of its own.                       |     ✅      |               |   ✅   |     |
| [`no-unsafe-fluid-font-size`](src/rules/no-unsafe-fluid-font-size/README.md)               | Keep fluid type readable when someone zooms in.                  |     ✅      |      ✅       |   ✅   |     |
| [`no-unsafe-will-change`](src/rules/no-unsafe-will-change/README.md)                       | Save will-change for the elements and properties it can help.    |     ✅      |               |   ✅   |     |
| [`no-user-select-none`](src/rules/no-user-select-none/README.md)                           | Let people select and copy the text on the page.                 |     ✅      |      ✅       |   ✅   |     |
| [`require-at-layer`](src/rules/require-at-layer/README.md)                                 | Put every style in a cascade layer.                              |             |               |   ✅   |     |
| [`require-background-repeat`](src/rules/require-background-repeat/README.md)               | Decide whether a background or mask image repeats.               |     ✅      |               |   ✅   |     |
| [`require-contain-intrinsic-size`](src/rules/require-contain-intrinsic-size/README.md)     | Save room for content the browser hasn't drawn yet.              |             |               |   ✅   |     |
| [`require-content-alt`](src/rules/require-content-alt/README.md)                           | Decide what a screen reader says for a symbol.                   |             |      ✅       |   ✅   |     |
| [`require-custom-property-fallback`](src/rules/require-custom-property-fallback/README.md) | Give every custom property a fallback for when it isn't defined. |             |               |   ✅   |     |
| [`require-dynamic-viewport-height`](src/rules/require-dynamic-viewport-height/README.md)   | Use viewport units that know about the mobile address bar.       |     ⚠️      |               |   ✅   | 🔧  |
| [`require-field-sizing-limits`](src/rules/require-field-sizing-limits/README.md)           | Let form fields grow, but only so far.                           |             |               |   ✅   |     |
| [`require-flex-wrap`](src/rules/require-flex-wrap/README.md)                               | Say what a flex container does when its items run out of room.   |     ✅      |               |   ✅   |     |
| [`require-focus-visible`](src/rules/require-focus-visible/README.md)                       | Show focus styles to the people who need them.                   |     ✅      |      ✅       |   ✅   |     |
| [`require-forced-colors-focus`](src/rules/require-forced-colors-focus/README.md)           | Keep focus visible in Forced Colors Mode.                        |     ✅      |      ✅       |   ✅   |     |
| [`require-forced-colors-mask`](src/rules/require-forced-colors-mask/README.md)             | Keep icons made with a mask visible in Forced Colors Mode.       |             |      ✅       |   ✅   |     |
| [`require-grid-minmax`](src/rules/require-grid-minmax/README.md)                           | Stop long content from stretching a grid column.                 |     ✅      |               |   ✅   | 🔧  |
| [`require-if-else`](src/rules/require-if-else/README.md)                                   | Give if() an answer for when nothing matches.                    |             |               |   ✅   |     |
| [`require-named-grid-lines`](src/rules/require-named-grid-lines/README.md)                 | Name grid lines instead of counting them.                        |     ✅      |               |   ✅   |     |
| [`require-overscroll-behavior`](src/rules/require-overscroll-behavior/README.md)           | Keep scrolling inside the thing being scrolled.                  |             |               |   ✅   |     |
| [`require-position-try`](src/rules/require-position-try/README.md)                         | Give tooltips and menus somewhere else to go.                    |             |               |   ✅   |     |
| [`require-prefers-reduced-motion`](src/rules/require-prefers-reduced-motion/README.md)     | Only move things for people who are okay with motion.            |     ✅      |      ✅       |   ✅   |     |
| [`require-pure-selectors`](src/rules/require-pure-selectors/README.md)                     | Style classes instead of the markup they happen to be on.        |     ✅      |               |   ✅   |     |
| [`require-scrollbar-gutter`](src/rules/require-scrollbar-gutter/README.md)                 | Save a spot for the scrollbar before it shows up.                |             |               |   ✅   |     |
| [`require-system-font-fallback`](src/rules/require-system-font-fallback/README.md)         | End every font list with a font that's sure to be there.         |     ✅      |               |   ✅   |     |

<!-- /generated -->

## Guides

- [Getting Started](./docs/guides/getting-started.md): install the plugin and configure its rules
- [Presets](./docs/guides/presets.md): what each preset turns on
- [Nesting and Custom Syntaxes](./docs/guides/nesting-and-custom-syntaxes.md): nested CSS, SCSS and Less
- [Ignoring Patterns](./docs/guides/ignoring-patterns.md): make exceptions, with recipes to copy
- [AI Agents](./docs/guides/ai-agents.md): teach an agent to write CSS that passes
- [Troubleshooting](./docs/guides/troubleshooting.md): when something isn't working
- [Migrating to v3](./docs/migrations/v3.md): what changed since v2

## Contributing

Found a bug, or a CSS gotcha that deserves a rule? [Open an issue](https://github.com/yuschick/stylelint-plugin-defensive-css/issues), or have a look at [CONTRIBUTING.md](./CONTRIBUTING.md). I'd love the help.

## Credits

This plugin started as a way to lint the patterns from [Defensive CSS](https://defensivecss.dev/) by Ahmad Shadeed, who coined the term. It has picked up plenty of rules of its own since, but the idea is still his: expect the unexpected, and write CSS that can take it.

## License

[MIT](./LICENSE)
