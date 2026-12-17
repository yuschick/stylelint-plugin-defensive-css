/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require animations and transitions to respect prefers-reduced-motion.
 * @license MIT
 */

import type { PropertiesHyphen } from 'csstype';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import {
  isInstantValue,
  isInsidePrefersReducedMotion,
  motionProperties,
  hasMotionBackgroundAttachment,
  getInvalidTransitionProperties,
  isInsidePrefersReducedMotionReduce,
} from './utils';

const { report } = stylelint.utils;

export const requirePrefersReducedMotion: Rule = createRule<SeverityProps>({
  lint: ({ result, root, secondaryOptions }) => {
    const { severity } = secondaryOptions;

    root.walkDecls((decl) => {
      // Check if already inside prefers-reduced-motion media query
      if (
        isInsidePrefersReducedMotion(decl) &&
        !isInsidePrefersReducedMotionReduce(decl)
      ) {
        return;
      }

      const { prop, value } = decl;
      const problem = { node: decl, result, ruleName: name, severity };

      /* Check against @view-transitions */
      if (
        decl.parent?.type === 'atrule' &&
        decl.parent.name === 'view-transition'
      ) {
        if (prop === 'navigation' && value !== 'none') {
          report({ ...problem, message: messages.viewTransition });
          return;
        }
      }

      if (!motionProperties.includes(prop as keyof PropertiesHyphen)) {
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
