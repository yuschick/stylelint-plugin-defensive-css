import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-user-select-none';

export const messages = ruleMessages(name, {
  rejected:
    'Expected "user-select: none" to be avoided because it can negatively impact usability and accessibility.',
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-user-select-none/README.md',
};
