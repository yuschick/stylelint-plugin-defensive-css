import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-concatenated-unit';

export const messages = ruleMessages(name, {
  rejected: (unit: string, value: string) =>
    `Disallowed "${unit}" after "${value}", multiply by "1${unit}" instead`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-concatenated-unit/README.md',
};
