import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-system-font-fallback';

export const messages = ruleMessages(name, {
  rejected: (value: string) =>
    `Expected a web-safe or generic font fallback in "${value}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-system-font-fallback/README.md',
};
