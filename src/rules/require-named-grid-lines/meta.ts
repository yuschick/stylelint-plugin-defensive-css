import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-named-grid-lines';

export const messages = ruleMessages(name, {
  rejected: (track: string, prop: string) =>
    `Expected a named line before "${track}" in "${prop}". Learn more: https://developer.mozilla.org/en-US/docs/Web/CSS/grid-template`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-named-grid-lines/README.md',
};
