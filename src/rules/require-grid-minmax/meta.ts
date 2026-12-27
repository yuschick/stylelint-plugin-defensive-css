import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-grid-minmax';

export const messages = ruleMessages(name, {
  rejected: 'Expected "minmax(0, 1fr)" instead of "1fr"',
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: true,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-grid-minmax/README.md',
};
