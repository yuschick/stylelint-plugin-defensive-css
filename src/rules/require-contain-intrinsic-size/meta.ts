import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-contain-intrinsic-size';

export const messages = ruleMessages(name, {
  rejected: (selector: string) =>
    `Expected "contain-intrinsic-size" with "content-visibility: auto" in "${selector}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-contain-intrinsic-size/README.md',
};
