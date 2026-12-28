import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-unsafe-fluid-font-size';

export const messages = ruleMessages(name, {
  exceedsRatio: (min: string, max: string, ratio: number) =>
    `Expected clamp() maximum "${max}" to be at most ${ratio}x its minimum "${min}"`,
  unresolvable: (value: string) =>
    `Expected comparable clamp() units in "${value}"`,
  viewportSize: (value: string) =>
    `Expected a font size that grows with zoom instead of "${value}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-unsafe-fluid-font-size/README.md',
};
