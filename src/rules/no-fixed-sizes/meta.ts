import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-fixed-sizes';

export const messages = ruleMessages(name, {
  rejected: (target: string) =>
    `Disallowed fixed pixel value in "${target}", use a relative unit`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-fixed-sizes/README.md',
};
