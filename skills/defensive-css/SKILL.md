---
name: defensive-css
description: Write CSS, SCSS and Less that passes stylelint-plugin-defensive-css, then lint it and fix what is left. Use when writing, changing or reviewing styles in a project whose Stylelint config uses the plugin or one of its presets.
---

# Write defensive CSS

`stylelint-plugin-defensive-css` catches layout and accessibility bugs. Follow its rules while you write, so there is little left for the linter to find. Then run it, because it catches what you missed.

## 1. Before you write

List the rules in the config Stylelint resolves for the file you're about to write:

```bash
npx stylelint --print-config path/to/file.css | grep '"defensive-css/'
```

- Follow each rule it lists, whether it reports errors or warnings. A rule that's missing or `null` is off, so don't apply it.
- A rule's options can change what it asks for or name what it ignores. Look for them in the project's own config rather than in the full output, which is long. The rule's page explains them: `https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/<rule-name>/README.md`.
- Don't change the config unless you're asked to.

If the file already exists, lint it now with the command in [step 3](#3-check-your-work), so you know later which problems were there before you.

## 2. Write the styles

<!-- generated:instructions -->

- **`no-accidental-hover`:** Put `:hover` styles inside `@media (hover: hover)`.
- **`no-concatenated-unit`:** Multiply a custom property by one of its unit, as in `calc(var(--size) * 1px)`. Never write the unit after it, as in `var(--size)px`.
- **`no-cyclic-custom-property`:** Never use a custom property in its own value, not even with a fallback. Instead of `--size: var(--size, 1rem)`, give the result another name, as in `--button-size: var(--size, 1rem)`.
- **`no-fixed-root-font-size`:** Set the font size of `:root` in `%`, never in `px`.
- **`no-fixed-sizes`:** Use `rem`, `em`, `%` or `fr` instead of `px` for sizes, spacing, typography and breakpoints. The `strict` preset asks the same for borders, outlines, shadows and offsets.
- **`no-hidden-caret`:** Never make `caret-color` transparent on something people can type in.
- **`no-list-style-none`:** Hide list markers with `list-style-type: ""` instead of `list-style: none`. Inside a `nav` element, when the selector says so, either one works.
- **`no-mixed-vendor-prefixes`:** Give each vendor prefix a rule of its own. Never list `::-webkit-` and `::-moz-` selectors together.
- **`no-unsafe-fluid-font-size`:** Never size text with viewport units alone. Use `clamp()` with a min and a max in `rem`, and a max of at most 2.5 times the min.
- **`no-unsafe-will-change`:** Use `will-change` only on the elements that need it, never on `*`. Give it at most two properties, and only ones the browser can composite, such as `transform` and `opacity`.
- **`no-user-select-none`:** Never use `user-select: none`.
- **`require-at-layer`:** Put every rule and every `@keyframes` inside an `@layer`. Use the layers the project already has.
- **`require-background-repeat`:** Set `background-repeat` or `mask-repeat` for every `url()` image, or add it to the shorthand, as in `url("hero.webp") no-repeat`.
- **`require-contain-intrinsic-size`:** Wherever you use `content-visibility: auto`, reserve a height with `contain-intrinsic-size`, such as `auto 40rem`.
- **`require-content-alt`:** Give every symbol or emoji in `content` alternative text, as in `content: "↗" / "Opens in a new window"`. When it is only decoration, use `/ ""`.
- **`require-custom-property-fallback`:** Give every `var()` a fallback, including one inside another fallback. Only a `var()` in the value of another custom property can go without.
- **`require-dynamic-viewport-height`:** Use `100dvh` instead of `100vh` for heights and maximum heights. The `strict` preset asks the same for minimum heights. For older browsers, put `100vh` on the line before it.
- **`require-field-sizing-limits`:** Wherever you use `field-sizing: content`, set both `min-width` and `max-width`, or a `width` such as `100%`.
- **`require-flex-wrap`:** Set `flex-wrap` on every flex container that is a row. Use `wrap`, or `nowrap` when the items have to stay on one line.
- **`require-focus-visible`:** Use `:focus-visible` instead of `:focus`.
- **`require-forced-colors-focus`:** Never pair `outline: none` with a `box-shadow` as the focus style. Use `outline: 2px solid transparent` with it, which Forced Colors Mode makes visible.
- **`require-forced-colors-mask`:** When a background color shows through an image mask, such as in an icon, set it to a system color in `@media (forced-colors: active)`: `ButtonText` in a button, `LinkText` in a link, or else `CanvasText`.
- **`require-grid-minmax`:** Use `minmax(0, 1fr)` instead of `1fr` in `grid-template-columns` and `grid-auto-columns`.
- **`require-if-else`:** End every `if()` with an `else`, even when the other conditions seem to cover every case.
- **`require-named-grid-lines`:** Name the line before every grid track, as in `[main] 1fr [aside] 250px`, for columns and rows, and inside `repeat()` too. A line where a grid area starts or ends already has a name.
- **`require-overscroll-behavior`:** Wherever `overflow` is `auto` or `scroll`, set `overscroll-behavior`. Use `contain` to keep the page behind from scrolling.
- **`require-position-try`:** When you place an element beside its anchor, with `position-area` or `anchor()`, set `position-try-fallbacks`, such as `flip-block`.
- **`require-prefers-reduced-motion`:** Put every `animation`, even a fade, inside `@media (prefers-reduced-motion: no-preference)`, and every `transition` of something that changes size or place, `box-shadow` included. The same goes for smooth scrolling, view transitions and `background-attachment: fixed`. Always name the properties in a `transition`. Colors, `opacity`, `filter`, `display` and `overlay` can transition anywhere.
- **`require-pure-selectors`:** Start every selector from a class or an ID, never from elements alone, such as `html` or `ul > li`. `:root` is fine. The `recommended` preset allows `*` too.
- **`require-scrollbar-gutter`:** Wherever a box can scroll vertically, set `scrollbar-gutter`, such as `stable`.
- **`require-system-font-fallback`:** End every font list with a generic family, such as `sans-serif`.

<!-- /generated -->

When the syntax isn't clear, search [examples.md](./examples.md) for `## <rule-name>`. It has code each rule reports and code it allows.

Then keep these in mind:

- **Keep declarations that need each other together.** Stylelint reads one file at a time. A `flex-wrap` in another file, or in a media query that covers only some screens, doesn't count for the `display: flex` it belongs to.
- **Choose a value, don't silence the rule.** `flex-wrap: nowrap`, `overscroll-behavior: auto` and `content: "→" / ""` all pass because they say what you meant. Use them when the design asks for it.
- **Leave exceptions to the people who own the code.** If a rule can't be followed, say why instead of adding a `stylelint-disable` comment or an `ignore` pattern on your own.

## 3. Check your work

Lint every file you changed, fix what you caused, and repeat until none of it is left:

```bash
npx stylelint --formatter json path/to/file.css path/to/other.css 2>&1
```

Keep the `2>&1`. Stylelint writes the report to stderr, so without it a pipe gets nothing, which looks like a clean run.

The report is one line of JSON with an entry for each file. Shortened and formatted, it looks like this. Errors are listed in `warnings` too:

```json
[
  {
    "source": "/project/card.css",
    "errored": true,
    "warnings": [
      {
        "line": 2,
        "column": 3,
        "endLine": 2,
        "endColumn": 16,
        "rule": "defensive-css/require-flex-wrap",
        "severity": "error",
        "text": "Expected \"flex-wrap\" with the flex container in \".card\" (defensive-css/require-flex-wrap)"
      }
    ]
  }
]
```

1. **Read the report, not the exit code.** You're done when every file you changed has an entry, and its `warnings` hold nothing but problems that were there before. The exit code is `0` even when there are problems, if all of them have the severity `warning`.
2. **Make sure the file was really checked.** Fix the first two of these yourself. Tell the user about the others instead of changing the config.
   - **No report:** Stylelint couldn't run, and the text says why, such as a path that matches no files.
   - **`CssSyntaxError`:** the file couldn't be read, so no other rule has checked it yet. If you didn't write the error, tell the user.
   - **`Unknown rule` or `invalidOptionWarnings`:** something is wrong in the config.
   - **`"ignored": true`:** the config skips this file, so having no warnings means nothing. Follow the rules there by hand.
3. **Fix the problems your change caused.** Go to the `line` and `column`, and follow the rule's instruction above. If that isn't enough, read its examples or its page. Other plugins' and Stylelint's own rules are in the same report, and count too. Leave the problems that were already there alone, unless you're asked to fix them.
4. **Use `--fix` only on a file that's all yours.** It fixes every problem it can in the whole file, not only in the lines you changed. The report then lists what's left to fix by hand. Read the diff afterward.
5. **Lint again after every round,** since a fix for one rule can break another. If the same problem is still there after three rounds, stop and explain what's in the way.

When you finish, say which files were linted and which were ignored, and list any problem you left and why.
