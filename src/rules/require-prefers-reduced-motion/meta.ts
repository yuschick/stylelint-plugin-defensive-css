import type { RuleMeta } from 'stylelint';
import stylelint from 'stylelint';

const { ruleMessages } = stylelint.utils;

export const name = 'defensive-css/require-prefers-reduced-motion';

export const messages = ruleMessages(name, {
  animation:
    'Expected "animation" to be in a "(prefers-reduced-motion: no-preference)" media query',
  animationDuration:
    'Expected "animation-duration" to be in a "(prefers-reduced-motion: no-preference)" media query',
  backgroundAttachment:
    'Expected "fixed" background to be in a "(prefers-reduced-motion: no-preference)" media query',
  scrollAnimation:
    'Expected scroll-driven animation to be in a "(prefers-reduced-motion: no-preference)" media query',
  scrollBehavior:
    'Expected "smooth" scroll behavior to be in a "(prefers-reduced-motion: no-preference)" media query',
  transition: (property: string) =>
    `Expected transition of "${property}" to be in a "(prefers-reduced-motion: no-preference)" media query`,
  viewTransition:
    'Expected view transition to be in a "(prefers-reduced-motion: no-preference)" media query',
});

export const meta: RuleMeta = {
  deprecated: false,
  fixable: false,
  url: 'https://github.com/yuschick/stylelint-plugin-defensive-css/blob/main/src/rules/require-prefers-reduced-motion/README.md',
};
