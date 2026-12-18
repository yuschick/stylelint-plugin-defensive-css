import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-background-repeat';

export const messages = ruleMessages(name, {
  rejectedBackground: (selector: string) =>
    `Expected background-repeat when using background-image with selector "${selector}". Learn more: https://defensivecss.dev/tip/bg-repeat`,
  rejectedMask: (selector: string) =>
    `Expected mask-repeat when using mask-image with selector "${selector}". Learn more: https://defensivecss.dev/tip/bg-repeat`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-background-repeat/README.md',
};
