import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/no-unsafe-will-change';

export const messages = ruleMessages(name, {
  exceedsLimit: (actual: number, max: number) =>
    `Expected at most ${max} "will-change" properties, found ${actual}`,
  invalidProperty: (property: string) =>
    `Disallowed "${property}" in "will-change", use a composited property`,
  invalidSelector: (selector: string) =>
    `Disallowed "will-change" on universal selector "${selector}"`,
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/no-unsafe-will-change/README.md',
};
