import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getAtRuleName,
  getCondition,
  getCoverage,
  getOwner,
  isStandardSyntaxDeclaration,
} from '@package-lib/css-context';
import { getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { getMotionParts } from './utils';

const { report } = stylelint.utils;

/** `transition` or `ANIMATION`, but not `transition-delay` or `--animation` */
const motionPropertyPattern =
  /^(?:animation|animation-duration|background|background-attachment|navigation|scroll-behavior|transition|view-transition-name)$/i;

/**
 * Requires motion to be opt-in, inside `@media (prefers-reduced-motion:
 * no-preference)`, so people who ask their device for less motion get none.
 *
 * Reports:
 * - each animation in `animation` or `animation-duration` that has a duration
 * - each property a `transition` with a duration can move, such as
 *   `transform`, or every property when it names none
 * - each `fixed` in `background` or `background-attachment`
 * - `scroll-behavior: smooth`
 * - a `view-transition-name`, and `navigation: auto` in `@view-transition`
 *
 * Allows:
 * - any equivalent guard, such as `not (prefers-reduced-motion: reduce)`, and a
 *   condition the plugin can't read, such as `@include`, which may be one
 * - a zero duration, even with a delay, as in `transform 0s 1s`
 * - a transition that moves nothing: a color, `opacity`, `filter`, or a
 *   property that switches at once, such as `visibility` or `display`
 * - a value the plugin can't read, such as `var(--transition)`, SCSS
 *   `$duration` or `calc()`, and a transition of a custom property, which may
 *   drive anything. What is certain beside it is still reported, such as
 *   `transform` in `transform 1s var(--easing)`.
 * - `transition-duration` on its own, because the property it applies to is set
 *   elsewhere
 */
export const requirePrefersReducedMotion: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    root.walkDecls(motionPropertyPattern, (decl) => {
      if (!isStandardSyntaxDeclaration(decl)) {
        return;
      }

      const motionParts = getMotionParts(decl);

      if (motionParts.length === 0 || !canApplyWithReducedMotion(decl)) {
        return;
      }

      const valueOffset = getValueOffset(decl);

      for (const { end, kind, messageArgs, start } of motionParts) {
        report({
          endIndex: valueOffset + end,
          index: valueOffset + start,
          message: messages[kind],
          messageArgs,
          node: decl,
          result,
          ruleName: name,
        });
      }
    });
  },
  messages,
  meta,
  name,
});

// `navigation` causes motion only as the `@view-transition` descriptor
function canApplyWithReducedMotion(decl: Declaration): boolean {
  if (/^navigation$/i.test(decl.prop) && !isViewTransitionDescriptor(decl)) {
    return false;
  }

  return (
    getCoverage({
      condition: getCondition(decl),
      within: [{ feature: 'prefers-reduced-motion', value: 'no-preference' }],
    }) === 'not-covered'
  );
}

function isViewTransitionDescriptor(decl: Declaration): boolean {
  const owner = getOwner(decl);

  return (
    owner.kind === 'descriptors' &&
    getAtRuleName(owner.atRule) === 'view-transition'
  );
}
