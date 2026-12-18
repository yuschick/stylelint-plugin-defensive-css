/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require animations and transitions to respect prefers-reduced-motion.
 * @license MIT
 */

import type { PropertiesHyphen } from 'csstype';
import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { Guard } from '@package-lib/css-context';
import {
  getAtRuleName,
  getCondition,
  getCoverage,
  getOwner,
} from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import {
  isInstantValue,
  motionProperties,
  hasMotionBackgroundAttachment,
  getInvalidTransitionProperties,
} from './utils';

const { report } = stylelint.utils;

const motionGuards = [
  { feature: 'prefers-reduced-motion', value: 'no-preference' },
] satisfies [Guard, ...Guard[]];

function isViewTransitionDescriptor(decl: Declaration): boolean {
  const owner = getOwner(decl);

  return (
    owner.kind === 'descriptors' &&
    getAtRuleName(owner.atRule) === 'view-transition'
  );
}

export const requirePrefersReducedMotion: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    root.walkDecls((decl) => {
      const { prop, value } = decl;
      const isNavigation =
        prop === 'navigation' && isViewTransitionDescriptor(decl);

      if (
        !isNavigation &&
        !motionProperties.includes(prop as keyof PropertiesHyphen)
      ) {
        return;
      }

      // Only motion that can play without a no-preference guard is reported,
      // so an unknown condition, such as an SCSS `@include`, never is
      const coverage = getCoverage({
        condition: getCondition(decl),
        within: motionGuards,
      });

      if (coverage !== 'not-covered') {
        return;
      }

      const problem = { node: decl, result, ruleName: name };

      if (isNavigation) {
        if (value !== 'none') {
          report({ ...problem, message: messages.viewTransition });
        }

        return;
      }

      switch (prop) {
        case 'animation': {
          if (value !== 'none' && !isInstantValue(value)) {
            report({ ...problem, message: messages.animation });
          }
          break;
        }
        case 'animation-duration': {
          if (!isInstantValue(value)) {
            report({ ...problem, message: messages.animationDuration });
          }
          break;
        }
        case 'background':
        case 'background-attachment': {
          if (hasMotionBackgroundAttachment(value)) {
            report({ ...problem, message: messages.backgroundAttachment });
          }
          break;
        }
        case 'scroll-behavior': {
          if (value === 'smooth') {
            report({ ...problem, message: messages.scrollBehavior });
          }
          break;
        }
        case 'transition': {
          const invalidTransitionProperties =
            getInvalidTransitionProperties(value);

          if (invalidTransitionProperties.length > 0) {
            report({
              ...problem,
              message: messages.transition,
              messageArgs: [invalidTransitionProperties.join(', ')],
            });
          }
          break;
        }
        case 'view-transition-name':
          if (value !== 'none') {
            report({ ...problem, message: messages.viewTransition });
          }
          break;
      }
    });
  },
  messages,
  meta,
  name,
});
