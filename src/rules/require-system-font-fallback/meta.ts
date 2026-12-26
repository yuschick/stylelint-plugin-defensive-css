import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-system-font-fallback';
export const messages = ruleMessages(name, {
  rejected: (value: string) =>
    `Expected font family definition to include a web safe font or a generic font family fallback. Found ${value}`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-system-font-fallback/README.md',
};
