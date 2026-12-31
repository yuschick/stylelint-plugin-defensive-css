import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-user-select-none';

export const messages = ruleMessages(name, {
  rejected: 'Disallowed "none" value for "user-select"',
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-user-select-none/README.md',
};
