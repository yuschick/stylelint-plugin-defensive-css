import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-custom-property-fallback';
export const messages = ruleMessages(name, {
  rejected: (expression: string) =>
    `Expected a fallback in "${expression}", such as "var(--name, value)", for when the custom property isn't defined. Learn more: https://defensivecss.dev/tip/css-variable-fallback`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-custom-property-fallback/README.md',
};
