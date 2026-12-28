import type { Config } from 'stylelint';

const config: Config = {
  plugins: ['stylelint-plugin-defensive-css'],
  rules: {
    'defensive-css/no-accidental-hover': true,
    'defensive-css/no-fixed-root-font-size': true,
    'defensive-css/no-hidden-caret': true,
    'defensive-css/no-list-style-none': true,
    'defensive-css/no-unsafe-fluid-font-size': [
      true,
      {
        reportUnresolvable: [true, { severity: 'warning' }],
      },
    ],
    'defensive-css/no-user-select-none': true,
    'defensive-css/require-content-alt': true,
    'defensive-css/require-focus-visible': true,
    'defensive-css/require-forced-colors-focus': true,
    'defensive-css/require-forced-colors-mask': true,
    'defensive-css/require-prefers-reduced-motion': true,
  },
};

export default config;
