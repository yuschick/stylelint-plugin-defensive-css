import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-field-sizing-limits';

export const messages = ruleMessages(name, {
  rejected: (limits: string, selector: string) =>
    `Expected ${limits} with "field-sizing: content" in "${selector}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-field-sizing-limits/README.md',
};
