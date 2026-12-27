import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-at-layer';

export const messages = ruleMessages(name, {
  notWrapped: (layers: string) =>
    `Expected styles to be in a cascade layer${layers ? ` (one of: ${layers})` : ''}`,
  unsupportedName: (found: string, supported: string) =>
    `Expected layer "${found}" to be one of: ${supported}`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-at-layer/README.md',
};
