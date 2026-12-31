import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-mixed-vendor-prefixes';

export const messages = ruleMessages(name, {
  rejected: (selector: string, prefixes: string) =>
    `Disallowed mixed vendor prefixes in "${selector}" (${prefixes})`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-mixed-vendor-prefixes/README.md',
};
