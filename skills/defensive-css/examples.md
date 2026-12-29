# Examples

Generated from each rule's page. ❌ is reported and ✅ passes, with the rule set to `true`.

## no-accidental-hover

❌ Failing:

```css
.btn:hover {
  color: black;
}

/* A media query, but not one about hovering */
@media (min-width: 40rem) {
  .card:hover {
    color: black;
  }
}

/* The print query doesn't ask for hover */
@media (hover: hover), print {
  .link:hover {
    color: black;
  }
}

/* The guard covers the color, but not the background */
.tab:hover {
  background: white;

  @media (hover: hover) {
    color: black;
  }
}
```

✅ Passing:

```css
@media (hover: hover) {
  .btn:hover {
    color: black;
  }
}

/* The guard can live inside the rule */
.card:hover {
  @media (hover: hover) {
    color: black;
  }
}

/* Any input that can hover counts */
@media (any-hover: hover) {
  .link:hover {
    color: black;
  }
}

/* So does saying the same thing backwards */
@media not (hover: none) {
  .tab:hover {
    color: black;
  }
}

/* This styles the button when it isn't hovered */
.btn:not(:hover) {
  color: gray;
}
```

## no-concatenated-unit

❌ Failing:

```css
.box {
  width: var(--size) px;
}

.bar {
  width: var(--progress, 50) %;
}

.arrow {
  transform: rotate(var(--angle) deg);
}

/* The unit has to go inside the calculation */
.wide {
  width: calc(var(--size) * 2) px;
}

/* Nothing breaks here, but everything that uses --gutter does */
.grid {
  --gutter: var(--space) rem;
}
```

✅ Passing:

```css
.box {
  width: calc(var(--size) * 1px);
}

.bar {
  width: calc(var(--progress, 50) * 1%);
}

.arrow {
  transform: rotate(calc(var(--angle) * 1deg));
}

.wide {
  width: calc(var(--size) * 2px);
}

/* Or keep the unit in the property from the start */
.card {
  --padding: 1rem;

  padding: var(--padding, 1rem);
}
```

## no-cyclic-custom-property

❌ Failing:

```css
/* The 1rem is lost too */
.button {
  --size: var(--size, 1rem);
}

/* This doesn't add to the parent's value */
.nested {
  --depth: calc(var(--depth) + 1);
}

/* Each needs the other */
.card {
  --gap: var(--space);
  --space: var(--gap, 1rem);
}

/* If --brand is missing, --color needs itself */
.link {
  --color: var(--brand, var(--color));
}
```

✅ Passing:

```css
/* One name for what comes in, another for what we use */
.button {
  --button-size: var(--size, 1rem);

  width: var(--button-size);
}

/* Or put the default where it's used */
.avatar {
  width: var(--size, 1rem);
}

/* The value from :root is finished by the time .card inherits it */
:root {
  --space: var(--gap, 1rem);
}

.card {
  --gap: var(--space);
}
```

## no-fixed-root-font-size

❌ Failing:

```css
html {
  font-size: 16px;
}

/* Points, centimeters and the rest are just as fixed */
:root {
  font: 12pt / 1.5 sans-serif;
}

/* Fluid, but it follows the screen and not the reader */
html.fluid {
  font-size: clamp(14px, 1vw, 18px);
}

@media (min-width: 60em) {
  html {
    font-size: 18px;
  }
}
```

✅ Passing:

```css
html {
  font-size: 100%;
}

/* A little larger than the default, whatever the default is */
:root {
  font-size: 112.5%;
}

/* Part of it follows the reader, and that's enough for this rule */
html.fluid {
  font-size: calc(100% + 0.25vw);
}

/* Paper doesn't have a font size setting */
@media print {
  html {
    font-size: 12pt;
  }
}
```

## no-fixed-sizes

❌ Failing:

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

✅ Passing:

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

## no-hidden-caret

❌ Failing:

```css
.search {
  caret-color: transparent;
}

/* Just as invisible, however it's written */
.comment {
  caret-color: rgb(0 0 0 / 0%);
}

/* Someone can still type in the first one */
.email,
.email:disabled {
  caret-color: transparent;
}
```

✅ Passing:

```css
.search {
  caret-color: auto;
}

/* Add some color. It only has to be visible. */
.comment {
  caret-color: rebeccapurple;
}

/* Nobody types in these */
.email:disabled,
.email[readonly] {
  caret-color: transparent;
}
```

## no-list-style-none

❌ Failing:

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

✅ Passing:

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

## no-mixed-vendor-prefixes

❌ Failing:

```css
.input::-webkit-input-placeholder,
.input::-moz-placeholder {
  color: #222;
}

/* One unknown selector inside :not() drops the rule too */
.field:not(:-webkit-autofill, :-moz-autofill) {
  color: #222;
}

/* A browser that drops the parent drops what's nested in it */
.search:-webkit-autofill {
  &:-moz-autofill {
    color: #222;
  }
}
```

✅ Passing:

```css
.input::-webkit-input-placeholder {
  color: #222;
}

.input::-moz-placeholder {
  color: #222;
}

/* :is() and :where() skip only the selectors a browser doesn't know */
.field:is(:-webkit-autofill, :-moz-autofill) {
  color: #222;
}

/* A class can be called whatever it likes */
.icon-ms-word,
.icon-o-ring {
  color: #222;
}
```

## no-unsafe-fluid-font-size

❌ Failing:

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

✅ Passing:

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

## no-unsafe-will-change

❌ Failing:

```css
/* Every. Single. Element. */
* {
  will-change: transform;
}

.list > * {
  will-change: opacity;
}

/* One more than the default limit */
.modal {
  will-change: transform, opacity, filter;
}

/* These need a new layout, so the GPU can't help */
.drawer {
  will-change: width, height;
}
```

✅ Passing:

```css
.card {
  will-change: transform;
}

.modal {
  will-change: transform, opacity;
}

/* The universal selector isn't what's being styled here */
* > .card {
  will-change: transform;
}

.toast {
  will-change: auto;
}
```

## no-user-select-none

❌ Failing:

```css
.card {
  user-select: none;
}

/* Prefixes count too */
.banner {
  -webkit-user-select: none;
}

.article {
  .quote {
    user-select: none;
  }
}
```

✅ Passing:

```css
.card {
  user-select: auto;
}

.article {
  user-select: text;
}

/* One click selects the whole thing. Lovely for code snippets. */
.snippet {
  user-select: all;
}
```

## require-at-layer

❌ Failing:

```css
.card {
  color: black;
}

/* Layers decide which keyframes win too */
@keyframes fade {
  from {
    opacity: 0;
  }
}
```

✅ Passing:

```css
@layer components {
  .card {
    color: black;
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }
}

/* A layer inside the rule works just as well */
.badge {
  @layer components {
    color: black;
  }
}
```

## require-background-repeat

❌ Failing:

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

✅ Passing:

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

## require-contain-intrinsic-size

❌ Failing:

```css
.section {
  content-visibility: auto;
}

/* An automatic height is zero while the content is skipped */
.comments {
  content-visibility: auto;
  height: auto;
}

/* The width is saved, but the page still grows */
.product {
  content-visibility: auto;
  contain-intrinsic-width: 20rem;
}
```

✅ Passing:

```css
.section {
  content-visibility: auto;
  contain-intrinsic-size: auto 40rem;
}

/* A height works too */
.row {
  content-visibility: auto;
  height: 3rem;
}

.product {
  content-visibility: auto;
  min-height: 20rem;
}

/* So does a ratio, since it turns the width into a height */
.video {
  content-visibility: auto;
  aspect-ratio: 16 / 9;
}

/* Saving nothing is fine too, when we choose it */
.footnotes {
  content-visibility: auto;
  contain-intrinsic-size: none;
}
```

## require-content-alt

❌ Failing:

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

✅ Passing:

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

## require-custom-property-fallback

❌ Failing:

```css
.card {
  color: var(--color-primary);
}

/* The fallback needs a fallback */
.banner {
  color: var(--color-primary, var(--color-brand));
}
```

✅ Passing:

```css
.card {
  color: var(--color-primary, #000);
}

.banner {
  color: var(--color-primary, var(--color-brand, #000));
}

/* One token defined by another is checked where it's used */
:root {
  --button-background: var(--brand);
}

.button {
  background: var(--button-background, blue);
}
```

## require-dynamic-viewport-height

❌ Failing:

```css
.hero {
  height: 100vh;
}

.panel {
  block-size: 100vb;
}

.content {
  height: calc(100vh - 4rem);
}

/* The static unit comes last, so it always wins */
.late {
  height: 100dvh;
  height: 100vh;
}

/* Narrow screens are left with 100vh, and that's where we need it most */
.wide {
  height: 100vh;

  @media (min-width: 40rem) {
    height: 100dvh;
  }
}
```

✅ Passing:

```css
.hero {
  height: 100dvh;
}

/* Small and large viewport units are a choice too */
.panel {
  height: 100svh;
}

/* A fallback for older browsers */
.content {
  height: 100vh;
  height: 100dvh;
}

/* The same fallback, with @supports */
.banner {
  height: 100vh;
}

@supports (height: 100dvh) {
  .banner {
    height: 100dvh;
  }
}

/* Only a full viewport height is checked */
.half {
  height: 50vh;
}
```

## require-field-sizing-limits

❌ Failing:

```css
textarea {
  field-sizing: content;
}

/* A long value still runs off the page */
.search {
  field-sizing: content;
  min-width: 10ch;
}

/* An empty field is still tiny */
.tag {
  field-sizing: content;
  max-width: 100%;
}

/* The height has limits, but the width doesn't */
.comment {
  field-sizing: content;
  min-height: 3lh;
  max-height: 10lh;
}
```

✅ Passing:

```css
/* As wide as its container, and as tall as its text */
textarea {
  field-sizing: content;
  width: 100%;
}

.search {
  field-sizing: content;
  min-width: 10ch;
  max-width: 100%;
}

/* No limits is fine too, when we choose it */
.code {
  field-sizing: content;
  min-width: 0;
  max-width: none;
}

/* The width comes from the parent rule */
.comment {
  width: 100%;

  &.comment--auto {
    field-sizing: content;
  }
}
```

## require-flex-wrap

❌ Failing:

```css
.card {
  display: flex;
}

/* A direction, but nothing about wrapping */
.toolbar {
  display: flex;
  flex-flow: row;
}

/* Below 40rem, nothing wraps */
.gallery {
  display: flex;

  @media (min-width: 40rem) {
    flex-wrap: wrap;
  }
}

/* That's the wrapping of .item, not of .list */
.list {
  display: flex;

  .item {
    flex-wrap: wrap;
  }
}
```

✅ Passing:

```css
.card {
  display: flex;
  flex-wrap: wrap;
}

.toolbar {
  display: flex;
  flex-flow: row wrap;
}

/* Not wrapping is fine, as long as it's a decision */
.pagination {
  display: flex;
  flex-wrap: nowrap;
}

/* A column grows downward, so there's nothing to wrap */
.stack {
  display: flex;
  flex-direction: column;
}
```

## require-focus-visible

❌ Failing:

```css
.btn:focus {
  outline: 2px solid blue;
}

.link:focus {
  outline: none;
}

/* The second selector doesn't help the first */
.tab:focus,
.menu:focus-visible {
  outline: 2px solid blue;
}
```

✅ Passing:

```css
.btn:focus-visible {
  outline: 2px solid blue;
}

.form:focus-within {
  border: 1px solid blue;
}

/* This styles the input when it isn't focused */
.input:not(:focus) {
  border: 1px solid gray;
}

/* Removes focus styles only where the browser wouldn't show them */
.link:focus:not(:focus-visible) {
  outline: none;
}
```

## require-forced-colors-focus

❌ Failing:

```css
.btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px blue;
}

/* No width is still no outline */
.link:focus-visible {
  outline: 0 solid red;
  box-shadow: 0 0 0 2px blue;
}

/* The parent removes the outline for its focus styles too */
.tab {
  outline: none;

  &:focus-visible {
    box-shadow: 0 0 0 2px blue;
  }
}

/* Forced Colors Mode replaces this color, so nothing changes on focus */
.input:focus-visible {
  outline: none;
  border-color: blue;
  box-shadow: 0 0 0 2px blue;
}
```

✅ Passing:

```css
/* Invisible, until it's needed */
.btn:focus-visible {
  outline: 2px solid transparent;
  box-shadow: 0 0 0 2px blue;
}

/* The browser's own outline is still here */
.link:focus-visible {
  box-shadow: 0 0 0 2px blue;
}

/* A border survives Forced Colors Mode */
.input:focus-visible {
  outline: none;
  border: 2px solid blue;
  box-shadow: 0 0 0 2px blue;
}

/* The outline comes back when it matters */
.tab:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px blue;

  @media (forced-colors: active) {
    outline: 2px solid;
  }
}
```

## require-forced-colors-mask

❌ Failing:

```css
.search-icon {
  mask: url("search.svg") center / contain no-repeat;
  background-color: currentColor;
}

/* A gradient is removed entirely */
.logo {
  mask: url("logo.svg");
  background: linear-gradient(rebeccapurple, hotpink);
}

/* The system color only helps on a wide screen */
.menu-icon {
  mask: url("menu.svg");
  background-color: rebeccapurple;

  @media (width > 40em) {
    background-color: CanvasText;
  }
}
```

✅ Passing:

```css
/* Any color we like, and one of theirs when it matters */
.search-icon {
  mask: url("search.svg") center / contain no-repeat;
  background-color: currentColor;

  @media (forced-colors: active) {
    background-color: CanvasText;
  }
}

/* A system color all the time works too */
.close-icon {
  mask: url("close.svg");
  background-color: ButtonText;
}

/* These colors mean something, so we keep them */
.brand-logo {
  mask: url("logo.svg");
  background: linear-gradient(rebeccapurple, hotpink);
  forced-color-adjust: none;
}

/* A fade has no shape to lose */
.teaser {
  mask: linear-gradient(black, transparent);
  background-color: white;
}
```

## require-grid-minmax

❌ Failing:

```css
.layout {
  grid-template-columns: 1fr 250px;
}

.gallery {
  grid-template-columns: repeat(3, 1fr);
}

.carousel {
  grid-auto-columns: 1fr;
}

/* One safe column doesn't cover for the other */
.split {
  grid-template-columns: minmax(0, 1fr) 1fr;
}
```

✅ Passing:

```css
.layout {
  grid-template-columns: minmax(0, 1fr) 250px;
}

.gallery {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

/* Any minmax() is a decision about the minimum */
.cards {
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
}

/* Rows are meant to grow with their content */
.stack {
  grid-template-rows: 1fr auto;
}
```

## require-if-else

❌ Failing:

```css
/* The gray is gone when the card isn't featured */
.card {
  border-color: gray;
  border-color: if(style(--featured: true): gold);
}

.sidebar {
  width: calc(10rem + if(media(width >= 60em): 5rem));
}

/* The inner if() needs its own else */
.badge {
  color: if(
    style(--status: error): if(style(--theme: dark): pink) ; else: black;
  );
}

/* The problem moves to everything that uses --accent */
.theme {
  --accent: if(style(--brand: ocean): teal);
}
```

✅ Passing:

```css
.card {
  border-color: gray;
  border-color: if(style(--featured: true): gold; else: gray);
}

.sidebar {
  width: calc(10rem + if(media(width >= 60em): 5rem; else: 0rem));
}

.badge {
  color: if(
    style(--status: error): if(style(--theme: dark): pink; else: crimson) ;
      else: black;
  );
}

.theme {
  --accent: if(style(--brand: ocean): teal; else: navy);
}

/* Nothing extra is fine too, when we choose it */
.button {
  padding: 1rem if(style(--wide: true): 2rem; else: );
}
```

## require-named-grid-lines

❌ Failing:

```css
/* Each unnamed track is its own problem, so this one gives two */
.layout {
  grid-template-columns: 1fr 250px;
}

.stack {
  grid-template-rows: auto 1fr;
}

/* The second track has no name in either copy */
.pairs {
  grid-template-columns: repeat(2, [label] 1fr 2fr);
}

.shorthand {
  grid: auto / 1fr 1fr;
}

/* The header spans both columns, so nothing names the line between them */
.areas {
  grid-template: "header header" 40px / 1fr 200px;
}
```

✅ Passing:

```css
.layout {
  grid-template-columns: [main] 1fr [aside] 250px;
}

.stack {
  grid-template-rows: [header] auto [content] 1fr;
}

.pairs {
  grid-template-columns: repeat(2, [label] 1fr [value] 2fr);
}

/* The areas already name every line here */
.areas {
  grid-template:
    "header header" 40px
    "main aside" 1fr
    / 1fr 200px;
}

/* These tracks come from the parent grid */
.nested {
  grid-template-columns: subgrid;
}
```

## require-overscroll-behavior

❌ Failing:

```css
.modal {
  overflow: auto;
}

.carousel {
  overflow-x: scroll;
}

/* Contains the wrong axis */
.menu {
  overflow-y: auto;
  overscroll-behavior-x: contain;
}
```

✅ Passing:

```css
.modal {
  overflow: auto;
  overscroll-behavior: contain;
}

.carousel {
  overflow-x: scroll;
  overscroll-behavior-x: contain;
}

/* The default is fine too, when we choose it */
.sidebar {
  overflow-y: auto;
  overscroll-behavior: auto;
}

/* Nothing to scroll, nothing to chain */
.clip {
  overflow: hidden;
}
```

## require-position-try

❌ Failing:

```css
.tooltip {
  position: fixed;
  position-anchor: --button;
  position-area: top;
}

/* The same problem with anchor() */
.menu {
  position: fixed;
  top: calc(anchor(bottom) + 0.5rem);
  left: anchor(left);
}

/* An order needs something to put in order */
.hint {
  position-area: right;
  position-try-order: most-width;
}
```

✅ Passing:

```css
.tooltip {
  position: fixed;
  position-anchor: --button;
  position-area: top;
  position-try-fallbacks: flip-block;
}

.menu {
  position: fixed;
  top: calc(anchor(bottom) + 0.5rem);
  left: anchor(left);
  position-try-fallbacks: flip-block, flip-inline;
}

/* Staying put is fine too, when we choose it */
.hint {
  position-area: right;
  position-try-fallbacks: none;
}

/* On top of its anchor, so it goes wherever the anchor goes */
.tab-highlight {
  position: absolute;
  inset: anchor(inside);
}
```

## require-prefers-reduced-motion

❌ Failing:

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

✅ Passing:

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

## require-pure-selectors

❌ Failing:

```css
div {
  color: black;
}

ul > li {
  margin: 0;
}

button:active {
  color: black;
}

/* One class in the list doesn't cover for the element */
.btn,
button {
  color: black;
}
```

✅ Passing:

```css
.card {
  color: black;
}

/* An element is fine in the company of a class */
.card button {
  color: black;
}

/* Nested or not */
.article {
  p {
    margin: 0;
  }
}

.btn[disabled] {
  opacity: 0.5;
}

:root {
  --space: 1rem;
}
```

## require-scrollbar-gutter

❌ Failing:

```css
.list {
  overflow-y: auto;
}

.panel {
  overflow: hidden scroll;
}

.log {
  overflow-block: auto;
}
```

✅ Passing:

```css
.list {
  overflow-y: auto;
  scrollbar-gutter: stable;
}

/* The same space on both sides keeps content centered */
.panel {
  overflow: hidden scroll;
  scrollbar-gutter: stable both-edges;
}

/* The default is fine too, when we choose it */
.log {
  overflow-block: auto;
  scrollbar-gutter: auto;
}

/* scrollbar-gutter does nothing for a horizontal scrollbar */
.carousel {
  overflow-x: auto;
}
```

## require-system-font-fallback

❌ Failing:

```css
.heading {
  font-family: "Fira Sans";
}

.body {
  font-family: "Fira Sans", "Open Sans";
}

/* In quotes, this is a font that happens to be called sans-serif */
.quoted {
  font-family: "Fira Sans", "sans-serif";
}

.shorthand {
  font: 1rem/1.5 "Fira Sans";
}
```

✅ Passing:

```css
.heading {
  font-family: "Fira Sans", sans-serif;
}

.body {
  font-family: "Fira Sans", Arial;
}

.shorthand {
  font:
    1rem/1.5 "Fira Sans",
    system-ui;
}

.inherited {
  font-family: inherit;
}

/* The fallback may be inside the custom property */
.token {
  font-family: var(--font-body);
}
```
