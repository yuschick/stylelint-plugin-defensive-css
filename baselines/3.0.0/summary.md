# Baseline: 3.0.0

Recorded by `npm run baseline` on 2026-12-31, with Node 24.15.0. Linting parts use Stylelint 18.3.0, so the plugin is the only difference between two baselines. The data behind each section is in the JSON file of the same name.

## Inventory

| Measure                       | Result                                                                    |
| :---------------------------- | :------------------------------------------------------------------------ |
| Rules                         | 31                                                                        |
| Fixable rules                 | 3                                                                         |
| Deprecated rules              | 0                                                                         |
| Rules with their own doc page | 31                                                                        |
| Presets                       | `accessibility` (11 rules), `recommended` (19 rules), `strict` (31 rules) |

| Rule                                             | Fixable | Doc page | Presets                            |
| :----------------------------------------------- | :------ | :------- | :--------------------------------- |
| `defensive-css/no-accidental-hover`              |         | Yes      | accessibility, recommended, strict |
| `defensive-css/no-concatenated-unit`             |         | Yes      | recommended, strict                |
| `defensive-css/no-cyclic-custom-property`        |         | Yes      | recommended, strict                |
| `defensive-css/no-fixed-root-font-size`          |         | Yes      | accessibility, recommended, strict |
| `defensive-css/no-fixed-sizes`                   |         | Yes      | strict                             |
| `defensive-css/no-hidden-caret`                  |         | Yes      | accessibility, strict              |
| `defensive-css/no-list-style-none`               | Yes     | Yes      | accessibility, recommended, strict |
| `defensive-css/no-mixed-vendor-prefixes`         |         | Yes      | recommended, strict                |
| `defensive-css/no-unsafe-fluid-font-size`        |         | Yes      | accessibility, recommended, strict |
| `defensive-css/no-unsafe-will-change`            |         | Yes      | recommended, strict                |
| `defensive-css/no-user-select-none`              |         | Yes      | accessibility, recommended, strict |
| `defensive-css/require-at-layer`                 |         | Yes      | strict                             |
| `defensive-css/require-background-repeat`        |         | Yes      | recommended, strict                |
| `defensive-css/require-contain-intrinsic-size`   |         | Yes      | strict                             |
| `defensive-css/require-content-alt`              |         | Yes      | accessibility, strict              |
| `defensive-css/require-custom-property-fallback` |         | Yes      | strict                             |
| `defensive-css/require-dynamic-viewport-height`  | Yes     | Yes      | recommended, strict                |
| `defensive-css/require-field-sizing-limits`      |         | Yes      | strict                             |
| `defensive-css/require-flex-wrap`                |         | Yes      | recommended, strict                |
| `defensive-css/require-focus-visible`            |         | Yes      | accessibility, recommended, strict |
| `defensive-css/require-forced-colors-focus`      |         | Yes      | accessibility, recommended, strict |
| `defensive-css/require-forced-colors-mask`       |         | Yes      | accessibility, strict              |
| `defensive-css/require-grid-minmax`              | Yes     | Yes      | recommended, strict                |
| `defensive-css/require-if-else`                  |         | Yes      | strict                             |
| `defensive-css/require-named-grid-lines`         |         | Yes      | recommended, strict                |
| `defensive-css/require-overscroll-behavior`      |         | Yes      | strict                             |
| `defensive-css/require-position-try`             |         | Yes      | strict                             |
| `defensive-css/require-prefers-reduced-motion`   |         | Yes      | accessibility, recommended, strict |
| `defensive-css/require-pure-selectors`           |         | Yes      | recommended, strict                |
| `defensive-css/require-scrollbar-gutter`         |         | Yes      | strict                             |
| `defensive-css/require-system-font-fallback`     |         | Yes      | recommended, strict                |

## Bundle and install

What installing the plugin costs, without Stylelint, which is a peer dependency.

| Measure                  | Result                                                                                                                                                            |
| :----------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tarball                  | 103.3 KB                                                                                                                                                          |
| Unpacked                 | 412.7 KB, 19 files                                                                                                                                                |
| Installed `node_modules` | 823.2 KB, 7 packages                                                                                                                                              |
| Shipped JavaScript       | 284.3 KB, 74.4 KB gzipped, 7 files                                                                                                                                |
| Runtime dependencies     | `@csstools/css-parser-algorithms`, `@csstools/css-tokenizer`, `@csstools/media-query-list-parser`, `@csstools/selector-resolve-nested`, `postcss-selector-parser` |
| Module conditions        | `default`, `types`                                                                                                                                                |
| Type declarations        | Yes                                                                                                                                                               |
| Stylelint peer range     | `^16.7.0 \|\| ^17.0.0 \|\| ^18.0.0`                                                                                                                               |
| Node engines             | `>=22.12.0`                                                                                                                                                       |

## Tests

The version's own test suite, run from commit `331ac46`. It claims to support Stylelint `^16.7.0 || ^17.0.0 || ^18.0.0`, so the suite runs on the lowest and latest release of each of those majors.

| Stylelint       | Passed        | Failed | Todo |
| :-------------- | :------------ | :----- | :--- |
| 18.3.0 (locked) | 15772 / 15908 | 0      | 136  |
| 16.7.0          | 15772 / 15908 | 0      | 136  |
| 16.26.1         | 15772 / 15908 | 0      | 136  |
| 17.0.0          | 15772 / 15908 | 0      | 136  |
| 17.16.0         | 15772 / 15908 | 0      | 136  |
| 18.0.0          | 15772 / 15908 | 0      | 136  |
| 18.3.0          | 15772 / 15908 | 0      | 136  |

| Test file                          | Tests |
| :--------------------------------- | :---- |
| `no-accidental-hover`              | 363   |
| `no-concatenated-unit`             | 347   |
| `no-cyclic-custom-property`        | 338   |
| `no-fixed-root-font-size`          | 530   |
| `no-fixed-sizes`                   | 881   |
| `no-hidden-caret`                  | 381   |
| `no-list-style-none`               | 503   |
| `no-mixed-vendor-prefixes`         | 232   |
| `no-unsafe-fluid-font-size`        | 609   |
| `no-unsafe-will-change`            | 415   |
| `no-user-select-none`              | 360   |
| Other test files                   | 2270  |
| `require-at-layer`                 | 273   |
| `require-background-repeat`        | 337   |
| `require-contain-intrinsic-size`   | 321   |
| `require-content-alt`              | 336   |
| `require-custom-property-fallback` | 298   |
| `require-dynamic-viewport-height`  | 532   |
| `require-field-sizing-limits`      | 370   |
| `require-flex-wrap`                | 452   |
| `require-focus-visible`            | 316   |
| `require-forced-colors-focus`      | 759   |
| `require-forced-colors-mask`       | 571   |
| `require-grid-minmax`              | 502   |
| `require-if-else`                  | 263   |
| `require-named-grid-lines`         | 407   |
| `require-overscroll-behavior`      | 380   |
| `require-position-try`             | 499   |
| `require-prefers-reduced-motion`   | 950   |
| `require-pure-selectors`           | 368   |
| `require-scrollbar-gutter`         | 313   |
| `require-system-font-fallback`     | 432   |

## Nesting

Each nested form is linted next to its flat equivalent, and a rule passes a form when both report the same number of problems. Pairing rules also run coverage cases, each with an expected result. Every case, with its CSS, is in `nesting.json`.

### Summary

| Measure                         | Result    |
| :------------------------------ | :-------- |
| Nested forms equivalent to flat | 863 / 914 |
| Crashes                         | 0         |
| Coverage cases correct          | 60 / 60   |

### By rule

| Rule                               | Equivalent forms | Crashes | Coverage |
| :--------------------------------- | :--------------- | :------ | :------- |
| `no-accidental-hover`              | 45 / 49          | 0       |          |
| `no-fixed-sizes`                   | 46 / 46          | 0       |          |
| `no-list-style-none`               | 37 / 41          | 0       |          |
| `no-mixed-vendor-prefixes`         | 35 / 39          | 0       |          |
| `no-unsafe-fluid-font-size`        | 44 / 44          | 0       |          |
| `no-unsafe-will-change`            | 38 / 38          | 0       |          |
| `no-user-select-none`              | 44 / 44          | 0       |          |
| `require-at-layer`                 | 35 / 39          | 0       |          |
| `require-background-repeat`        | 39 / 44          | 0       | 15 / 15  |
| `require-custom-property-fallback` | 44 / 44          | 0       |          |
| `require-dynamic-viewport-height`  | 42 / 44          | 0       |          |
| `require-flex-wrap`                | 39 / 44          | 0       | 15 / 15  |
| `require-focus-visible`            | 42 / 46          | 0       |          |
| `require-forced-colors-focus`      | 42 / 46          | 0       |          |
| `require-grid-minmax`              | 44 / 44          | 0       |          |
| `require-named-grid-lines`         | 43 / 44          | 0       |          |
| `require-overscroll-behavior`      | 39 / 44          | 0       | 15 / 15  |
| `require-prefers-reduced-motion`   | 43 / 45          | 0       |          |
| `require-pure-selectors`           | 39 / 41          | 0       |          |
| `require-scrollbar-gutter`         | 39 / 44          | 0       | 15 / 15  |
| `require-system-font-fallback`     | 44 / 44          | 0       |          |

### Forms that differ from flat

| Rule                              | Form            | Seed   | Flat problems | Nested problems |
| :-------------------------------- | :-------------- | :----- | :------------ | :-------------- |
| `no-accidental-hover`             | Legacy `@nest`  | reject | 1             | 0               |
| `no-accidental-hover`             | SCSS `#{&}`     | reject | 1             | 0               |
| `no-accidental-hover`             | SCSS `@at-root` | reject | 1             | 0               |
| `no-accidental-hover`             | Less guard      | reject | 1             | 0               |
| `no-list-style-none`              | Legacy `@nest`  | reject | 1             | 0               |
| `no-list-style-none`              | SCSS `#{&}`     | reject | 1             | 0               |
| `no-list-style-none`              | SCSS `@at-root` | reject | 1             | 0               |
| `no-list-style-none`              | Less guard      | reject | 1             | 0               |
| `no-mixed-vendor-prefixes`        | Legacy `@nest`  | reject | 1             | 0               |
| `no-mixed-vendor-prefixes`        | SCSS `#{&}`     | reject | 1             | 0               |
| `no-mixed-vendor-prefixes`        | SCSS `@at-root` | reject | 1             | 0               |
| `no-mixed-vendor-prefixes`        | Less guard      | reject | 1             | 0               |
| `require-at-layer`                | Legacy `@nest`  | reject | 1             | 0               |
| `require-at-layer`                | SCSS `#{&}`     | reject | 1             | 0               |
| `require-at-layer`                | SCSS `@at-root` | reject | 1             | 0               |
| `require-at-layer`                | Less guard      | reject | 1             | 0               |
| `require-background-repeat`       | Legacy `@nest`  | reject | 1             | 0               |
| `require-background-repeat`       | SCSS `#{&}`     | reject | 1             | 0               |
| `require-background-repeat`       | SCSS `@at-root` | reject | 1             | 0               |
| `require-background-repeat`       | Less mixin      | reject | 1             | 0               |
| `require-background-repeat`       | Less guard      | reject | 1             | 0               |
| `require-dynamic-viewport-height` | Legacy `@nest`  | reject | 1             | 0               |
| `require-dynamic-viewport-height` | SCSS `@at-root` | reject | 1             | 0               |
| `require-flex-wrap`               | Legacy `@nest`  | reject | 1             | 0               |
| `require-flex-wrap`               | SCSS `#{&}`     | reject | 1             | 0               |
| `require-flex-wrap`               | SCSS `@at-root` | reject | 1             | 0               |
| `require-flex-wrap`               | Less mixin      | reject | 1             | 0               |
| `require-flex-wrap`               | Less guard      | reject | 1             | 0               |
| `require-focus-visible`           | Legacy `@nest`  | reject | 1             | 0               |
| `require-focus-visible`           | SCSS `#{&}`     | reject | 1             | 0               |
| `require-focus-visible`           | SCSS `@at-root` | reject | 1             | 0               |
| `require-focus-visible`           | Less guard      | reject | 1             | 0               |
| `require-forced-colors-focus`     | SCSS `#{&}`     | reject | 1             | 0               |
| `require-forced-colors-focus`     | SCSS `@at-root` | reject | 1             | 0               |
| `require-forced-colors-focus`     | Less mixin      | reject | 1             | 0               |
| `require-forced-colors-focus`     | Less guard      | reject | 1             | 0               |
| `require-named-grid-lines`        | Less mixin      | reject | 2             | 0               |
| `require-overscroll-behavior`     | Legacy `@nest`  | reject | 1             | 0               |
| `require-overscroll-behavior`     | SCSS `#{&}`     | reject | 1             | 0               |
| `require-overscroll-behavior`     | SCSS `@at-root` | reject | 1             | 0               |
| `require-overscroll-behavior`     | Less mixin      | reject | 1             | 0               |
| `require-overscroll-behavior`     | Less guard      | reject | 1             | 0               |
| `require-prefers-reduced-motion`  | Legacy `@nest`  | reject | 1             | 0               |
| `require-prefers-reduced-motion`  | SCSS `@at-root` | reject | 1             | 0               |
| `require-pure-selectors`          | SCSS `@at-root` | reject | 1             | 0               |
| `require-pure-selectors`          | Less guard      | reject | 1             | 0               |
| `require-scrollbar-gutter`        | Legacy `@nest`  | reject | 1             | 0               |
| `require-scrollbar-gutter`        | SCSS `#{&}`     | reject | 1             | 0               |
| `require-scrollbar-gutter`        | SCSS `@at-root` | reject | 1             | 0               |
| `require-scrollbar-gutter`        | Less mixin      | reject | 1             | 0               |
| `require-scrollbar-gutter`        | Less guard      | reject | 1             | 0               |

### Coverage cases that fail

| Rule | Case | Expected | Actual | Why |
| :--- | :--- | :------- | :----- | :-- |

## Correctness

Every case in the current rule tests, linted with this version. The tests define what is right, so a version that made a different decision counts as wrong. Only cases without options are included, which leaves out 257. Every case, with its CSS, is in `correctness.json`.

| Measure                                    | Result      |
| :----------------------------------------- | :---------- |
| Correct cases                              | 2334 / 2334 |
| False alarms, in cases that must pass      | 0 / 1369    |
| Missed, in cases that must be reported     | 0 / 965     |
| Reported a different number of times       | 0 / 965     |
| Crashes                                    | 0           |
| In the right place, of the correct reports | 788 / 788   |
| Fixed as expected                          | 57 / 57     |

| Rule                                             | Correct   | False alarms | Missed | Different count | Crashes |
| :----------------------------------------------- | :-------- | -----------: | -----: | --------------: | ------: |
| `defensive-css/no-accidental-hover`              | 58 / 58   |            0 |      0 |               0 |       0 |
| `defensive-css/no-concatenated-unit`             | 87 / 87   |            0 |      0 |               0 |       0 |
| `defensive-css/no-cyclic-custom-property`        | 74 / 74   |            0 |      0 |               0 |       0 |
| `defensive-css/no-fixed-root-font-size`          | 113 / 113 |            0 |      0 |               0 |       0 |
| `defensive-css/no-fixed-sizes`                   | 155 / 155 |            0 |      0 |               0 |       0 |
| `defensive-css/no-hidden-caret`                  | 61 / 61   |            0 |      0 |               0 |       0 |
| `defensive-css/no-list-style-none`               | 86 / 86   |            0 |      0 |               0 |       0 |
| `defensive-css/no-mixed-vendor-prefixes`         | 32 / 32   |            0 |      0 |               0 |       0 |
| `defensive-css/no-unsafe-fluid-font-size`        | 108 / 108 |            0 |      0 |               0 |       0 |
| `defensive-css/no-unsafe-will-change`            | 65 / 65   |            0 |      0 |               0 |       0 |
| `defensive-css/no-user-select-none`              | 22 / 22   |            0 |      0 |               0 |       0 |
| `defensive-css/require-at-layer`                 | 32 / 32   |            0 |      0 |               0 |       0 |
| `defensive-css/require-background-repeat`        | 39 / 39   |            0 |      0 |               0 |       0 |
| `defensive-css/require-contain-intrinsic-size`   | 48 / 48   |            0 |      0 |               0 |       0 |
| `defensive-css/require-content-alt`              | 62 / 62   |            0 |      0 |               0 |       0 |
| `defensive-css/require-custom-property-fallback` | 30 / 30   |            0 |      0 |               0 |       0 |
| `defensive-css/require-dynamic-viewport-height`  | 87 / 87   |            0 |      0 |               0 |       0 |
| `defensive-css/require-field-sizing-limits`      | 63 / 63   |            0 |      0 |               0 |       0 |
| `defensive-css/require-flex-wrap`                | 85 / 85   |            0 |      0 |               0 |       0 |
| `defensive-css/require-focus-visible`            | 48 / 48   |            0 |      0 |               0 |       0 |
| `defensive-css/require-forced-colors-focus`      | 160 / 160 |            0 |      0 |               0 |       0 |
| `defensive-css/require-forced-colors-mask`       | 112 / 112 |            0 |      0 |               0 |       0 |
| `defensive-css/require-grid-minmax`              | 70 / 70   |            0 |      0 |               0 |       0 |
| `defensive-css/require-if-else`                  | 42 / 42   |            0 |      0 |               0 |       0 |
| `defensive-css/require-named-grid-lines`         | 65 / 65   |            0 |      0 |               0 |       0 |
| `defensive-css/require-overscroll-behavior`      | 47 / 47   |            0 |      0 |               0 |       0 |
| `defensive-css/require-position-try`             | 92 / 92   |            0 |      0 |               0 |       0 |
| `defensive-css/require-prefers-reduced-motion`   | 217 / 217 |            0 |      0 |               0 |       0 |
| `defensive-css/require-pure-selectors`           | 59 / 59   |            0 |      0 |               0 |       0 |
| `defensive-css/require-scrollbar-gutter`         | 39 / 39   |            0 |      0 |               0 |       0 |
| `defensive-css/require-system-font-fallback`     | 76 / 76   |            0 |      0 |               0 |       0 |

## Real-world CSS

Problems reported with every rule turned on, on published stylesheets kept in `scripts/baseline/fixtures/`. The SCSS column adds up all 92 of Bootstrap's source files.

| Rule                                             | Bootstrap 5.3.9 | Bootstrap 5.3.9 SCSS | Open Props 1.7.23 | Pico 2.1.1 | modern-normalize 3.0.1 |
| ------------------------------------------------ | --------------: | -------------------: | ----------------: | ---------: | ---------------------: |
| `defensive-css/no-accidental-hover`              |              47 |                   24 |                 0 |         28 |                      0 |
| `defensive-css/no-concatenated-unit`             |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-cyclic-custom-property`        |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-fixed-root-font-size`          |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-fixed-sizes`                   |              94 |                    3 |                 0 |         20 |                      0 |
| `defensive-css/no-hidden-caret`                  |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-list-style-none`               |               8 |                    5 |                 0 |          3 |                      0 |
| `defensive-css/no-mixed-vendor-prefixes`         |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-unsafe-fluid-font-size`        |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-unsafe-will-change`            |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/no-user-select-none`              |               9 |                    2 |                 0 |          6 |                      0 |
| `defensive-css/require-at-layer`                 |            2558 |                  456 |                28 |        381 |                     19 |
| `defensive-css/require-background-repeat`        |               2 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/require-contain-intrinsic-size`   |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/require-content-alt`              |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/require-custom-property-fallback` |             998 |                    0 |                 0 |        354 |                      0 |
| `defensive-css/require-dynamic-viewport-height`  |               3 |                    0 |                 0 |          2 |                      0 |
| `defensive-css/require-field-sizing-limits`      |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/require-flex-wrap`                |              44 |                    9 |                 0 |          3 |                      0 |
| `defensive-css/require-focus-visible`            |              54 |                   37 |                 0 |        164 |                      0 |
| `defensive-css/require-forced-colors-focus`      |               9 |                    5 |                 0 |          0 |                      0 |
| `defensive-css/require-forced-colors-mask`       |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/require-grid-minmax`              |               0 |                    1 |                 0 |          1 |                      0 |
| `defensive-css/require-if-else`                  |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/require-named-grid-lines`         |               0 |                    0 |                 0 |          2 |                      0 |
| `defensive-css/require-overscroll-behavior`      |              23 |                    4 |                 0 |          5 |                      0 |
| `defensive-css/require-position-try`             |               0 |                    0 |                 0 |          0 |                      0 |
| `defensive-css/require-prefers-reduced-motion`   |               0 |                    0 |                 0 |          4 |                      0 |
| `defensive-css/require-pure-selectors`           |             110 |                   89 |                 3 |        581 |                     28 |
| `defensive-css/require-scrollbar-gutter`         |              15 |                    4 |                 0 |          4 |                      0 |
| `defensive-css/require-system-font-fallback`     |               0 |                    0 |                 0 |          0 |                      0 |
| **Total**                                        |            3974 |                  639 |                31 |       1558 |                     47 |

No file crashed a rule or failed to parse.

## Performance

The median time of each rule over 5 runs, linting all 96 real-world files, measured with Stylelint's `TIMING`. Times depend on the machine, so compare versions recorded on the same machine in one session.

| Rule                                             | Median (ms) |
| ------------------------------------------------ | ----------: |
| `defensive-css/require-pure-selectors`           |      34.373 |
| `defensive-css/require-focus-visible`            |      25.899 |
| `defensive-css/require-custom-property-fallback` |      20.554 |
| `defensive-css/no-cyclic-custom-property`        |      20.112 |
| `defensive-css/require-prefers-reduced-motion`   |      19.348 |
| `defensive-css/require-content-alt`              |      18.251 |
| `defensive-css/no-accidental-hover`              |      17.643 |
| `defensive-css/no-concatenated-unit`             |      14.832 |
| `defensive-css/require-at-layer`                 |      13.868 |
| `defensive-css/require-flex-wrap`                |       9.294 |
| `defensive-css/require-forced-colors-focus`      |       8.579 |
| `defensive-css/require-background-repeat`        |       8.318 |
| `defensive-css/require-overscroll-behavior`      |       7.823 |
| `defensive-css/require-position-try`             |       7.385 |
| `defensive-css/require-contain-intrinsic-size`   |       7.207 |
| `defensive-css/require-scrollbar-gutter`         |       6.296 |
| `defensive-css/require-field-sizing-limits`      |       5.862 |
| `defensive-css/no-fixed-sizes`                   |       5.375 |
| `defensive-css/no-mixed-vendor-prefixes`         |       4.522 |
| `defensive-css/require-dynamic-viewport-height`  |       2.486 |
| `defensive-css/no-fixed-root-font-size`          |       2.415 |
| `defensive-css/require-if-else`                  |       2.256 |
| `defensive-css/no-list-style-none`               |       2.002 |
| `defensive-css/require-named-grid-lines`         |       1.973 |
| `defensive-css/no-unsafe-fluid-font-size`        |       1.778 |
| `defensive-css/require-system-font-fallback`     |       1.748 |
| `defensive-css/require-forced-colors-mask`       |       1.645 |
| `defensive-css/no-user-select-none`              |       1.439 |
| `defensive-css/require-grid-minmax`              |       1.310 |
| `defensive-css/no-hidden-caret`                  |       1.262 |
| `defensive-css/no-unsafe-will-change`            |       1.156 |
| **Total**                                        | **277.011** |

Built-in rules, for reference:

| Rule                                            | Median (ms) |
| ----------------------------------------------- | ----------: |
| `no-descending-specificity`                     |     144.443 |
| `declaration-property-value-no-unknown`         |      68.437 |
| `selector-pseudo-class-no-unknown`              |      21.171 |
| `selector-max-type`                             |      18.184 |
| `declaration-block-no-duplicate-properties`     |       6.409 |
| `media-feature-name-no-unknown`                 |       3.616 |
| `font-family-no-missing-generic-family-keyword` |       2.648 |
| **Total**                                       | **264.908** |
