import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-forced-colors-mask';

export const messages = ruleMessages(name, {
  rejected: (selector: string) =>
    `Expected a mask color visible in forced colors mode in "${selector}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-forced-colors-mask/README.md',
};
