import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-accidental-hover';

export const messages = ruleMessages(name, {
  rejected: (selector: string) =>
    `Disallowed ":hover" in "${selector}" outside a "(hover: hover)" media query`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-accidental-hover/README.md',
};
