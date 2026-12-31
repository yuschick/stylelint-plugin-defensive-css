import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-background-repeat';

export const messages = ruleMessages(name, {
  rejectedBackground: (selector: string) =>
    `Expected "background-repeat" with the background image in "${selector}"`,
  rejectedMask: (selector: string) =>
    `Expected "mask-repeat" with the mask image in "${selector}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-background-repeat/README.md',
};
