import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-fixed-root-font-size';

export const messages = ruleMessages(name, {
  rejected: (size: string) =>
    `Disallowed fixed font size "${size}" on the root element, use a percentage`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-fixed-root-font-size/README.md',
};
