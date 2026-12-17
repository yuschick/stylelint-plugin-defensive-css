import type { Config } from 'stylelint';

import { strictOptions as strictFixedSizesOptions } from '../rules/no-fixed-sizes/categories';
import { strictOptions as strictDynamicViewportHeightOptions } from '../rules/require-dynamic-viewport-height/utils';

const config: Config = {
  plugins: ['stylelint-plugin-defensive-css'],
  rules: {
    'defensive-css/no-accidental-hover': true,
    'defensive-css/no-fixed-sizes': [
      true,
      { properties: strictFixedSizesOptions, severity: 'error' },
    ],
    'defensive-css/no-list-style-none': [true, { fix: true }],
    'defensive-css/no-mixed-vendor-prefixes': true,
    'defensive-css/no-unsafe-clamp-font-size': true,
    'defensive-css/no-unsafe-will-change': true,
    'defensive-css/no-user-select-none': true,
    'defensive-css/require-at-layer': true,
    'defensive-css/require-background-repeat': true,
    'defensive-css/require-custom-property-fallback': true,
    'defensive-css/require-dynamic-viewport-height': [
      true,
      { properties: strictDynamicViewportHeightOptions, severity: 'error' },
    ],
    'defensive-css/require-flex-wrap': true,
    'defensive-css/require-focus-visible': true,
    'defensive-css/require-forced-colors-focus': true,
    'defensive-css/require-grid-minmax': [true, { fix: true }],
    'defensive-css/require-named-grid-lines': true,
    'defensive-css/require-overscroll-behavior': true,
    'defensive-css/require-prefers-reduced-motion': true,
    'defensive-css/require-pure-selectors': [true, { strict: true }],
    'defensive-css/require-scrollbar-gutter': true,
    'defensive-css/require-system-font-fallback': [true, { strict: true }],
  },
};

export default config;
