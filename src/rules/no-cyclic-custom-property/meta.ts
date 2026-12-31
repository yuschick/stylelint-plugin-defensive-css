import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-cyclic-custom-property';

export const messages = ruleMessages(name, {
  rejected: (path: string) =>
    `Disallowed cyclic custom property reference "${path}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-cyclic-custom-property/README.md',
};
