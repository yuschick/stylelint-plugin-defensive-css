import type { Config } from 'stylelint';

const config: Config = {
  plugins: ['stylelint-plugin-defensive-css'],
  rules: {
    'defensive-css/no-accidental-hover': true,
    'defensive-css/no-concatenated-unit': true,
    'defensive-css/no-cyclic-custom-property': true,
    'defensive-css/no-fixed-root-font-size': true,
    'defensive-css/no-list-style-none': true,
    'defensive-css/no-mixed-vendor-prefixes': true,
    'defensive-css/no-unsafe-fluid-font-size': [
      true,
      {
        reportUnresolvable: [true, { severity: 'warning' }],
      },
    ],
    'defensive-css/no-unsafe-will-change': true,
    'defensive-css/no-user-select-none': true,
    'defensive-css/require-background-repeat': true,
    'defensive-css/require-dynamic-viewport-height': [
      true,
      { severity: 'warning' },
    ],
    'defensive-css/require-flex-wrap': true,
    'defensive-css/require-focus-visible': true,
    'defensive-css/require-forced-colors-focus': true,
    'defensive-css/require-grid-minmax': true,
    'defensive-css/require-named-grid-lines': [
      true,
      {
        columns: true,
        rows: [true, { severity: 'warning' }],
      },
    ],
    'defensive-css/require-prefers-reduced-motion': true,
    'defensive-css/require-pure-selectors': [true, { ignoreElements: ['*'] }],
    'defensive-css/require-system-font-fallback': true,
  },
};

export default config;
