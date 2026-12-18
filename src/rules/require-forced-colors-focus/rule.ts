/**
 * @author Daniel Yuschick
 * @fileoverview Rule to detect when unsafe box-shadows are used as focus outlines
 * @license MIT
 */

import type { PropertiesHyphen } from 'csstype';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { Guard } from '@package-lib/css-context';
import { getCondition, getCoverage } from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import {
  outlineProperties,
  checkForRemovalValue,
  borderPatterns,
} from './utils';

const { report } = stylelint.utils;

const outsideForcedColorsGuards = [
  { feature: 'forced-colors', value: 'none' },
] satisfies [Guard, ...Guard[]];

export const requireForcedColorsFocus: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    let hasVisibleOutline = true;

    root.walkRules((ruleNode) => {
      // Reset state for top-level rules to prevent leaking across independent selectors
      if (ruleNode.parent?.type !== 'rule') {
        hasVisibleOutline = true;
      }

      // Focus-specific indicators are per rule to prevent leaking to siblings/children
      const indicators: {
        hasVisibleBorder: boolean;
        hasVisibleBoxShadow: boolean;
      } = { hasVisibleBorder: false, hasVisibleBoxShadow: false };

      // A rule that only applies outside Forced Colors Mode, such as in
      // `not (forced-colors: active)`, can rely on its box-shadow, and an
      // unknown condition, such as an SCSS `@include`, may be that guard
      // TODO: judge each declaration's condition in the Milestone 4 audit
      const coverage = getCoverage({
        condition: getCondition(ruleNode),
        within: outsideForcedColorsGuards,
      });

      if (coverage !== 'not-covered') {
        return;
      }

      /**
       * Check if this rule's selector targets a focused element directly.
       * Matches :focus and :focus-visible but NOT when
       * followed by descendant/child/sibling combinators (e.g. .btn:focus > .icon)
       */
      const isFocusSelector = /:focus(-visible)?(?=[,:]|$)/.test(
        ruleNode.selector,
      );

      ruleNode.walkDecls((decl) => {
        if (outlineProperties.has(decl.prop as keyof PropertiesHyphen)) {
          // Check if the value is a simple removal like 'none' or 0
          hasVisibleOutline = !checkForRemovalValue(decl.value);

          // Check if outline shorthand has a negative-like value
          if (decl.prop === 'outline') {
            const parts = decl.value.split(' ');

            for (const part of parts) {
              if (checkForRemovalValue(part)) {
                hasVisibleOutline = false;
              }
            }
          }
        }

        if (isFocusSelector && !hasVisibleOutline) {
          if (decl.prop === 'box-shadow' && !checkForRemovalValue(decl.value)) {
            indicators.hasVisibleBoxShadow = true;
          }

          if (
            borderPatterns.test(decl.prop) &&
            !checkForRemovalValue(decl.value) &&
            !decl.value.includes('transparent')
          ) {
            indicators.hasVisibleBorder = true;
          }
        }
      });

      if (
        isFocusSelector &&
        indicators.hasVisibleBoxShadow &&
        !hasVisibleOutline &&
        !indicators.hasVisibleBorder
      ) {
        report({
          message: messages.rejected,
          messageArgs: [ruleNode.selector],
          node: ruleNode,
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
