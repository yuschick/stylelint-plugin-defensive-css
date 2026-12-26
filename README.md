<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/banner--dark.avif" type="image/avif">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/banner--dark.webp" type="image/webp">
  <source srcset="./assets/banner--light.avif" type="image/avif">
  <img src="./assets/banner--light.webp" width="1920" height="1080" alt="Defensive CSS, a Stylelint plugin: lint rules that catch layout and accessibility bugs before they ship.">
</picture>

![Stylelint Plugin Defensive CSS License](https://img.shields.io/github/license/yuschick/stylelint-plugin-defensive-css?style=for-the-badge)
![Stylelint Plugin Defensive CSS Latest NPM Version](https://img.shields.io/npm/v/stylelint-plugin-defensive-css?style=for-the-badge)
![Stylelint Plugin Defensive CSS Main Workflow Status](https://img.shields.io/github/actions/workflow/status/yuschick/stylelint-plugin-defensive-css/pull-request--checks.yaml?style=for-the-badge)
![Stylelint Plugin Defensive CSS NPM Downloads](https://img.shields.io/npm/dw/stylelint-plugin-defensive-css?style=for-the-badge)

A Stylelint plugin to help you write more defensive, accessible, and maintainable CSS. Catch layout and accessibility bugs before they ship, enforce team-wide best practices, and guard against the subtle CSS pitfalls that break real-world experiences.

> [!TIP]
> [V1 documentation can be found here](./docs/archive/v1.md)

## Table of Contents

[Getting Started](#getting-started) | [Quickstart](#quickstart) | [Plugin Configs](#defensive-css-configs) | [Plugin Rules](#defensive-css-rules) | [Troubleshooting](#troubleshooting)

## Getting Started

> [!IMPORTANT]
> The plugin requires [Stylelint](https://stylelint.io/) v14.0.0 or greater.

To get started using the plugin, it must first be installed.

```bash
npm i stylelint-plugin-defensive-css --save-dev
```

```bash
yarn add stylelint-plugin-defensive-css --dev
```

With the plugin installed, it must be added to the `plugins` array of your Stylelint config.

```json
{
  "plugins": ["stylelint-plugin-defensive-css"]
}
```

After adding the plugin to the configuration file, you now have access to the various rules and options it provides.

## Quickstart

After installation, add this to your `.stylelintrc.json`:

```json
{
  "plugins": ["stylelint-plugin-defensive-css"],
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"]
}
```

## Defensive CSS Configs

For quick setup, the plugin provides preset configurations that enable commonly used rules.

### Recommended

The `recommended` preset enables core defensive CSS rules with sensible defaults, suitable for most projects.

**Usage:**

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/recommended"]
}
```

**Equivalent to:**

```json
{
  "plugins": ["stylelint-plugin-defensive-css"],
  "rules": {
    "defensive-css/no-accidental-hover": true,
    "defensive-css/no-list-style-none": true,
    "defensive-css/no-mixed-vendor-prefixes": true,
    "defensive-css/no-unsafe-clamp-font-size": [
      true,
      { "reportUnresolvable": [true, { "severity": "warning" }] }
    ],
    "defensive-css/no-unsafe-will-change": true,
    "defensive-css/no-user-select-none": true,
    "defensive-css/require-background-repeat": true,
    "defensive-css/require-dynamic-viewport-height": [true, { "severity": "warning" }],
    "defensive-css/require-flex-wrap": true,
    "defensive-css/require-focus-visible": true,
    "defensive-css/require-forced-colors-focus": true,
    "defensive-css/require-grid-minmax": true,
    "defensive-css/require-named-grid-lines": [
      true,
      {
        "columns": true,
        "rows": [true, { "severity": "warning" }]
      }
    ],
    "defensive-css/require-prefers-reduced-motion": true,
    "defensive-css/require-pure-selectors": [
      true,
      { "ignoreElements": ["*"] }
    ],
    "defensive-css/require-system-font-fallback": true
  }
}
```

### Accessibility

The `accessibility` preset enables accessibility-focused rules to catch common issues that impact keyboard navigation, screen readers, and user preferences.

**Usage:**

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/accessibility"]
}
```

**Equivalent to:**

```json
{
  "plugins": ["stylelint-plugin-defensive-css"],
  "rules": {
    "defensive-css/no-accidental-hover": true,
    "defensive-css/no-list-style-none": true,
    "defensive-css/no-unsafe-clamp-font-size": [
      true,
      { "reportUnresolvable": [true, { "severity": "warning" }] }
    ],
    "defensive-css/no-user-select-none": true,
    "defensive-css/require-focus-visible": true,
    "defensive-css/require-forced-colors-focus": true,
    "defensive-css/require-prefers-reduced-motion": true
  }
}
```

### Strict

The `strict` preset enables every rule for the most strict linting offered by the plugin.

**Usage:**

```json
{
  "extends": ["stylelint-plugin-defensive-css/configs/strict"]
}
```

## Defensive CSS Rules

The plugin provides multiple rules that can be toggled on and off as needed.

1. [No Accidental Hover](#no-accidental-hover)
2. [No Fixed Sizes](#no-fixed-sizes)
3. [No List Style None](#no-list-style-none)
4. [No Mixed Vendor Prefixes](#no-mixed-vendor-prefixes)
5. [No Unsafe Clamp Font Size](#no-unsafe-clamp-font-size)
6. [No Unsafe Will-Change](#no-unsafe-will-change)
7. [No User Select None](#no-user-select-none)
8. [Require At Layer](#require-at-layer)
9. [Require Background Repeat](#require-background-repeat)
10. [Require Custom Property Fallback](#require-custom-property-fallback)
11. [Require Dynamic Viewport Height](#require-dynamic-viewport-height)
12. [Require Flex Wrap](#require-flex-wrap)
13. [Require Focus Visible](#require-focus-visible)
14. [Require Forced Colors Focus](#require-forced-colors-focus)
15. [Require Grid Minmax](#require-grid-minmax)
16. [Require Named Grid Lines](#require-named-grid-lines)
17. [Require Overscroll Behavior](#require-overscroll-behavior)
18. [Require Prefers Reduced Motion](#require-prefers-reduced-motion)
19. [Require Pure Selectors](#require-pure-selectors)
20. [Require Scrollbar Gutter](#require-scrollbar-gutter)
21. [Require System Font Fallback](#require-system-font-fallback)

---

### No Accidental Hover

> [!NOTE]
> [Read more about this pattern in Defensive CSS](https://defensivecss.dev/tip/hover-media/)

Hover effects indicate interactivity on devices with mouse or trackpad input. However, on touch devices, hover states can cause confusing user experiences where elements become stuck in a hovered state after being tapped, or trigger unintended actions.

**Enable this rule to:** Require all `:hover` selectors to be wrapped in `@media (hover: hover)` queries, ensuring hover effects only apply in supported contexts.

**Configuration:** `(hover: hover)`, `(any-hover: hover)` and equivalents such as `not (hover: none)` count as the guard, around the rule, inside it or inside a nested rule. Every query in a list must hover, so `@media (hover: hover), print` is reported. A nested selector is reported for each flat selector it gives, as Stylelint's own selector rules report it, so `.p, .q { & .b:hover {} }` is reported as `.p .b:hover` and `.q .b:hover`.

```json
{
  "rules": {
    "defensive-css/no-accidental-hover": true
  }
}
```

#### No Accidental Hover Examples

<details>
<summary>✅ Passing Examples</summary>

```css
@media (hover: hover) {
  .btn:hover {
    color: black;
  }
}

/* Will traverse nested media queries */
@media (hover: hover) {
  @media (min-width: 1px) {
    .btn:hover {
      color: black;
    }
  }
}

/* A guard inside the rule */
.btn:hover {
  @media (hover: hover) {
    color: black;
  }
}

/* Any input that can hover */
@media (any-hover: hover) {
  .btn:hover {
    color: black;
  }
}

/* Will traverse nested media queries */
@media (min-width: 1px) {
  @media (hover: hover) {
    @media (min-width: 100px) {
      .btn:hover {
        color: black;
      }
    }
  }
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
.fail-btn:hover {
  color: black;
}

@media (min-width: 1px) {
  .fail-btn:hover {
    color: black;
  }
}

/* The print query doesn't require hover */
@media (hover: hover), print {
  .fail-btn:hover {
    color: black;
  }
}

/* Excludes hover */
@media not all and (hover: hover) {
  .fail-btn:hover {
    color: black;
  }
}
```

</details>

---

### No Fixed Sizes

> [!NOTE]
> [Read more about this pattern in Defensive CSS](https://defensivecss.dev/tip/fixed-sizes/)

Fixed pixel (px) values prevent layouts from adapting to different screen sizes, user preferences, and device contexts. When widths, heights, spacing, and breakpoints are defined with px, content can overflow on small screens, create excessive whitespace on large displays, or ignore user font-size preferences set for accessibility.

**Enable this rule to:** Require relative or flexible units (rem, em, %, vw, fr, etc.) for sizing properties and media queries, ensuring layouts adapt gracefully across all contexts.

```json
{
  "rules": {
    "defensive-css/no-fixed-sizes": true
  }
}
```

#### No Fixed Sizes Options

**Configuration:** By default, this rule checks sizes (such as `width`, `height` and `font-size`), spacing (`margin`, `padding`, `gap`, `scroll-margin` and `scroll-padding`), typography (`line-height`, `letter-spacing` and `word-spacing`), and `@media` and `@container`. Use `at-rules` and `properties` to turn each on or off, or to give it a severity of its own. Without one, it takes the rule's `severity`.

These properties are off until you turn them on:

- **Decorative:** `border`, `border-radius`, `outline`, `box-shadow` and `text-shadow`, with the longhands for their widths, radii and offsets, `column-rule-width`, `text-decoration-thickness` and `text-underline-offset`
- **Positioning:** `top`, `right`, `bottom`, `left`, `inset` and its logical longhands, `transform` and `translate`

```ts
type Severity = 'error' | 'warning';
type Option = boolean | [boolean, { severity?: Severity }];

interface SecondaryOptions {
  'at-rules'?: { '@container'?: Option; '@media'?: Option };
  properties?: { [property: string]: Option };
  severity?: Severity;
}
```

```json
{
  "rules": {
    "defensive-css/no-fixed-sizes": [
      true,
      {
        "at-rules": { "@container": false },
        "properties": {
          "scroll-margin": [true, { "severity": "warning" }],
          "transform": true
        }
      }
    ]
  }
}
```

> [!NOTE]
> The `strict` preset turns on every property, and reports all but the sizes as warnings.

#### No Fixed Sizes Detection Logic

Each length in `px` is reported on its own, except zero. A function such as `calc()`, `clamp()`, `min()`, `max()` or `minmax()` counts as one length, and is reported only when everything in it is fixed, so `clamp(200px, 50%, 800px)` and `minmax(200px, auto)` pass. A fixed length beside a flexible function is still reported, such as the first `10px` in `margin: 10px calc(1rem + 1px)`.

A function with something the rule can't read, such as `calc(100px - var(--gap))`, is never reported.

#### No Fixed Sizes Examples

> [!NOTE]
> This rule does not resolve or validate the values of CSS custom properties. Values like `var(--width)` are treated as flexible since their actual values are not determined. Ensure your custom property definitions use relative units if they're used for sizing.

<details>
<summary>✅ Passing Examples</summary>

```css
/* Sizing with relative units */
.box {
  width: 50%;
  height: 100vh;
  font-size: 1.5rem;
}

/* Spacing with flexible units */
.card {
  margin: 2rem auto;
  padding: 1em 2em;
  gap: 1rem;
}

/* Grid with fractional units */
.grid {
  grid-template-columns: repeat(3, 1fr);
}

/* Functions with flexible units */
.responsive {
  width: clamp(200px, 50%, 800px);
  padding: calc(1rem + 2vw);
}

/* Media queries with relative units */
@media (min-width: 48rem) {
  .box {
    padding: 2rem;
  }
}

/* Zero values are allowed */
.reset {
  margin: 0;
  padding: 0px;
}

/* Custom properties */
.themed {
  width: var(--width);
  margin: var(--spacing, 1rem);
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
/* Fixed sizing */
.box {
  width: 500px;
  height: 300px;
  font-size: 16px;
}

/* Fixed spacing */
.card {
  margin: 20px;
  padding: 10px 15px;
  gap: 24px;
}

/* Grid with fixed values */
.grid {
  grid-template-columns: 100px 1fr 100px;
}

/* Functions with only px */
.fixed {
  width: clamp(200px, 400px, 800px);
  padding: calc(10px + 5px);
}

/* Media queries with px */
@media (min-width: 768px) {
  .box {
    padding: 2rem;
  }
}

/* Mixed units still fail if px is present */
.mixed {
  margin: 1rem 20px;
  line-height: 24px;
}
```

</details>

---

### No List Style None

> [!TIP]
> Problems reported by this rule can be fixed automatically with `--fix`. Set Stylelint's `disableFix: true` on the rule to turn fixing off.

In Safari, using `list-style: none` on `<ul>`, `<ol>`, or `<li>` elements removes list semantics from the accessibility tree, making the list invisible to VoiceOver users. Using `list-style-type: ""` (empty string) achieves the same visual result while preserving accessibility.

**Exception:** Lists inside `<nav>` elements maintain their semantics even with `list-style: none`, so this rule allows that pattern. Only the `nav` element counts, on the list or on an ancestor: `nav ul`, `nav > ul`, `nav div + ul`, and `nav { ul {} }`, which is `nav ul` once flat. A class or id such as `.nav` or `#main-nav` may be on any element, so it doesn't count, nor does a list beside a nav (`nav + ul`), one that contains a nav (`ul:has(nav)`), or one that may be elsewhere (`:is(nav, aside) ul`). In a selector list, every selector must be inside a nav.

In the `list-style` shorthand, `none` sets whichever of the marker type and image nothing else sets. So `list-style: none` and `list-style: none url(a.png)` remove the marker type and are reported, while `list-style: none disc` only removes the image and is allowed. The fix replaces just the `none` that sets the type.

**Enable this rule to:** Prevent `list-style: none` on lists outside of navigation, requiring the accessible `list-style-type: ""` approach instead.

```json
{
  "rules": {
    "defensive-css/no-list-style-none": true
  }
}
```

#### No List Style None Examples

<details>
<summary>✅ Passing Examples</summary>

```css
/* Recommended: Preserves semantics */
ul {
  list-style-type: '';
}

/* Exception: Lists inside nav elements retain semantics */
nav ul {
  list-style: none;
}

/* Other list-style values are fine */
ul {
  list-style: disc;
}

/* Here none sets the image, and disc the type */
ul {
  list-style: none disc;
}

/* Nested in a nav, as `nav ul` */
nav {
  ul {
    list-style: none;
  }
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
ul {
  list-style: none;
}

.menu ul {
  list-style: none;
}

ol.items {
  list-style: none;
}

:not(nav) ul {
  list-style: none;
}

/* A class may be on any element, not only a nav */
.nav ul {
  list-style: none;
}

/* Beside the nav, not inside it */
nav + ul {
  list-style: none;
}

/* Inside a condition */
ul {
  @media (min-width: 40em) {
    list-style: none;
  }
}
```

</details>

---

### No Mixed Vendor Prefixes

> [!NOTE]
> [Read more about this pattern in Defensive CSS](https://defensivecss.dev/tip/grouping-selectors)

Grouping vendor-prefixed selectors in a single rule can cause the entire rule to be invalid according to the [W3C selector specification](https://www.w3.org/TR/selectors/#grouping). For example, combining `-webkit-` and `-moz-` placeholder selectors will prevent either from working correctly.

**Enable this rule to:** Require vendor-prefixed selectors to be separated into individual rules, ensuring browser-specific styles apply correctly.

**Configuration:** The prefixes `-moz-`, `-ms-`, `-o-` and `-webkit-` are read from pseudo-classes and pseudo-elements only, so a class such as `.icon-ms-word` is never reported. A nested rule counts the prefixes of the rules it is in, because a browser that drops the parent drops the nested rule with it. Prefixes inside `:is()` and `:where()` are allowed, because those drop only the selectors a browser doesn't know. One prefix beside the standard selector, as in `::-moz-placeholder, ::placeholder`, is not reported. To disallow every prefix, use Stylelint's [`selector-no-vendor-prefix`](https://stylelint.io/user-guide/rules/selector-no-vendor-prefix/).

```json
{
  "rules": {
    "defensive-css/no-mixed-vendor-prefixes": true
  }
}
```

#### No Mixed Vendor Prefixes Examples

<details>
<summary>✅ Passing Examples</summary>

```css
input::-webkit-input-placeholder {
  color: #222;
}

input::-moz-placeholder {
  color: #222;
}

input:is(:-webkit-autofill, :-moz-autofill) {
  color: #222;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
input::-webkit-input-placeholder,
input::-moz-placeholder {
  color: #222;
}

input:not(:-webkit-autofill, :-moz-autofill) {
  color: #222;
}

input:-webkit-autofill {
  &:-moz-autofill {
    color: #222;
  }
}
```

</details>

---

### Require At Layer

CSS cascade layers (`@layer`) provide explicit control over specificity ordering, preventing unexpected style overrides in large codebases or design systems. Without layers, the cascade relies solely on source order and specificity, making it fragile and difficult to manage as styles scale. Putting component styles in a `@layer` ensures predictable cascade behavior and clearer style boundaries.

**Enable this rule to:** Require all styles to be in a `@layer` rule, optionally restricting to a set of supported layer names.

```json
{
  "rules": {
    "defensive-css/require-at-layer": true
  }
}
```

#### Require At Layer Options

**Configuration:** By default, this rule requires all styles to be inside any `@layer`. Use the `supportedLayerNames` option to restrict which layer names are allowed. Names are compared in full, so `@layer ds { @layer components {} }` is `ds.components`.

Each rule with styles outside a layer is reported on its selector, including nested rules. A `@layer` may be around the rule or inside it. An `@keyframes` needs a layer too, because layers also decide which keyframes of the same name win. A layer the rule can't know, such as `@layer #{$name}` or inside an SCSS mixin, is never reported.

```ts
interface SecondaryOptions {
  severity?: Severity;
  supportedLayerNames?: string | string[];
}
```

```json
{
  "rules": {
    "defensive-css/require-at-layer": [
      true,
      {
        "supportedLayerNames": ["ds.components", "ds.utilities"],
        "severity": "error"
      }
    ]
  }
}
```

#### Require At Layer Examples

<details>
<summary>✅ Passing Examples</summary>

```css
/* Any layer name (without supportedLayerNames) */
@layer components {
  div {
    color: red;
  }
}

/* A layer inside the rule */
div {
  @layer components {
    color: red;
  }
}

/* Supported layer name (with supportedLayerNames: ['ds.components']) */
@layer ds.components {
  div {
    color: red;
  }
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
/* Not wrapped in any @layer */
div {
  color: red;
}

/* Keyframes outside every layer */
@keyframes fade {
  from {
    opacity: 0;
  }
}

/* Unsupported layer name (with supportedLayerNames: ['ds.components']) */
@layer components {
  div {
    color: red;
  }
}
```

</details>

---

### Require Background Repeat

> [!NOTE]
> [Read more about this pattern in Defensive CSS](https://defensivecss.dev/tip/bg-repeat)

Background and mask images repeat by default when the container is larger than the image dimensions. On large screens, this can result in unintended tiling effects that break the design.

**Enable this rule to:** Require an explicit `background-repeat` or `mask-repeat` property whenever `background-image` or `mask-image` is used.

```json
{
  "rules": {
    "defensive-css/require-background-repeat": true
  }
}
```

#### Require Background Repeat Options

**Configuration:** By default, this rule validates both background and mask images. Use the `background-repeat` and `mask-repeat` options to control which properties are checked.

```ts
interface SecondaryOptions {
  'background-repeat'?: boolean | [boolean, { severity?: Severity }];
  'mask-repeat'?: boolean | [boolean, { severity?: Severity }];
}
```

```json
{
  "rules": {
    "defensive-css/require-background-repeat": [
      true,
      {
        "background-repeat": [true, { "severity": "error" }],
        "mask-repeat": false
      }
    ]
  }
}
```

#### Require Background Repeat Examples

<details>
<summary>✅ Passing Examples</summary>

```css
div {
  background: url('some-image.jpg') repeat black top center;
}

div {
  background: url('some-image.jpg') black top center;
  background-repeat: no-repeat;
}

div {
  mask: url('some-image.jpg') repeat top center;
}

div {
  mask: url('some-image.jpg') top center;
  mask-repeat: no-repeat;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
div {
  background: url('some-image.jpg') black top center;
}

div {
  background-image: url('some-image.jpg');
}

div {
  mask: url('some-image.jpg') top center;
}

div {
  mask-image: url('some-image.jpg');
}
```

</details>

---

### No Unsafe Clamp Font Size

> [!NOTE]
> [Read the research behind this rule](https://www.smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type/)

Using `clamp()` with viewport units for fluid font sizing can prevent text from scaling to 200% of its original size when users zoom to 500%, violating [WCAG Success Criterion 1.4.4 (Resize Text)](https://www.w3.org/WAI/WCAG21/Understanding/resize-text.html). The issue occurs because viewport units don't scale with browser zoom, the viewport stays the same size while everything else grows.

This rule enforces that the ratio between the min and max values in a `clamp()` font-size does not exceed 2.5. This threshold is mathematically derived: at 500% zoom, the browser scales the min by 5×, and WCAG requires at least 2× the original size. For the zoomed floor (5 × min) to always meet the target (2 × max), the ratio must satisfy max/min ≤ 2.5.

**Enable this rule to:** Guard against the most common WCAG 1.4.4 failure when using viewport-based fluid type.

**Configuration:** Each `clamp()` that sets the size in `font-size` or `font` is checked, including a `var()` fallback and one scaled in `calc()`, such as `calc(clamp(1rem, 5vw, 2rem) * 1.2)`. One that is only a part of the size, such as `calc(1rem + clamp(…))`, and the line height in `font` are not, because their ratio isn't the ratio of the font size.

```json
{
  "rules": {
    "defensive-css/no-unsafe-clamp-font-size": true
  }
}
```

#### No Unsafe Clamp Font Size Options

| Option               | Type                                  | Default | Description                                                                                                  |
| -------------------- | ------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| `maxRatio`           | `number`                              | `2.5`   | The maximum allowed ratio between clamp max and min values.                                                  |
| `reportUnresolvable` | `boolean \| [boolean, SeverityProps]` | `true`  | Report when the min/max ratio cannot be determined as written, because the units differ or a value needs calculating, such as `calc(1rem + 2px)`. A value that can't be known, such as `var()`, `env()`, a Sass variable or a custom function, is never reported. Can specify custom severity. |

```json
{
  "rules": {
    "defensive-css/no-unsafe-clamp-font-size": [
      true,
      { "maxRatio": 2.5, "reportUnresolvable": true, "severity": "error" }
    ]
  }
}
```

**Report unresolvable cases as warnings:**

```json
{
  "rules": {
    "defensive-css/no-unsafe-clamp-font-size": [
      true,
      { "reportUnresolvable": [true, { "severity": "warning" }] }
    ]
  }
}
```

#### No Unsafe Clamp Font Size Examples

<details>
<summary>✅ Passing Examples</summary>

```css
/* Safe ratio of 2.5 */
.title {
  font-size: clamp(10px, 5vw, 25px);
}

/* Safe ratio using rem */
.title {
  font-size: clamp(1rem, 2vw, 2.5rem);
}

/* calc-style preferred with viewport unit — safe ratio */
.title {
  font-size: clamp(1rem, 0.5rem + 2vw, 2.5rem);
}

/* var() functions — cannot verify ratio, benefit of the doubt */
.title {
  font-size: clamp(var(--min), 5vw, 25px);
}

/* Added to another size, so this ratio is not the font size's */
.title {
  font-size: calc(1rem + clamp(0rem, 2vw, 1rem));
}

/* No viewport unit in preferred — no risk */
.title {
  font-size: clamp(1rem, 50%, 3rem);
}

/* font shorthand with safe ratio */
.title {
  font:
    clamp(10px, 5vw, 25px) / 1.5 'Helvetica',
    sans-serif;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
/* Ratio of 5.0 — exceeds safe limit */
.title {
  font-size: clamp(10px, 5vw, 50px);
}

/* Ratio of 3.0 — the article's original failing example */
.title {
  font-size: clamp(16px, 4vw, 48px);
}

/* Ratio of 3.0 using rem */
.title {
  font-size: clamp(1rem, 2vw, 3rem);
}

/* Mixed units — cannot verify ratio */
.title {
  font-size: clamp(1rem, 5vw, 40px);
}

/* font shorthand with unsafe ratio */
.title {
  font:
    clamp(10px, 5vw, 50px) / 1.5 'Helvetica',
    sans-serif;
}
```

</details>

---

### No Unsafe Will-Change

> [!WARNING]
> "`will-change` is intended to be used as a last resort, in order to try to deal with existing performance problems. It should not be used to anticipate performance problems." ~ [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change)

The `will-change` CSS property hints to browsers about expected changes to an element, allowing them to optimize rendering ahead of time. However, misuse can cause serious performance issues: applying it to too many properties consumes excessive GPU memory, using it on non-composite properties provides no benefit, and applying it via the universal selector (`*`) forces GPU layers on every element, causing catastrophic performance degradation.

**Enable this rule to:** Prevent common `will-change` anti-patterns that harm performance rather than improve it.

```json
{
  "rules": {
    "defensive-css/no-unsafe-will-change": true
  }
}
```

#### No Unsafe Will-Change Options

**Configuration:** By default, this rule allows up to 2 properties. Each property the browser can't composite is reported on its own. A value the rule can't know, such as `var(--property)`, is never reported.

- `maxProperties` sets how many properties one declaration may list.
- `ignore` allows properties that aren't composited, as an exact name such as `"width"`, a regular expression such as `"/^margin/"`, or a `RegExp`. Names are compared in lowercase. An ignored property still counts toward `maxProperties`.

```ts
type Severity = 'error' | 'warning';

interface SecondaryOptions {
  ignore?: string | RegExp | (string | RegExp)[];
  maxProperties?: number;
  severity?: Severity;
}
```

```json
{
  "rules": {
    "defensive-css/no-unsafe-will-change": [
      true,
      {
        "maxProperties": 3,
        "ignore": ["width", "/^margin/"],
        "severity": "error"
      }
    ]
  }
}
```

#### No Unsafe Will-Change Examples

<details>
<summary>✅ Passing Examples</summary>

```css
/* Single composite property */
.card:hover {
  will-change: transform;
}

/* Two composite properties (at default limit) */
.modal {
  will-change: transform, opacity;
}

/* Composite property in pseudo-class */
.button:focus-visible {
  will-change: opacity;
}

/* With the ignore option set to ['width'] */
.element {
  will-change: transform, width;
}

/* The universal selector is not the element that is styled */
* > .card {
  will-change: transform;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
/* Universal selector - forces GPU layers on all elements */
* {
  will-change: transform;
}

/* Exceeds default maxProperties limit (3 > 2) */
.element {
  will-change: transform, opacity, filter;
}

/* Non-composite properties (trigger layout/paint) */
.box {
  will-change: width, height;
}

.positioned {
  will-change: top, left;
}

.spaced {
  will-change: margin, padding;
}

/* Mixed: exceeds limit AND contains non-composite property */
.card {
  will-change: transform, opacity, width, height;
}

/* Universal selector in descendant */
.container > * {
  will-change: opacity;
}

/* Pseudo-elements of every element */
*::before {
  will-change: opacity;
}
```

</details>

---

### No User Select None

Disabling text selection with `user-select: none` prevents users from copying content, interferes with screen reader text navigation, and breaks expected browser behavior. While there are legitimate use cases (e.g., drag handles, icon-only buttons), applying it broadly to text content harms usability and accessibility.

**Enable this rule to:** Disallow `user-select: none` usage, in any letter case and with any vendor prefix, such as `-webkit-user-select`. A value the plugin can't read, such as `var(--select)`, isn't reported.

```json
{
  "rules": {
    "defensive-css/no-user-select-none": true
  }
}
```

#### No User Select None Options

**`ignore`:** A selector pattern, or an array of them, to exclude from this rule. A plain string must equal the selector exactly, a string such as `"/^\\.icon-/"` or `"/^\\.icon-/i"` is a regular expression, and a JavaScript config can also pass a `RegExp`. These are the conventions of Stylelint's built-in rules.

Each pattern is compared with the **flat selector**, the one the compiled CSS and the browser's developer tools show, of the rule that holds the declaration. Nested CSS gives the same result as the same CSS written flat:

| You write | Compared as |
| :-- | :-- |
| `.drag-handle { user-select: none }` | `.drag-handle` |
| `.list { .drag-handle { user-select: none } }` | `.list .drag-handle` |
| `.drag-handle { &:active { user-select: none } }` | `.drag-handle:active` |
| `.drag-handle { .icon { user-select: none } }` | `.drag-handle .icon` |
| `.drag-handle { @media (pointer: coarse) { user-select: none } }` | `.drag-handle` |

So a plain string only fits a selector that is never nested and never has a state. Most configs want a regular expression. These recipes match the class `.drag-handle`:

| To ignore | Pattern | Matches | Doesn't match |
| :-- | :-- | :-- | :-- |
| Only that exact selector | `".drag-handle"` | `.drag-handle` | `.list .drag-handle`, `.drag-handle:active` |
| The element, wherever it's nested | `"/\\.drag-handle$/"` | `.drag-handle`, `.list .drag-handle` | `.drag-handle:active`, `.drag-handle .icon` |
| The element and its states | `"/\\.drag-handle(?![\\w-])[^\\s>+~]*$/"` | `.drag-handle:active`, `.drag-handle::before`, `.drag-handle.is-dragging` | `.drag-handle .icon` |
| The element and everything inside it | `"/\\.drag-handle(?![\\w-])/"` | `.drag-handle .icon`, `.list .drag-handle:active` | `.drag-handle-icon` |

The last recipe matches any selector that names the class, including `.item:not(.drag-handle)`, so check what it covers. Each recipe leaves out longer class names, such as `.drag-handle-icon`.

```json
{
  "rules": {
    "defensive-css/no-user-select-none": [
      true,
      {
        "ignore": ["/\\.drag-handle(?![\\w-])[^\\s>+~]*$/", "/^\\.icon-/"]
      }
    ]
  }
}
```

The fallbacks, where a flat selector isn't available:

- **A selector list** is ignored only when every selector in it matches, so `.a, .drag-handle` is still reported unless `.a` matches too.
- **A parent only a preprocessor can resolve**, such as the SCSS BEM suffix in `.card { &__handle {} }`, is compared as written: `&__handle`. A pattern such as `"/__handle$/"` matches both that and the compiled `.card__handle`.
- **A declaration with no selector to compare** is never ignored: one in a keyframe, such as `@keyframes drag { from {} }`, or in a rule only a preprocessor reads, such as a Less mixin `.no-select()` or an SCSS `%placeholder`. Use a `/* stylelint-disable-next-line defensive-css/no-user-select-none */` comment there.

#### No User Select None Examples

<details>
<summary>✅ Passing Examples</summary>

```css
.class {
  user-select: auto;
}

.class {
  user-select: text;
}

.class {
  user-select: all;
}

.class {
  user-select: contain;
}

/* With ignore option: [".drag-handle"] */
.drag-handle {
  user-select: none;
}

/* With ignore option: [".drag-handle"], a condition inside the rule */
.drag-handle {
  @media (pointer: coarse) {
    user-select: none;
  }
}

/* With ignore option: ["/\\.drag-handle$/"], compared as `.list .drag-handle` */
.list {
  .drag-handle {
    user-select: none;
  }
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
.class {
  user-select: none;
}

.class {
  -webkit-user-select: none;
}

.class {
  -moz-user-select: none;
}

/* Nested CSS is also flagged */
.parent {
  .child {
    user-select: none;
  }
}

/* With ignore option: [".drag-handle"], compared as `.drag-handle .icon` */
.drag-handle {
  .icon {
    user-select: none;
  }
}
```

</details>

---

### Require Custom Property Fallback

> [!NOTE]
> [Read more about this pattern in Defensive CSS](https://defensivecss.dev/tip/css-variable-fallback)

CSS custom properties (variables) can fail silently if undefined, potentially breaking layouts or causing visual issues. Providing fallback values ensures graceful degradation when variables are missing or invalid.

**Enable this rule to:** Require all `var()` functions to include a fallback value (e.g., `var(--color, #000)`), at any depth, such as `--b` in `var(--a, var(--b))`.

A `var()` in a custom property's own value, such as `--button-bg: var(--brand)`, isn't reported. If `--brand` isn't defined, `--button-bg` becomes invalid, so the fallback where it's used, as in `var(--button-bg, blue)`, applies, and that `var()` is checked. A `var()` in an SCSS variable, such as `$bg: var(--brand)`, is still reported, because Sass copies it wherever `$bg` is used, where this rule can't see it.

```json
{
  "rules": {
    "defensive-css/require-custom-property-fallback": true
  }
}
```

#### Require Custom Property Fallback Options

**Configuration:** By default, this rule validates all custom properties. Use the `ignore` option to exclude specific patterns, such as global design tokens or component-scoped variables. Each pattern is compared with the `var()` as `var(--name)`. A plain string must match exactly, a string such as `"/^\\.icon-/"` or `"/^\\.icon-/i"` is a regular expression, and a JavaScript config can also pass a `RegExp`. These are the conventions of Stylelint's built-in rules.

```ts
interface SecondaryOptions {
  ignore?: string | RegExp | (string | RegExp)[];
}
```

```json
{
  "rules": {
    "defensive-css/require-custom-property-fallback": [true, {
        "ignore": ["var(--exact-match)", "/^var\\(--ds-color-/"],
        "severity": "warning"
    }],
  }
}
```

#### Require Custom Property Fallback Examples

<details>
<summary>✅ Passing Examples</summary>

```css
div {
  color: var(--color-primary, #000);
}

/* A token defined from another, checked where it's used */
:root {
  --button-bg: var(--brand);
}

button {
  background: var(--button-bg, blue);
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
div {
  color: var(--color-primary);
}

/* The inner var() needs its own fallback */
div {
  color: var(--color-primary, var(--color-brand));
}
```

</details>

---

### Require Dynamic Viewport Height

On mobile browsers, the viewport height can change as the address bar and other UI elements collapse or expand during scrolling. Using static viewport units (`100vh` or `100vb`) can cause content to be cut off or create unexpected layout shifts, particularly on iOS Safari and Chrome mobile.

Dynamic viewport units (`100dvh`, `100dvb`) automatically adjust to the current viewport size, accounting for browser UI changes and providing a more reliable layout on mobile devices.

**Enable this rule to:** Flag usage of `100vh` and `100vb` on height-related properties and automatically fix them to use dynamic viewport units.

```json
{
  "rules": {
    "defensive-css/require-dynamic-viewport-height": true
  }
}
```

#### Require Dynamic Viewport Height Options

> [!TIP]
> Problems reported by this rule can be fixed automatically with `--fix`. Set Stylelint's `disableFix: true` on the rule to turn fixing off.

**Configuration:** By default, this rule validates `height`, `block-size`, `max-height`, and `max-block-size` properties. Use the `properties` option to customize which properties are checked and their severity level. A property without a severity of its own takes the rule's.

A static unit is allowed as a fallback when a later dynamic value overrides it wherever the unit is supported: in the same rule, or in another rule for the same selector, with or without `@supports`.

```ts
interface SecondaryOptions {
  properties?: {
    'block-size'?: boolean | [boolean, SeverityProps];
    height?: boolean | [boolean, SeverityProps];
    'max-block-size'?: boolean | [boolean, SeverityProps];
    'max-height'?: boolean | [boolean, SeverityProps];
    'min-block-size'?: boolean | [boolean, SeverityProps];
    'min-height'?: boolean | [boolean, SeverityProps];
  };
}
```

```json
{
  "rules": {
    "defensive-css/require-dynamic-viewport-height": [
      true,
      {
        "properties": {
          "height": [true, { "severity": "error" }],
          "min-height": true
        },
        "severity": "warning"
      }
    ]
  }
}
```

#### Require Dynamic Viewport Height Examples

<details>
<summary>✅ Passing Examples</summary>

```css
.hero {
  height: 100dvh;
}

.container {
  block-size: 100dvb;
}

.modal {
  max-height: 100dvh;
}

/* Small and large viewport units are also valid */
.element {
  height: 100svh;
  max-height: 100lvh;
}

/* Non-100 viewport units are allowed */
.partial {
  height: 50vh;
  max-height: 75vb;
}

/* min-height is not validated by default */
.flexible {
  min-height: 100vh;
}

/* Static fallbacks followed by a dynamic viewport unit are allowed */
.hero {
  height: 100vh;
  height: 100dvh;
}

/* Static fallbacks paired with an @supports block are allowed */
.banner {
  height: 100vh;
}

@supports (height: 100dvh) {
  .banner {
    height: 100dvh;
  }
}

/* Width properties are not affected */
.wide {
  width: 100vw;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
.hero {
  height: 100vh;
}

.container {
  block-size: 100vb;
}

.modal {
  max-height: 100vh;
}

.overlay {
  max-block-size: 100vb;
}

/* The static value comes last, so it always applies */
.late {
  height: 100dvh;
  height: 100vh;
}

/* The dynamic value applies only on wide screens */
.partly-covered {
  height: 100vh;

  @media (min-width: 40em) {
    height: 100dvh;
  }
}

/* Also flags usage in functions */
.calculated {
  height: calc(100vh - 20px);
}

.clamped {
  block-size: clamp(100vb, 50vb, 100vb);
}
```

</details>

---

### Require Flex Wrap

> [!NOTE]
> [Read more about this pattern in Defensive CSS](https://defensivecss.dev/tip/flex-wrap)

Flex containers do not wrap their children by default. When there isn't enough horizontal space, flex items will overflow rather than wrapping to a new line, potentially breaking layouts on smaller screens.

**Enable this rule to:** Require an explicit `flex-wrap` property (or `flex-flow` shorthand) for all flex containers, ensuring predictable wrapping behavior is defined.

```json
{
  "rules": {
    "defensive-css/require-flex-wrap": true
  }
}
```

#### Require Flex Wrap Examples

<details>
<summary>✅ Passing Examples</summary>

```css
div {
  display: flex;
  flex-wrap: wrap;
}

div {
  display: flex;
  flex-wrap: nowrap;
}

div {
  display: flex;
  flex-direction: row-reverse;
  flex-wrap: wrap-reverse;
}

div {
  display: flex;
  flex-flow: row wrap;
}

div {
  display: flex;
  flex-flow: row-reverse nowrap;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
div {
  display: flex;
}

div {
  display: flex;
  flex-direction: row;
}

div {
  display: flex;
  flex-flow: row;
}
```

</details>

---

### Require Focus Visible

The `:focus` pseudo-class shows focus indicators for both mouse clicks and keyboard navigation, which often leads developers to hide focus outlines entirely (creating accessibility issues). The `:focus-visible` pseudo-class only shows focus indicators when the user is navigating with a keyboard, providing a better user experience.

**Enable this rule to:** Require `:focus-visible` instead of `:focus` for better keyboard navigation UX.

**Configuration:** `:focus:not(:focus-visible)` is allowed, because it removes a focus style only where the browser wouldn't show one, including when nesting splits it, as in `.btn:not(:focus-visible) { &:focus {} }`. A nested selector is reported for each flat selector it gives, as Stylelint's own selector rules report it, so `.p, .q { & .b:focus {} }` is reported as `.p .b:focus` and `.q .b:focus`.

```json
{
  "rules": {
    "defensive-css/require-focus-visible": true
  }
}
```

#### Require Focus Visible Examples

<details>
<summary>✅ Passing Examples</summary>

```css
.btn:focus-visible {
  outline: 2px solid blue;
}

.modal:focus-within {
  border: 1px solid blue;
}

/* Intentional exclusion */
.input:not(:focus) {
  border: 1px solid gray;
}

/* The fallback for a focus style the browser wouldn't show */
.btn:focus:not(:focus-visible) {
  outline: none;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
.btn:focus {
  outline: 2px solid blue;
}

button:focus {
  outline: none;
}

.input:focus:hover {
  border-color: blue;
}

/* :focus-visible in another selector doesn't pair with :focus */
a:focus,
b:focus-visible {
  color: red;
}
```

</details>

---

### Require Forced Colors Focus

In [Forced Colors Mode](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors) (e.g., Windows High Contrast Mode), the browser overrides many CSS properties to ensure readability. Notably, `box-shadow` is completely removed. This means focus indicators that rely solely on `box-shadow`, a common pattern when `outline` has been set to `none` or `0` and translating designs from Figma, become invisible, breaking keyboard accessibility.

**Enable this rule to:** Detect when `:focus` or `:focus-visible` selectors remove the outline and use `box-shadow` as the only focus indicator, which is unsafe in Forced Colors Mode. A common fix is to use `outline: 2px solid transparent` which remains invisible by default but becomes visible in Forced Colors Mode.

```json
{
  "rules": {
    "defensive-css/require-forced-colors-focus": true
  }
}
```

#### Require Forced Colors Focus Detection Logic

This rule reports a `box-shadow` when **all** of the following are true:

1. The selector styles a focused element with `:focus` or `:focus-visible`, including inside `:is()` and `:where()`. `.btn:focus > .icon` and `.btn:focus::before` style something else.
2. The outline has no style or no width where the `box-shadow` applies, such as with `outline: none`, `outline: 0` or `outline: 2px blue`. The outline can be removed in the same rule, or by the parent of a nested rule such as `&:focus-visible`.
3. No `border` is set in the same rule, on any side. A `transparent` border counts as one, because Forced Colors Mode makes it visible. A color alone, such as `border-color: blue`, doesn't, because Forced Colors Mode replaces it, unless it's a system color such as `Highlight`.
4. The `box-shadow` can apply in Forced Colors Mode. One in `@media (forced-colors: none)` or `@media not (forced-colors: active)`, or on an element with `forced-color-adjust: none`, doesn't.

Each declaration is judged where it applies, so an outline or border set in `@media (forced-colors: active)` is enough, while one set only in `@media (min-width: 40em)` isn't.

The rule never reports an outline, border or condition it can't read, such as `outline: var(--outline)`, `inherit` or `revert`, or a rule with an SCSS `@include`, which may set the outline.

#### Require Forced Colors Focus Examples

<details>
<summary>✅ Passing Examples</summary>

```css
/* Transparent outline becomes visible in Forced Colors Mode */
.btn:focus-visible {
  outline: 2px solid transparent;
  box-shadow: 0 0 0 2px blue;
}

/* Visible outline alongside decorative box-shadow */
.btn:focus-visible {
  outline: 2px solid blue;
  box-shadow: 0 0 0 4px rgba(0, 0, 255, 0.3);
}

/* box-shadow without outline removal — default browser outline remains */
.btn:focus-visible {
  box-shadow: 0 0 0 2px blue;
}

/* outline removed but visible border present — borders survive FCM */
.btn:focus-visible {
  outline: none;
  border: 2px solid blue;
  box-shadow: 0 0 0 2px blue;
}

/* The outline is restored in Forced Colors Mode */
.btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px blue;

  @media (forced-colors: active) {
    outline: 2px solid;
  }
}

/* Inside forced-colors: none — outside FCM context */
@media (forced-colors: none) {
  .btn:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px blue;
  }
}

/* Nested CSS — parent removes outline, child restores it */
.btn {
  outline: none;

  &:focus-visible {
    outline: 2px solid transparent;
    box-shadow: 0 0 0 2px blue;
  }
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
/* outline: none with box-shadow as only focus indicator */
.btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px blue;
}

/* outline-width: 0 with box-shadow */
.btn:focus-visible {
  outline-width: 0;
  box-shadow: 0 0 0 2px blue;
}

/* Shorthand with 0 width — invisible even with style and color */
.btn:focus-visible {
  outline: 0 solid red;
  box-shadow: 0 0 0 2px blue;
}

/* Nested CSS — parent removes outline, focus uses only box-shadow */
.btn {
  outline: none;

  &:focus-visible {
    box-shadow: 0 0 0 2px blue;
  }
}

/* transparent border does not count as a visible FCM-safe indicator */
.btn:focus-visible {
  outline: none;
  border: 2px solid transparent;
  box-shadow: 0 0 0 2px blue;
}
```

</details>

---

### Require Grid Minmax

A grid column defined with a raw `1fr` will size to its content's intrinsic minimum, meaning a long word, a wide image, or an unbreakable string can force the track — and the entire grid — to overflow its container. Wrapping the value in `minmax(0, 1fr)` overrides that automatic minimum, allowing the track to shrink and preventing content blowouts.

**Enable this rule to:** Flag loose `1fr` values on `grid-template-columns` and `grid-auto-columns` and automatically fix them to `minmax(0, 1fr)`.

> [!NOTE]
> This rule only checks the `grid-template-columns` and `grid-auto-columns` properties. It does not lint the `grid`, `grid-template`, or other grid shorthand properties, where reliably isolating the column tracks from row tracks, area strings, and `auto-flow` keywords is ambiguous.

```json
{
  "rules": {
    "defensive-css/require-grid-minmax": true
  }
}
```

#### Require Grid Minmax Options

> [!TIP]
> Problems reported by this rule can be fixed automatically with `--fix`. Set Stylelint's `disableFix: true` on the rule to turn fixing off.

A `1fr` value already wrapped in `minmax()` or `fit-content()` is considered safe and is left untouched, even when it appears alongside a raw `1fr` in the same declaration. Each raw `1fr` is reported on its own, and the fix replaces them all.

**Configuration:** By default, this rule checks all selectors. Use the `ignore` option to exclude specific selectors. A plain string must match exactly, a string such as `"/^\\.icon-/"` or `"/^\\.icon-/i"` is a regular expression, and a JavaScript config can also pass a `RegExp`. These are the conventions of Stylelint's built-in rules.

Each pattern is compared with the flat selector of the rule that holds the declaration, as in [`no-user-select-none`](#no-user-select-none-options): `.page { .grid {} }` is compared as `.page .grid`, and `.grid { .child {} }` as `.grid .child`. A condition inside the rule, such as `.grid { @media … {} }`, is still compared as `.grid`. In a selector list, every selector must match. That section's recipes and fallbacks apply here too, such as `"/\\.grid$/"` for the element wherever it's nested.

```ts
interface SecondaryOptions {
  ignore?: string | RegExp | (string | RegExp)[];
}
```

```json
{
  "rules": {
    "defensive-css/require-grid-minmax": [true, {
        "ignore": [".legacy-layout", "/^\\.grid-/"],
        "severity": "warning"
    }]
  }
}
```

#### Require Grid Minmax Examples

<details>
<summary>✅ Passing Examples</summary>

```css
div {
  grid-template-columns: minmax(0, 1fr) 250px;
}

div {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

div {
  grid-auto-columns: minmax(0, 1fr);
}

/* fr units on non-column properties are not checked */
div {
  grid-template-rows: 1fr 250px;
}

/* the grid shorthand is not checked */
div {
  grid: 1fr / 1fr;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
div {
  grid-template-columns: 1fr 250px;
}

div {
  grid-template-columns: repeat(3, 1fr);
}

div {
  grid-auto-columns: 1fr;
}

/* the raw 1fr is flagged even alongside a protected minmax() */
div {
  grid-template-columns: minmax(0, 1fr) 1fr;
}
```

</details>

---

### Require Named Grid Lines

**Enable this rule to:** Require a named line, such as `[main]`, before every grid track in `grid-template-columns`, `grid-template-rows`, and the `grid` and `grid-template` shorthands.

Each track without a name is reported on its own. Tracks in `repeat()` are judged as if they were written out, so every copy needs its names.

The rule doesn't report:

- `none`, `subgrid` and implicit tracks, such as `grid-auto-rows` or the sizes beside `auto-flow`, which can't have names of this kind.
- A row that follows an area in a shorthand, such as `"header" 40px`, because the area names its lines. The columns still need names.
- A value it can't read, such as `var(--columns)`, or a track right after one.

```json
{
  "rules": {
    "defensive-css/require-named-grid-lines": true
  }
}
```

#### Require Named Grid Lines Options

**Configuration:** By default, this rule validates both row and column lines. Use the `columns` and `rows` options to control which axes are checked.

```ts
interface SecondaryOptions {
  columns?: boolean | [boolean, { severity?: Severity }];
  rows?: boolean | [boolean, { severity?: Severity }];
}
```

```json
{
  "rules": {
    "defensive-css/require-named-grid-lines": [
      true,
      {
        "columns": [true, { "severity": "error" }],
        "rows": [true, { "severity": "warning" }]
      }
    ]
  }
}
```

#### Require Named Grid Lines Examples

<details>
<summary>✅ Passing Examples</summary>

```css
div {
  grid-template-columns: [c-a] 1fr [c-b] 1fr;
}

div {
  grid-template-rows: [r-a] 1fr [r-b] 2fr;
}

div {
  grid-template-columns: [a] [b] 1fr [c] 2fr;
}

div {
  grid-template-columns: repeat(auto-fit, [line-a line-b] 300px);
}

div {
  grid-template-rows: repeat(auto-fill, [r1 r2] 100px);
}

div {
  grid: [r-a] 1fr / [c-a] 1fr [c-b] 2fr;
}

div {
  grid-template-columns: repeat(auto-fit, [a]300px);
}

div {
  grid-template:
    "header header" 40px
    "main aside" 1fr
    / [main] 1fr [aside] 200px;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
div {
  grid-template-columns: 1fr 1fr;
}

div {
  grid-template-rows: 1fr 1fr;
}

div {
  grid-template-columns: repeat(3, 1fr);
}

div {
  grid-template-rows: repeat(3, 1fr);
}

div {
  grid: auto / 1fr 1fr;
}

div {
  grid: repeat(3, 1fr) / auto;
}

div {
  grid-template-columns: 1fr [after] 1fr;
}

/* The second track of each copy has no name */
div {
  grid-template-columns: repeat(2, [a] 1fr 2fr);
}

/* The first copy has no name before its track */
div {
  grid-template-columns: repeat(2, 1fr [a]);
}

div {
  grid-template: 1fr / [a] 1fr;
}
```

</details>

---

### Require Overscroll Behavior

> [!NOTE]
> [Read more about this pattern in Defensive CSS](https://defensivecss.dev/tip/scroll-chain)

Scroll chaining occurs when a scrollable element reaches its scroll boundary and the scroll continues to the parent container. This commonly happens in modals where scrolling past the end causes the background content to scroll, creating a disorienting user experience.

**Enable this rule to:** Require an `overscroll-behavior` property for all scrollable containers (`overflow: auto` or `overflow: scroll`), preventing unintended scroll chaining.

```json
{
  "rules": {
    "defensive-css/require-overscroll-behavior": true
  }
}
```

#### Require Overscroll Behavior Options

**Configuration:** By default, this rule validates both horizontal and vertical overflow. Use the `x` and `y` options to control which axes are checked.

```ts
interface SecondaryOptions {
  x?: boolean | [boolean, { severity?: Severity }];
  y?: boolean | [boolean, { severity?: Severity }];
}
```

```json
{
  "rules": {
    "defensive-css/require-overscroll-behavior": [
      true,
      {
        "x": [true, { "severity": "warning" }],
        "y": [true, { "severity": "error" }]
      }
    ]
  }
}
```

#### Require Overscroll Behavior Examples

<details>
<summary>✅ Passing Examples</summary>

```css
div {
  overflow-x: auto;
  overscroll-behavior-x: contain;
}

div {
  overflow: hidden scroll;
  overscroll-behavior: contain;
}

div {
  overflow: hidden; /* No overscroll-behavior is needed in the case of hidden */
}

div {
  overflow-block: auto;
  overscroll-behavior: none;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
div {
  overflow-x: auto;
}

div {
  overflow: hidden scroll;
}

div {
  overflow-block: auto;
}
```

</details>

---

### Require Prefers Reduced Motion

> [!TIP]
> [Read more about prefers-reduced-motion on MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)

Some users experience motion sickness or vestibular disorders that make animations uncomfortable or even nauseating. The `prefers-reduced-motion` media query allows users to request minimal animation. Respecting this preference is crucial for accessibility.

**Enable this rule to:** Require motion to respect the preference, in either direction:

- **Opt in:** set motion only in `@media (prefers-reduced-motion: no-preference)`, or an equivalent such as `not (prefers-reduced-motion: reduce)`. This is the safer choice, because nothing moves unless it's allowed to.
- **Opt out:** turn motion off in `@media (prefers-reduced-motion: reduce)`.

```json
{
  "rules": {
    "defensive-css/require-prefers-reduced-motion": true
  }
}
```

#### Require Prefers Reduced Motion Detection Logic

Motion is reported wherever it can apply for someone who prefers reduced motion:

- Each animation with a duration in `animation` or `animation-duration`
- Each property a `transition` with a duration can move, such as `transform`, or every property when it names none. `transition-property` and `transition-duration` for the same selector are judged together.
- `fixed` in `background` or `background-attachment`
- `scroll-behavior: smooth`
- `view-transition-name`, and `navigation: auto` in `@view-transition`

Motion counts as turned off when a later declaration in the same rule, or in another rule in the same file for the same selector, replaces it, such as `transition: none`, or gives it a duration of 1ms or less. An `!important` reset for every element, such as `* {}`, counts too. It must cover everywhere the motion applies, so one limited to `(min-width: 40em)` isn't enough.

A transition of a color, `opacity` or `filter` moves nothing, so it needs no guard. Neither does a property that switches at once, such as `visibility` or `display`.

The rule never reports a value it can't read, such as `transition: var(--transition)`, or a transition of a custom property, which may drive anything. What is certain beside it is still reported, such as `transform` in `transition: transform 1s var(--easing)`.

#### Require Prefers Reduced Motion Examples

<details>
<summary>✅ Passing Examples</summary>

```css
@media (prefers-reduced-motion: no-preference) {
  .box {
    transition: transform 0.3s;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .box {
    animation: slide 1s ease;
  }
}

/* Turning motion off is allowed */
.box {
  transition: transform 0.3s;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

/* Instant transitions are allowed */
.box {
  transition: transform 0s;
}

/* Transitions that move nothing are allowed */
.box {
  transition:
    opacity 0.3s,
    visibility 0.3s;
}

/* No animation is allowed */
.box {
  animation: none;
}

@media not (prefers-reduced-motion: reduce) {
  .box {
    transition: transform 0s;
  }
}

/* Nested media queries */
@media (prefers-reduced-motion: no-preference) {
  @media (min-width: 768px) {
    .box {
      transition: transform 0.3s;
    }
  }
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
.box {
  transition: transform 0.3s;
}

.box {
  animation: slide 1s ease;
}

.box {
  animation-duration: 0.5s;
}

.box {
  transition-property: transform;
  transition-duration: 0.3s;
}

/* A shorter transition still moves */
.box {
  transition: transform 0.3s;

  @media (prefers-reduced-motion: reduce) {
    transition: transform 0.1s;
  }
}

/* Media query without prefers-reduced-motion */
@media (min-width: 768px) {
  .box {
    transition: transform 0.3s;
  }
}
```

</details>

---

### Require Pure Selectors

Element selectors (e.g., `div`, `input`, `section`) couple styles directly to HTML structure, making stylesheets fragile when markup changes. Pure selectors — classes, IDs, and pseudo-classes — keep styles decoupled from the DOM, resulting in more maintainable and portable CSS.

**Enable this rule to:** Require selectors to target classes or IDs rather than HTML element tags, preventing structural coupling between styles and markup.

```json
{
  "rules": {
    "defensive-css/require-pure-selectors": true
  }
}
```

#### Require Pure Selectors Options

**Configuration:** This rule rejects selectors that are entirely element-based, and requires at least one class or ID when element tags are present. Use `ignoreElements` to allowlist specific tags (e.g., `*`, `html`, `body`), matched in any letter case, and `ignoreAttributeModifiers` to permit element tags that have an attached attribute selector (e.g., `input[type="text"]`). An element on its own is still reported, nested or not, so `button` in `button { &[disabled] {} }` is reported, as it is in `button {} button[disabled] {}`.

> [!NOTE]
> To reject any element tag, even beside a class or ID (e.g., `.card button`), use Stylelint's built-in [`selector-max-type`](https://stylelint.io/user-guide/rules/selector-max-type/) set to `0`, with its `ignoreTypes` option to allowlist tags. This rule's former `strict` option did the same, and was removed in v3, along with the deprecated `ignoreAttributeSelectors`, which `ignoreAttributeModifiers` replaced.

```ts
interface SecondaryOptions {
  ignoreAttributeModifiers?: boolean;
  ignoreElements?: string | string[];
  severity?: Severity;
}
```

```json
{
  "rules": {
    "defensive-css/require-pure-selectors": [
      true,
      {
        "ignoreElements": ["html", "*"],
        "ignoreAttributeModifiers": true,
        "severity": "error"
      }
    ]
  }
}
```

#### Require Pure Selectors Examples

<details>
<summary>✅ Passing Examples</summary>

```css
/* Standard class selector */
.card {
  color: red;
}

/* Class-to-class relationship (flat specificity) */
.nav-item .link {
  color: red;
}

/* A class beside an element tag is allowed */
.card button {
  color: red;
}

/* ID selector */
#header {
  color: red;
}

/* Attribute on a class (no tag dependency) */
.button[disabled] {
  opacity: 0.5;
}

/* Class with pseudo-class */
.btn:hover {
  color: blue;
}

/* Class with pseudo-element */
.card::before {
  content: '';
}

/* Pseudo-class only */
:root {
  --color: red;
}

/* Child combinator with pure selectors */
.input-group > .input-field {
  width: 100%;
}

/* Nested class selectors */
.card {
  .btn {
    background: yellow;
  }
}

/* A nested tag inside a class, like .card span */
.card {
  span {
    color: red;
  }
}

/* With ignoreElements: ['html', 'body'] */
html {
  font-size: 16px;
}
body {
  margin: 0;
}

/* With ignoreAttributeModifiers: true */
input[type='text'] {
  border: 1px solid;
}
button[disabled] {
  opacity: 0.5;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
/* Standalone element selector (global pollution) */
div {
  color: red;
}

/* Direct child element selector (markup fragility) */
ul > li {
  margin: 0;
}

/* Base element */
input {
  border: 1px solid;
}

/* Universal selector */
* {
  box-sizing: border-box;
}

/* Element with pseudo-class */
button:active {
  color: red;
}

/* Mixed pure and impure in selector list */
.btn,
button {
  color: red;
}

/* Deeply nested tag selectors */
header nav ul li a {
  text-decoration: none;
}

/* Nested tag inside a tag */
div {
  span {
    color: red;
  }
}
```

</details>

---

### Require Scrollbar Gutter

> [!NOTE]
> [Read more about this pattern in Defensive CSS](https://defensivecss.dev/tip/scrollbar-gutter)

When content grows and triggers a scrollbar, the sudden appearance of the scrollbar causes a layout shift as content reflows to accommodate it. This creates a jarring visual jump, especially in dynamic interfaces where content changes frequently.

**Enable this rule to:** Require a `scrollbar-gutter` property for all scrollable containers, reserving space for the scrollbar and preventing layout shifts.

```json
{
  "rules": {
    "defensive-css/require-scrollbar-gutter": true
  }
}
```

#### Require Scrollbar Gutter Options

**Configuration:** This rule checks vertical overflow, because `scrollbar-gutter` only reserves space for the vertical scrollbar. Horizontal overflow, such as `overflow-x: auto`, isn't reported. Use the `y` option to turn the check off or give it its own severity.

```ts
interface SecondaryOptions {
  y?: boolean | [boolean, { severity?: Severity }];
}
```

```json
{
  "rules": {
    "defensive-css/require-scrollbar-gutter": [
      true,
      {
        "y": [true, { "severity": "warning" }]
      }
    ]
  }
}
```

#### Require Scrollbar Gutter Examples

<details>
<summary>✅ Passing Examples</summary>

```css
div {
  overflow-y: auto;
  scrollbar-gutter: auto;
}

div {
  overflow: hidden scroll;
  scrollbar-gutter: stable;
}

div {
  overflow: hidden; /* No scrollbar-gutter is needed in the case of hidden */
}

div {
  overflow-x: auto; /* scrollbar-gutter doesn't affect a horizontal scrollbar */
}

div {
  overflow-block: auto;
  scrollbar-gutter: stable both-edges;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
div {
  overflow-y: auto;
}

div {
  overflow: hidden scroll;
}

div {
  overflow-block: auto;
}
```

</details>

---

### Require System Font Fallback

Custom or non-standard fonts can fail to load due to network issues, font licensing, or missing system installations. Without a proper fallback, users may see invisible text (FOIT) or a jarring font swap (FOUT). Including a web-safe or CSS system font fallback ensures text remains readable under all conditions.

**Enable this rule to:** Require `font` and `font-family` declarations to include a web-safe font or a generic font family as a fallback.

```json
{
  "rules": {
    "defensive-css/require-system-font-fallback": true
  }
}
```

#### Require System Font Fallback Options

**Configuration:** This rule accepts either a web-safe font (e.g., `Arial`, `Georgia`) or a generic font family (e.g., `sans-serif`, `monospace`) as a valid fallback, in any letter case. Use the `ignore` option to exclude font families such as design tokens.

> [!NOTE]
> To require a generic font family specifically, where a web-safe font alone isn't enough, use Stylelint's built-in [`font-family-no-missing-generic-family-keyword`](https://stylelint.io/user-guide/rules/font-family-no-missing-generic-family-keyword/). This rule's former `strict` option did the same, and was removed in v3.
>
> CSS global keywords (`inherit`, `initial`, `unset`, `revert`, `revert-layer`) are always accepted since they delegate font resolution to the cascade. A family from `var()` or a preprocessor variable is never reported, since it may hold the fallback.

```ts
interface SecondaryOptions {
  ignore?: string | RegExp | (string | RegExp)[];
}
```

**Ignore patterns:** Exclude specific font families from being flagged. Each pattern is compared with the family name without its quotes, so `"Exact Font"` matches both `"Exact Font"` and `'Exact Font'`. A plain string must match exactly, a string such as `"/^\\.icon-/"` or `"/^\\.icon-/i"` is a regular expression, and a JavaScript config can also pass a `RegExp`. These are the conventions of Stylelint's built-in rules.

```json
{
  "rules": {
    "defensive-css/require-system-font-fallback": [
      true,
      {
        "ignore": ["Exact Font", "/^Brand /"]
      }
    ]
  }
}
```

#### Require System Font Fallback Examples

<details>
<summary>✅ Passing Examples</summary>

```css
/* Web-safe font alone */
.heading {
  font-family: Arial;
}

/* Generic font family as fallback */
.heading {
  font-family: 'Fira Sans', sans-serif;
}

/* System font keyword in font shorthand */
.heading {
  font: caption;
}

/* Newer generic families */
.heading {
  font-family: 'Custom Font', ui-sans-serif;
}

/* CSS global keywords are always accepted */
.heading {
  font-family: inherit;
}
```

</details>

<details>
<summary>❌ Failing Examples</summary>

```css
/* No fallback at all */
.heading {
  font-family: 'Fira Sans';
}

/* Quoted generic names are treated as custom families */
.heading {
  font-family: 'sans-serif';
}

/* Multiple custom fonts with no fallback */
.heading {
  font-family: 'Custom Font', 'Another Font';
}
```

</details>

## Troubleshooting

### Third-Party False Positives

If you're getting warnings for properties you don't control (e.g., from third-party libraries), you can disable the rule for specific files in your Stylelint config file using the `overrides` property.

```json
{
  "overrides": [
    {
      "files": ["vendor/**/*.css"],
      "rules": {
        "defensive-css/no-mixed-vendor-prefixes": null
      }
    }
  ]
}
```

### Ignoring Specific Patterns

As an escape hatch, use Stylelint's built-in `disable` comments to bypass specific rules:

```css
div {
  /* stylelint-disable-next-line defensive-css/require-background-repeat */
  background: url(./some-image.jpg);
}
```
