# Baseline: 2.10.1

Recorded by `npm run baseline` on 2026-12-16, with Node 24.15.0. Linting parts use Stylelint 18.2.0, so the plugin is the only difference between two baselines. The data behind each section is in the JSON file of the same name.

## Inventory

| Measure                       | Result                                                                   |
| :---------------------------- | :----------------------------------------------------------------------- |
| Rules                         | 21                                                                       |
| Fixable rules                 | 3                                                                        |
| Deprecated rules              | 0                                                                        |
| Rules with their own doc page | 0                                                                        |
| Presets                       | `accessibility` (7 rules), `recommended` (16 rules), `strict` (21 rules) |

| Rule                                             | Fixable | Doc page | Presets                            |
| :----------------------------------------------- | :------ | :------- | :--------------------------------- |
| `defensive-css/no-accidental-hover`              |         |          | accessibility, recommended, strict |
| `defensive-css/no-fixed-sizes`                   |         |          | strict                             |
| `defensive-css/no-list-style-none`               | Yes     |          | accessibility, recommended, strict |
| `defensive-css/no-mixed-vendor-prefixes`         |         |          | recommended, strict                |
| `defensive-css/no-unsafe-clamp-font-size`        |         |          | accessibility, recommended, strict |
| `defensive-css/no-unsafe-will-change`            |         |          | recommended, strict                |
| `defensive-css/no-user-select-none`              |         |          | accessibility, recommended, strict |
| `defensive-css/require-at-layer`                 |         |          | strict                             |
| `defensive-css/require-background-repeat`        |         |          | recommended, strict                |
| `defensive-css/require-custom-property-fallback` |         |          | strict                             |
| `defensive-css/require-dynamic-viewport-height`  | Yes     |          | recommended, strict                |
| `defensive-css/require-flex-wrap`                |         |          | recommended, strict                |
| `defensive-css/require-focus-visible`            |         |          | accessibility, recommended, strict |
| `defensive-css/require-forced-colors-focus`      |         |          | accessibility, recommended, strict |
| `defensive-css/require-grid-minmax`              | Yes     |          | recommended, strict                |
| `defensive-css/require-named-grid-lines`         |         |          | recommended, strict                |
| `defensive-css/require-overscroll-behavior`      |         |          | strict                             |
| `defensive-css/require-prefers-reduced-motion`   |         |          | accessibility, recommended, strict |
| `defensive-css/require-pure-selectors`           |         |          | recommended, strict                |
| `defensive-css/require-scrollbar-gutter`         |         |          | strict                             |
| `defensive-css/require-system-font-fallback`     |         |          | recommended, strict                |

## Bundle and install

What installing the plugin costs, without Stylelint, which is a peer dependency.

| Measure                  | Result                                                        |
| :----------------------- | :------------------------------------------------------------ |
| Tarball                  | 51.9 KB                                                       |
| Unpacked                 | 250.2 KB, 21 files                                            |
| Installed `node_modules` | 503.9 KB, 3 packages                                          |
| Shipped JavaScript       | 183.6 KB, 38.6 KB gzipped, 10 files                           |
| Runtime dependencies     | `postcss-selector-parser`                                     |
| Module conditions        | `import`, `require`                                           |
| Type declarations        | Yes                                                           |
| Stylelint peer range     | `^14.0.0 \|\| ^15.0.0 \|\| ^16.0.0 \|\| ^17.0.0 \|\| ^18.0.0` |
| Node engines             | Not declared                                                  |

## Tests

The version's own test suite, run from commit `80e5d14`. It claims to support Stylelint `^14.0.0 || ^15.0.0 || ^16.0.0 || ^17.0.0 || ^18.0.0`, so the suite runs on the lowest and latest release of each of those majors.

| Stylelint        | Passed    | Failed | Todo |
| :--------------- | :-------- | :----- | :--- |
| 16.26.1 (locked) | 947 / 947 | 0      | 0    |
| 14.0.0           | 0 / 947   | 947    | 0    |
| 14.16.1          | 914 / 947 | 33     | 0    |
| 15.0.0           | 914 / 947 | 33     | 0    |
| 15.11.0          | 914 / 947 | 33     | 0    |
| 16.0.0           | 914 / 947 | 33     | 0    |
| 16.26.1          | 947 / 947 | 0      | 0    |
| 17.0.0           | 947 / 947 | 0      | 0    |
| 17.16.0          | 947 / 947 | 0      | 0    |
| 18.0.0           | 947 / 947 | 0      | 0    |
| 18.2.0           | 947 / 947 | 0      | 0    |

Why runs failed, with one example of each kind of error:

- **14.0.0:** Every test fails. `TypeError: Expected 'moduleId' to be of type 'string', got 'object'`
- **14.16.1:** 15 in `no-list-style-none`, 8 in `require-dynamic-viewport-height`, 10 in `require-grid-minmax`. `AssertionError: expected 'ul { list-style: none; }' to be 'ul { list-style: ""; }' // Object.is equality`
- **15.0.0:** 15 in `no-list-style-none`, 8 in `require-dynamic-viewport-height`, 10 in `require-grid-minmax`. `AssertionError: expected 'ul { list-style: none; }' to be 'ul { list-style: ""; }' // Object.is equality`
- **15.11.0:** 15 in `no-list-style-none`, 8 in `require-dynamic-viewport-height`, 10 in `require-grid-minmax`. `AssertionError: expected 'ul { list-style: none; }' to be 'ul { list-style: ""; }' // Object.is equality`
- **16.0.0:** 15 in `no-list-style-none`, 8 in `require-dynamic-viewport-height`, 10 in `require-grid-minmax`. `AssertionError: expected 'ul { list-style: none; }' to be 'ul { list-style: ""; }' // Object.is equality`

| Test file                          | Tests |
| :--------------------------------- | :---- |
| `no-accidental-hover`              | 13    |
| `no-fixed-sizes`                   | 125   |
| `no-list-style-none`               | 62    |
| `no-mixed-vendor-prefixes`         | 8     |
| `no-unsafe-clamp-font-size`        | 73    |
| `no-unsafe-will-change`            | 52    |
| `no-user-select-none`              | 23    |
| `require-at-layer`                 | 14    |
| `require-background-repeat`        | 16    |
| `require-custom-property-fallback` | 22    |
| `require-dynamic-viewport-height`  | 45    |
| `require-flex-wrap`                | 27    |
| `require-focus-visible`            | 20    |
| `require-forced-colors-focus`      | 68    |
| `require-grid-minmax`              | 60    |
| `require-named-grid-lines`         | 35    |
| `require-overscroll-behavior`      | 42    |
| `require-prefers-reduced-motion`   | 54    |
| `require-pure-selectors`           | 71    |
| `require-scrollbar-gutter`         | 37    |
| `require-system-font-fallback`     | 80    |

## Nesting

Each nested form is linted next to its flat equivalent, and a rule passes a form when both report the same number of problems. Pairing rules also run coverage cases, each with an expected result. Every case, with its CSS, is in `nesting.json`.

### Summary

| Measure                         | Result    |
| :------------------------------ | :-------- |
| Nested forms equivalent to flat | 840 / 914 |
| Crashes                         | 0         |
| Coverage cases correct          | 32 / 60   |

### By rule

| Rule                               | Equivalent forms | Crashes | Coverage |
| :--------------------------------- | :--------------- | :------ | :------- |
| `no-accidental-hover`              | 46 / 49          | 0       |          |
| `no-fixed-sizes`                   | 46 / 46          | 0       |          |
| `no-list-style-none`               | 36 / 41          | 0       |          |
| `no-mixed-vendor-prefixes`         | 37 / 39          | 0       |          |
| `no-unsafe-fluid-font-size`        | 44 / 44          | 0       |          |
| `no-unsafe-will-change`            | 38 / 38          | 0       |          |
| `no-user-select-none`              | 44 / 44          | 0       |          |
| `require-at-layer`                 | 35 / 39          | 0       |          |
| `require-background-repeat`        | 31 / 44          | 0       | 8 / 15   |
| `require-custom-property-fallback` | 44 / 44          | 0       |          |
| `require-dynamic-viewport-height`  | 44 / 44          | 0       |          |
| `require-flex-wrap`                | 31 / 44          | 0       | 8 / 15   |
| `require-focus-visible`            | 44 / 46          | 0       |          |
| `require-forced-colors-focus`      | 44 / 46          | 0       |          |
| `require-grid-minmax`              | 44 / 44          | 0       |          |
| `require-named-grid-lines`         | 44 / 44          | 0       |          |
| `require-overscroll-behavior`      | 31 / 44          | 0       | 8 / 15   |
| `require-prefers-reduced-motion`   | 45 / 45          | 0       |          |
| `require-pure-selectors`           | 37 / 41          | 0       |          |
| `require-scrollbar-gutter`         | 31 / 44          | 0       | 8 / 15   |
| `require-system-font-fallback`     | 44 / 44          | 0       |          |

### Forms that differ from flat

| Rule                          | Form                                        | Seed   | Flat problems | Nested problems |
| :---------------------------- | :------------------------------------------ | :----- | :------------ | :-------------- |
| `no-accidental-hover`         | Legacy `@nest`                              | reject | 1             | 0               |
| `no-accidental-hover`         | SCSS `@at-root`                             | reject | 1             | 0               |
| `no-accidental-hover`         | Condition inside the rule                   | accept | 0             | 1               |
| `no-list-style-none`          | `@media` inside a rule                      | reject | 1             | 0               |
| `no-list-style-none`          | `@container` inside a rule                  | reject | 1             | 0               |
| `no-list-style-none`          | `@layer` inside a rule                      | reject | 1             | 0               |
| `no-list-style-none`          | Legacy `@nest`                              | reject | 1             | 0               |
| `no-list-style-none`          | SCSS `@at-root`                             | reject | 1             | 0               |
| `no-mixed-vendor-prefixes`    | Legacy `@nest`                              | reject | 1             | 0               |
| `no-mixed-vendor-prefixes`    | SCSS `@at-root`                             | reject | 1             | 0               |
| `require-at-layer`            | Rule, `@supports`, then `&`                 | reject | 1             | 2               |
| `require-at-layer`            | `@layer` inside a rule                      | reject | 0             | 1               |
| `require-at-layer`            | Less mixin                                  | reject | 1             | 2               |
| `require-at-layer`            | Condition inside the rule                   | accept | 0             | 1               |
| `require-background-repeat`   | Explicit `& .b`                             | reject | 1             | 2               |
| `require-background-repeat`   | Compound `&.b`                              | reject | 1             | 2               |
| `require-background-repeat`   | Implicit `.a { .b {} }`                     | reject | 1             | 2               |
| `require-background-repeat`   | Parent after `.b &`                         | reject | 1             | 2               |
| `require-background-repeat`   | Pseudo-element nested `.b { &::before {} }` | reject | 1             | 2               |
| `require-background-repeat`   | Parent list `.p, .q { & .b {} }`            | reject | 1             | 2               |
| `require-background-repeat`   | `&` inside `:is()`                          | reject | 1             | 2               |
| `require-background-repeat`   | Two levels deep                             | reject | 1             | 3               |
| `require-background-repeat`   | Rule, `@supports`, then `&`                 | reject | 1             | 2               |
| `require-background-repeat`   | SCSS `&__element`                           | reject | 1             | 2               |
| `require-background-repeat`   | SCSS `#{&}`                                 | reject | 1             | 2               |
| `require-background-repeat`   | SCSS variable before nesting                | reject | 1             | 2               |
| `require-background-repeat`   | Less `&-suffix`                             | reject | 1             | 2               |
| `require-flex-wrap`           | Explicit `& .b`                             | reject | 1             | 2               |
| `require-flex-wrap`           | Compound `&.b`                              | reject | 1             | 2               |
| `require-flex-wrap`           | Implicit `.a { .b {} }`                     | reject | 1             | 2               |
| `require-flex-wrap`           | Parent after `.b &`                         | reject | 1             | 2               |
| `require-flex-wrap`           | Pseudo-element nested `.b { &::before {} }` | reject | 1             | 2               |
| `require-flex-wrap`           | Parent list `.p, .q { & .b {} }`            | reject | 1             | 2               |
| `require-flex-wrap`           | `&` inside `:is()`                          | reject | 1             | 2               |
| `require-flex-wrap`           | Two levels deep                             | reject | 1             | 3               |
| `require-flex-wrap`           | Rule, `@supports`, then `&`                 | reject | 1             | 2               |
| `require-flex-wrap`           | SCSS `&__element`                           | reject | 1             | 2               |
| `require-flex-wrap`           | SCSS `#{&}`                                 | reject | 1             | 2               |
| `require-flex-wrap`           | SCSS variable before nesting                | reject | 1             | 2               |
| `require-flex-wrap`           | Less `&-suffix`                             | reject | 1             | 2               |
| `require-focus-visible`       | Legacy `@nest`                              | reject | 1             | 0               |
| `require-focus-visible`       | SCSS `@at-root`                             | reject | 1             | 0               |
| `require-forced-colors-focus` | SCSS `@at-root`                             | reject | 1             | 0               |
| `require-forced-colors-focus` | Less guard                                  | reject | 1             | 0               |
| `require-overscroll-behavior` | Explicit `& .b`                             | reject | 1             | 2               |
| `require-overscroll-behavior` | Compound `&.b`                              | reject | 1             | 2               |
| `require-overscroll-behavior` | Implicit `.a { .b {} }`                     | reject | 1             | 2               |
| `require-overscroll-behavior` | Parent after `.b &`                         | reject | 1             | 2               |
| `require-overscroll-behavior` | Pseudo-element nested `.b { &::before {} }` | reject | 1             | 2               |
| `require-overscroll-behavior` | Parent list `.p, .q { & .b {} }`            | reject | 1             | 2               |
| `require-overscroll-behavior` | `&` inside `:is()`                          | reject | 1             | 2               |
| `require-overscroll-behavior` | Two levels deep                             | reject | 1             | 3               |
| `require-overscroll-behavior` | Rule, `@supports`, then `&`                 | reject | 1             | 2               |
| `require-overscroll-behavior` | SCSS `&__element`                           | reject | 1             | 2               |
| `require-overscroll-behavior` | SCSS `#{&}`                                 | reject | 1             | 2               |
| `require-overscroll-behavior` | SCSS variable before nesting                | reject | 1             | 2               |
| `require-overscroll-behavior` | Less `&-suffix`                             | reject | 1             | 2               |
| `require-pure-selectors`      | Implicit `.a { .b {} }`                     | reject | 0             | 1               |
| `require-pure-selectors`      | `@scope`                                    | reject | 0             | 1               |
| `require-pure-selectors`      | `@scope` with `:scope`                      | reject | 0             | 1               |
| `require-pure-selectors`      | SCSS `@at-root`                             | reject | 1             | 0               |
| `require-scrollbar-gutter`    | Explicit `& .b`                             | reject | 1             | 2               |
| `require-scrollbar-gutter`    | Compound `&.b`                              | reject | 1             | 2               |
| `require-scrollbar-gutter`    | Implicit `.a { .b {} }`                     | reject | 1             | 2               |
| `require-scrollbar-gutter`    | Parent after `.b &`                         | reject | 1             | 2               |
| `require-scrollbar-gutter`    | Pseudo-element nested `.b { &::before {} }` | reject | 1             | 2               |
| `require-scrollbar-gutter`    | Parent list `.p, .q { & .b {} }`            | reject | 1             | 2               |
| `require-scrollbar-gutter`    | `&` inside `:is()`                          | reject | 1             | 2               |
| `require-scrollbar-gutter`    | Two levels deep                             | reject | 1             | 3               |
| `require-scrollbar-gutter`    | Rule, `@supports`, then `&`                 | reject | 1             | 2               |
| `require-scrollbar-gutter`    | SCSS `&__element`                           | reject | 1             | 2               |
| `require-scrollbar-gutter`    | SCSS `#{&}`                                 | reject | 1             | 2               |
| `require-scrollbar-gutter`    | SCSS variable before nesting                | reject | 1             | 2               |
| `require-scrollbar-gutter`    | Less `&-suffix`                             | reject | 1             | 2               |

### Coverage cases that fail

| Rule                          | Case                                              | Expected | Actual | Why                                     |
| :---------------------------- | :------------------------------------------------ | :------- | :----- | :-------------------------------------- |
| `require-background-repeat`   | Requirement in a nested `.b`                      | report   | pass   | `.b` is a different element             |
| `require-background-repeat`   | Requirement in `&:hover`                          | report   | pass   | It applies only on hover                |
| `require-background-repeat`   | Requirement in a nested `@media`                  | report   | pass   | It is undefined below 40em              |
| `require-background-repeat`   | Trigger in `& {}`, requirement in the parent      | pass     | report | `&` is the same element                 |
| `require-background-repeat`   | Trigger in `&.b`, requirement in the parent       | pass     | report | `.a.b` is also `.a`                     |
| `require-background-repeat`   | Trigger in the parent, requirement in `&.b`       | report   | pass   | A plain `.a` lacks it                   |
| `require-background-repeat`   | Trigger in the parent, requirement in `&::before` | report   | pass   | A pseudo-element is a different element |
| `require-flex-wrap`           | Requirement in a nested `.b`                      | report   | pass   | `.b` is a different element             |
| `require-flex-wrap`           | Requirement in `&:hover`                          | report   | pass   | It applies only on hover                |
| `require-flex-wrap`           | Requirement in a nested `@media`                  | report   | pass   | It is undefined below 40em              |
| `require-flex-wrap`           | Trigger in `& {}`, requirement in the parent      | pass     | report | `&` is the same element                 |
| `require-flex-wrap`           | Trigger in `&.b`, requirement in the parent       | pass     | report | `.a.b` is also `.a`                     |
| `require-flex-wrap`           | Trigger in the parent, requirement in `&.b`       | report   | pass   | A plain `.a` lacks it                   |
| `require-flex-wrap`           | Trigger in the parent, requirement in `&::before` | report   | pass   | A pseudo-element is a different element |
| `require-overscroll-behavior` | Requirement in a nested `.b`                      | report   | pass   | `.b` is a different element             |
| `require-overscroll-behavior` | Requirement in `&:hover`                          | report   | pass   | It applies only on hover                |
| `require-overscroll-behavior` | Requirement in a nested `@media`                  | report   | pass   | It is undefined below 40em              |
| `require-overscroll-behavior` | Trigger in `& {}`, requirement in the parent      | pass     | report | `&` is the same element                 |
| `require-overscroll-behavior` | Trigger in `&.b`, requirement in the parent       | pass     | report | `.a.b` is also `.a`                     |
| `require-overscroll-behavior` | Trigger in the parent, requirement in `&.b`       | report   | pass   | A plain `.a` lacks it                   |
| `require-overscroll-behavior` | Trigger in the parent, requirement in `&::before` | report   | pass   | A pseudo-element is a different element |
| `require-scrollbar-gutter`    | Requirement in a nested `.b`                      | report   | pass   | `.b` is a different element             |
| `require-scrollbar-gutter`    | Requirement in `&:hover`                          | report   | pass   | It applies only on hover                |
| `require-scrollbar-gutter`    | Requirement in a nested `@media`                  | report   | pass   | It is undefined below 40em              |
| `require-scrollbar-gutter`    | Trigger in `& {}`, requirement in the parent      | pass     | report | `&` is the same element                 |
| `require-scrollbar-gutter`    | Trigger in `&.b`, requirement in the parent       | pass     | report | `.a.b` is also `.a`                     |
| `require-scrollbar-gutter`    | Trigger in the parent, requirement in `&.b`       | report   | pass   | A plain `.a` lacks it                   |
| `require-scrollbar-gutter`    | Trigger in the parent, requirement in `&::before` | report   | pass   | A pseudo-element is a different element |

## Real-world CSS

Problems reported with every rule turned on, on published stylesheets kept in `scripts/baseline/fixtures/`. The SCSS column adds up all 92 of Bootstrap's source files.

| Rule                                             | Bootstrap 5.3.9 | Bootstrap 5.3.9 SCSS | Open Props 1.7.23 | Pico 2.1.1 | modern-normalize 3.0.1 |
| ------------------------------------------------ | --------------: | -------------------: | ----------------: | ---------: | ---------------------: |
| `defensive-css/no-accidental-hover`              |              45 |                   26 |                 0 |         14 |                      0 |
| `defensive-css/no-fixed-sizes`                   |              94 |                    6 |                 0 |         20 |                      0 |
| `defensive-css/no-list-style-none`               |               6 |                    3 |                 0 |          3 |                      0 |
| `defensive-css/no-mixed-vendor-prefixes`         |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-unsafe-clamp-font-size`        |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-unsafe-will-change`            |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-user-select-none`              |               9 |                    2 |                 0 |          6 |                      0 |
| `defensive-css/require-at-layer`                 |            2559 |                  415 |                51 |        384 |                     19 |
| `defensive-css/require-background-repeat`        |               8 |                   16 |                 0 |          8 |                      0 |
| `defensive-css/require-custom-property-fallback` |            1289 |                  718 |               201 |        581 |                      0 |
| `defensive-css/require-dynamic-viewport-height`  |               3 |                    1 |                 0 |          2 |                      0 |
| `defensive-css/require-flex-wrap`                |              44 |                   17 |                 0 |          3 |                      0 |
| `defensive-css/require-focus-visible`            |              40 |                   27 |                 0 |         25 |                      0 |
| `defensive-css/require-forced-colors-focus`      |              10 |                    7 |                 0 |          0 |                      0 |
| `defensive-css/require-grid-minmax`              |               0 |                    1 |                 0 |          1 |                      0 |
| `defensive-css/require-named-grid-lines`         |               0 |                    2 |                 0 |          2 |                      0 |
| `defensive-css/require-overscroll-behavior`      |              23 |                    9 |                 0 |          5 |                      0 |
| `defensive-css/require-prefers-reduced-motion`   |              18 |                    2 |                 0 |          6 |                      0 |
| `defensive-css/require-pure-selectors`           |              74 |                   94 |                 3 |        290 |                     16 |
| `defensive-css/require-scrollbar-gutter`         |              23 |                    9 |                 0 |          5 |                      0 |
| `defensive-css/require-system-font-fallback`     |               0 |                    6 |                 0 |          0 |                      0 |
| **Total**                                        |            4245 |                 1361 |               255 |       1355 |                     35 |

No file crashed a rule or failed to parse.

## Performance

The median time of each rule over 5 runs, linting all 96 real-world files, measured with Stylelint's `TIMING`. Times depend on the machine, so compare versions recorded on the same machine in one session.

| Rule                                             | Median (ms) |
| ------------------------------------------------ | ----------: |
| `defensive-css/require-pure-selectors`           |      41.343 |
| `defensive-css/require-custom-property-fallback` |      18.054 |
| `defensive-css/no-fixed-sizes`                   |      10.725 |
| `defensive-css/require-at-layer`                 |       5.037 |
| `defensive-css/no-accidental-hover`              |       4.775 |
| `defensive-css/require-dynamic-viewport-height`  |       4.297 |
| `defensive-css/no-list-style-none`               |       3.844 |
| `defensive-css/require-forced-colors-focus`      |       3.582 |
| `defensive-css/require-scrollbar-gutter`         |       3.224 |
| `defensive-css/require-prefers-reduced-motion`   |       3.141 |
| `defensive-css/require-overscroll-behavior`      |       3.056 |
| `defensive-css/require-flex-wrap`                |       2.926 |
| `defensive-css/require-background-repeat`        |       2.861 |
| `defensive-css/no-mixed-vendor-prefixes`         |       2.277 |
| `defensive-css/require-system-font-fallback`     |       1.818 |
| `defensive-css/require-focus-visible`            |       1.709 |
| `defensive-css/no-unsafe-clamp-font-size`        |       1.625 |
| `defensive-css/require-named-grid-lines`         |       1.623 |
| `defensive-css/require-grid-minmax`              |       1.591 |
| `defensive-css/no-user-select-none`              |       1.568 |
| `defensive-css/no-unsafe-will-change`            |       1.250 |
| **Total**                                        | **120.326** |

Built-in rules, for reference:

| Rule                                            | Median (ms) |
| ----------------------------------------------- | ----------: |
| `no-descending-specificity`                     |     147.158 |
| `declaration-property-value-no-unknown`         |      64.096 |
| `selector-pseudo-class-no-unknown`              |      19.669 |
| `selector-max-type`                             |      16.118 |
| `declaration-block-no-duplicate-properties`     |       5.198 |
| `media-feature-name-no-unknown`                 |       4.243 |
| `font-family-no-missing-generic-family-keyword` |       2.672 |
| **Total**                                       | **259.154** |

## Correctness

Every case in the current rule tests, linted with this version. The tests define what is right, so a version that made a different decision counts as wrong. Only cases without options are included, which leaves out 233. Every case, with its CSS, is in `correctness.json`.

| Measure                                    | Result      |
| :----------------------------------------- | :---------- |
| Correct cases                              | 1117 / 1571 |
| False alarms, in cases that must pass      | 264 / 939   |
| Missed, in cases that must be reported     | 138 / 632   |
| Reported a different number of times       | 52 / 632    |
| Crashes                                    | 0           |
| In the right place, of the correct reports | 47 / 308    |
| Fixed as expected                          | 46 / 57     |

| Rule                                             | Correct   | False alarms | Missed | Different count | Crashes |
| :----------------------------------------------- | :-------- | -----------: | -----: | --------------: | ------: |
| `defensive-css/no-accidental-hover`              | 34 / 58   |           14 |      6 |               4 |       0 |
| `defensive-css/no-fixed-sizes`                   | 128 / 155 |           14 |      5 |               8 |       0 |
| `defensive-css/no-list-style-none`               | 71 / 86   |            2 |     13 |               0 |       0 |
| `defensive-css/no-mixed-vendor-prefixes`         | 22 / 32   |            7 |      2 |               1 |       0 |
| `defensive-css/no-unsafe-fluid-font-size`        | 84 / 108  |           16 |      7 |               1 |       0 |
| `defensive-css/no-unsafe-will-change`            | 40 / 65   |            9 |     10 |               6 |       0 |
| `defensive-css/no-user-select-none`              | 20 / 22   |            0 |      2 |               0 |       0 |
| `defensive-css/require-at-layer`                 | 20 / 32   |           10 |      0 |               2 |       0 |
| `defensive-css/require-background-repeat`        | 22 / 39   |           10 |      5 |               2 |       0 |
| `defensive-css/require-custom-property-fallback` | 21 / 30   |            7 |      2 |               0 |       0 |
| `defensive-css/require-dynamic-viewport-height`  | 63 / 87   |           15 |      7 |               2 |       0 |
| `defensive-css/require-flex-wrap`                | 45 / 85   |           25 |     11 |               4 |       0 |
| `defensive-css/require-focus-visible`            | 32 / 48   |            2 |     11 |               3 |       0 |
| `defensive-css/require-forced-colors-focus`      | 116 / 160 |           23 |     20 |               1 |       0 |
| `defensive-css/require-grid-minmax`              | 59 / 70   |            5 |      1 |               5 |       0 |
| `defensive-css/require-named-grid-lines`         | 32 / 65   |           25 |      5 |               3 |       0 |
| `defensive-css/require-overscroll-behavior`      | 34 / 47   |            6 |      5 |               2 |       0 |
| `defensive-css/require-prefers-reduced-motion`   | 138 / 208 |           45 |     20 |               5 |       0 |
| `defensive-css/require-pure-selectors`           | 46 / 59   |           12 |      0 |               1 |       0 |
| `defensive-css/require-scrollbar-gutter`         | 25 / 39   |            8 |      4 |               2 |       0 |
| `defensive-css/require-system-font-fallback`     | 65 / 76   |            9 |      2 |               0 |       0 |

Rules this version doesn't have: `defensive-css/no-concatenated-unit`, `defensive-css/no-cyclic-custom-property`, `defensive-css/no-fixed-root-font-size`, `defensive-css/no-hidden-caret`, `defensive-css/require-contain-intrinsic-size`, `defensive-css/require-content-alt`, `defensive-css/require-field-sizing-limits`, `defensive-css/require-forced-colors-mask`, `defensive-css/require-if-else`, `defensive-css/require-position-try`.
