import type { Config } from 'stylelint';

import { strictProperties as strictFixedSizeProperties } from '../rules/no-fixed-sizes/categories';

const config: Config = {
  plugins: ['stylelint-plugin-defensive-css'],
  rules: {
    'defensive-css/no-accidental-hover': true,
    'defensive-css/no-concatenated-unit': true,
    'defensive-css/no-cyclic-custom-property': true,
    'defensive-css/no-fixed-root-font-size': true,
    'defensive-css/no-fixed-sizes': [
      true,
      { properties: strictFixedSizeProperties },
    ],
    'defensive-css/no-hidden-caret': true,
    'defensive-css/no-list-style-none': true,
    'defensive-css/no-mixed-vendor-prefixes': true,
    'defensive-css/no-unsafe-clamp-font-size': true,
    'defensive-css/no-unsafe-will-change': true,
    'defensive-css/no-user-select-none': true,
    'defensive-css/require-at-layer': true,
    'defensive-css/require-background-repeat': true,
    'defensive-css/require-contain-intrinsic-size': true,
    'defensive-css/require-content-alt': true,
    'defensive-css/require-custom-property-fallback': true,
    'defensive-css/require-dynamic-viewport-height': [
      true,
      { properties: { 'min-block-size': true, 'min-height': true } },
    ],
    'defensive-css/require-field-sizing-limits': true,
    'defensive-css/require-flex-wrap': true,
    'defensive-css/require-focus-visible': true,
    'defensive-css/require-forced-colors-focus': true,
    'defensive-css/require-forced-colors-mask': true,
    'defensive-css/require-grid-minmax': true,
    'defensive-css/require-if-else': true,
    'defensive-css/require-named-grid-lines': true,
    'defensive-css/require-overscroll-behavior': true,
    'defensive-css/require-position-try': true,
    'defensive-css/require-prefers-reduced-motion': true,
    'defensive-css/require-pure-selectors': true,
    'defensive-css/require-scrollbar-gutter': true,
    'defensive-css/require-system-font-fallback': true,
  },
};

export default config;
