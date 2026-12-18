import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-at-layer';

export const messages = ruleMessages(name, {
  notWrapped: (layers: string) =>
    `All styles must be wrapped in a top-level @layer rule.${layers ? ` Supported layers: ${layers}` : ''}`,
  unsupportedName: (found: string, supported: string) =>
    `Layer "${found}" is not a supported layer name. Supported layers: ${supported}`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-at-layer/README.md',
};
