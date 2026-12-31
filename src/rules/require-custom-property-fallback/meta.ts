import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-custom-property-fallback';

export const messages = ruleMessages(name, {
  rejected: (expression: string) => `Expected a fallback in "${expression}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-custom-property-fallback/README.md',
};
