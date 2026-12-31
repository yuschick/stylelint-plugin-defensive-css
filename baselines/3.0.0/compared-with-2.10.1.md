# 2.10.1 and 3.0.0

Written by `npm run baseline:compare` from the two recorded baselines.

## Rules

|                     | 2.10.1 | 3.0.0 |
| ------------------- | ------ | ----- |
| Rules               | 21     | 31    |
| With their own page | 0      | 31    |

New rules: `defensive-css/no-concatenated-unit`, `defensive-css/no-cyclic-custom-property`, `defensive-css/no-fixed-root-font-size`, `defensive-css/no-hidden-caret`, `defensive-css/require-contain-intrinsic-size`, `defensive-css/require-content-alt`, `defensive-css/require-field-sizing-limits`, `defensive-css/require-forced-colors-mask`, `defensive-css/require-if-else`, `defensive-css/require-position-try`.

## Correctness

The current rule tests, for the 21 rules in both versions, without the cases that set an option.

**Read these with care.** Many of the cases were written because 2.10.1 got them wrong, and some cover things it never set out to check. They show how much was fixed, not how often 2.10.1 is wrong about ordinary CSS.

|                                         | 2.10.1             | 3.0.0               |
| --------------------------------------- | ------------------ | ------------------- |
| Correct                                 | 71% (1122 of 1580) | 100% (1580 of 1580) |
| False alarms, in CSS that must pass     | 28% (268 of 944)   | 0% (0 of 944)       |
| Missed, in CSS that must be reported    | 21% (138 of 636)   | 0% (0 of 636)       |
| Reported a different number of times    | 8% (52 of 636)     | 0% (0 of 636)       |
| Points at the right place, when correct | 15% (47 of 312)    | 100% (459 of 459)   |
| Fixed as expected                       | 80% (46 of 57)     | 100% (57 of 57)     |

| Correct, by rule                                 | 2.10.1           | 3.0.0             |
| ------------------------------------------------ | ---------------- | ----------------- |
| `defensive-css/no-accidental-hover`              | 58% (34 of 58)   | 100% (58 of 58)   |
| `defensive-css/no-fixed-sizes`                   | 82% (128 of 155) | 100% (155 of 155) |
| `defensive-css/no-list-style-none`               | 82% (71 of 86)   | 100% (86 of 86)   |
| `defensive-css/no-mixed-vendor-prefixes`         | 68% (22 of 32)   | 100% (32 of 32)   |
| `defensive-css/no-unsafe-fluid-font-size`        | 77% (84 of 108)  | 100% (108 of 108) |
| `defensive-css/no-unsafe-will-change`            | 61% (40 of 65)   | 100% (65 of 65)   |
| `defensive-css/no-user-select-none`              | 90% (20 of 22)   | 100% (22 of 22)   |
| `defensive-css/require-at-layer`                 | 62% (20 of 32)   | 100% (32 of 32)   |
| `defensive-css/require-background-repeat`        | 56% (22 of 39)   | 100% (39 of 39)   |
| `defensive-css/require-custom-property-fallback` | 70% (21 of 30)   | 100% (30 of 30)   |
| `defensive-css/require-dynamic-viewport-height`  | 72% (63 of 87)   | 100% (87 of 87)   |
| `defensive-css/require-flex-wrap`                | 52% (45 of 85)   | 100% (85 of 85)   |
| `defensive-css/require-focus-visible`            | 66% (32 of 48)   | 100% (48 of 48)   |
| `defensive-css/require-forced-colors-focus`      | 72% (116 of 160) | 100% (160 of 160) |
| `defensive-css/require-grid-minmax`              | 84% (59 of 70)   | 100% (70 of 70)   |
| `defensive-css/require-named-grid-lines`         | 49% (32 of 65)   | 100% (65 of 65)   |
| `defensive-css/require-overscroll-behavior`      | 72% (34 of 47)   | 100% (47 of 47)   |
| `defensive-css/require-prefers-reduced-motion`   | 65% (143 of 217) | 100% (217 of 217) |
| `defensive-css/require-pure-selectors`           | 77% (46 of 59)   | 100% (59 of 59)   |
| `defensive-css/require-scrollbar-gutter`         | 64% (25 of 39)   | 100% (39 of 39)   |
| `defensive-css/require-system-font-fallback`     | 85% (65 of 76)   | 100% (76 of 76)   |

## Nesting

More problems than the flat form means a false alarm. Fewer isn't always a mistake: v3 skips forms only a preprocessor can resolve, such as SCSS `#{&}` and Less mixins, and the retired `@nest`.

|                                                                    | 2.10.1         | 3.0.0           |
| ------------------------------------------------------------------ | -------------- | --------------- |
| Nested forms with more problems than their flat form               | 6% (60 of 914) | 0% (0 of 914)   |
| Nested forms with fewer                                            | 1% (14 of 914) | 5% (51 of 914)  |
| Paired declarations judged correctly across nesting and conditions | 53% (32 of 60) | 100% (60 of 60) |

## Real-world CSS

Problems reported on Bootstrap 5.3.9, Bootstrap 5.3.9 SCSS, Open Props 1.7.23, Pico 2.1.1, modern-normalize 3.0.1. A change is neither good nor bad on its own: a rule may have lost false alarms, or found more, or report each problem by itself.

| Rule                                             | 2.10.1 | 3.0.0 |
| ------------------------------------------------ | ------ | ----- |
| `defensive-css/no-accidental-hover`              | 85     | 99    |
| `defensive-css/no-concatenated-unit`             | New    | 0     |
| `defensive-css/no-cyclic-custom-property`        | New    | 0     |
| `defensive-css/no-fixed-root-font-size`          | New    | 0     |
| `defensive-css/no-fixed-sizes`                   | 120    | 117   |
| `defensive-css/no-hidden-caret`                  | New    | 0     |
| `defensive-css/no-list-style-none`               | 12     | 16    |
| `defensive-css/no-mixed-vendor-prefixes`         | 0      | 0     |
| `defensive-css/no-unsafe-fluid-font-size`        | 0      | 0     |
| `defensive-css/no-unsafe-will-change`            | 0      | 0     |
| `defensive-css/no-user-select-none`              | 17     | 17    |
| `defensive-css/require-at-layer`                 | 3428   | 3442  |
| `defensive-css/require-background-repeat`        | 32     | 2     |
| `defensive-css/require-contain-intrinsic-size`   | New    | 0     |
| `defensive-css/require-content-alt`              | New    | 0     |
| `defensive-css/require-custom-property-fallback` | 2789   | 1352  |
| `defensive-css/require-dynamic-viewport-height`  | 6      | 5     |
| `defensive-css/require-field-sizing-limits`      | New    | 0     |
| `defensive-css/require-flex-wrap`                | 64     | 56    |
| `defensive-css/require-focus-visible`            | 92     | 255   |
| `defensive-css/require-forced-colors-focus`      | 17     | 14    |
| `defensive-css/require-forced-colors-mask`       | New    | 0     |
| `defensive-css/require-grid-minmax`              | 2      | 2     |
| `defensive-css/require-if-else`                  | New    | 0     |
| `defensive-css/require-named-grid-lines`         | 4      | 2     |
| `defensive-css/require-overscroll-behavior`      | 37     | 32    |
| `defensive-css/require-position-try`             | New    | 0     |
| `defensive-css/require-prefers-reduced-motion`   | 26     | 4     |
| `defensive-css/require-pure-selectors`           | 477    | 811   |
| `defensive-css/require-scrollbar-gutter`         | 37     | 23    |
| `defensive-css/require-system-font-fallback`     | 6      | 0     |

## Performance

The time to lint 96 files. It only means something when both versions were recorded on the same machine in one session. The built-in rules didn't change, so their row shows how far the two recordings can be compared.

|                                                  | 2.10.1   | 3.0.0    | Change |
| ------------------------------------------------ | -------- | -------- | ------ |
| The 21 rules in both                             | 136.8 ms | 195.8 ms | +43%   |
| Every rule                                       | 136.8 ms | 277.0 ms | +103%  |
| 7 built-in rules                                 | 279.9 ms | 264.9 ms | -5%    |
| `defensive-css/require-pure-selectors`           | 48.1 ms  | 34.4 ms  | -29%   |
| `defensive-css/require-focus-visible`            | 2.0 ms   | 25.9 ms  | +1204% |
| `defensive-css/require-custom-property-fallback` | 19.6 ms  | 20.6 ms  | +5%    |
| `defensive-css/require-prefers-reduced-motion`   | 3.4 ms   | 19.3 ms  | +464%  |
| `defensive-css/no-accidental-hover`              | 3.5 ms   | 17.6 ms  | +402%  |
| `defensive-css/require-at-layer`                 | 7.1 ms   | 13.9 ms  | +95%   |
| `defensive-css/require-flex-wrap`                | 4.4 ms   | 9.3 ms   | +111%  |
| `defensive-css/require-forced-colors-focus`      | 4.2 ms   | 8.6 ms   | +105%  |
| `defensive-css/require-background-repeat`        | 3.4 ms   | 8.3 ms   | +142%  |
| `defensive-css/require-overscroll-behavior`      | 3.3 ms   | 7.8 ms   | +138%  |
| `defensive-css/require-scrollbar-gutter`         | 3.5 ms   | 6.3 ms   | +80%   |
| `defensive-css/no-fixed-sizes`                   | 11.6 ms  | 5.4 ms   | -54%   |
| `defensive-css/no-mixed-vendor-prefixes`         | 2.6 ms   | 4.5 ms   | +74%   |
| `defensive-css/require-dynamic-viewport-height`  | 5.0 ms   | 2.5 ms   | -50%   |
| `defensive-css/no-list-style-none`               | 4.2 ms   | 2.0 ms   | -53%   |
| `defensive-css/require-named-grid-lines`         | 1.8 ms   | 2.0 ms   | +9%    |
| `defensive-css/no-unsafe-fluid-font-size`        | 2.0 ms   | 1.8 ms   | -11%   |
| `defensive-css/require-system-font-fallback`     | 1.9 ms   | 1.7 ms   | -6%    |
| `defensive-css/no-user-select-none`              | 1.8 ms   | 1.4 ms   | -21%   |
| `defensive-css/require-grid-minmax`              | 1.9 ms   | 1.3 ms   | -30%   |
| `defensive-css/no-unsafe-will-change`            | 1.5 ms   | 1.2 ms   | -20%   |

## Package

|                              | 2.10.1   | 3.0.0    | Change |
| ---------------------------- | -------- | -------- | ------ |
| Download                     | 53.2 kB  | 105.8 kB | +99%   |
| Installed, with dependencies | 516.0 kB | 842.9 kB | +63%   |
| JavaScript, gzipped          | 39.5 kB  | 76.2 kB  | +93%   |

## Tests

|       | 2.10.1 | 3.0.0 | Change |
| ----- | ------ | ----- | ------ |
| Tests | 947    | 15908 | +1580% |
