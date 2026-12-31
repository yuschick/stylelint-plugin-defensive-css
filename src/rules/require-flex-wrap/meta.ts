import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-flex-wrap';

export const messages = ruleMessages(name, {
  rejected: (selector: string) =>
    `Expected "flex-wrap" with the flex container in "${selector}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-flex-wrap/README.md',
};
