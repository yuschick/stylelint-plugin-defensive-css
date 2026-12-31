import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-dynamic-viewport-height';

export const messages = ruleMessages(name, {
  rejected: (prop: string) => `Expected a dynamic viewport unit for "${prop}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: true,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-dynamic-viewport-height/README.md',
};
