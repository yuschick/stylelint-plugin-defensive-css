import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-position-try';

export const messages = ruleMessages(name, {
  rejected: (selector: string) =>
    `Expected "position-try-fallbacks" with the anchored element in "${selector}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-position-try/README.md',
};
