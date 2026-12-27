import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-overscroll-behavior';

export const messages = ruleMessages(name, {
  rejected: (selector: string) =>
    `Expected "overscroll-behavior" with scrollable overflow in "${selector}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-overscroll-behavior/README.md',
};
