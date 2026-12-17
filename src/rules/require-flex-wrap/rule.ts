/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require explicit flex-wrap declaration for flex containers.
 * @license MIT
 */

import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { hasWrapValue, isColumnDirection, isFlexDisplay } from './utils';

const { report } = stylelint.utils;

export const requireFlexWrap: Rule = createRule<SeverityProps>({
  lint: ({ result, root, secondaryOptions }) => {
    const { severity } = secondaryOptions;

    root.walkRules((ruleNode) => {
      const { selector } = ruleNode;
      const state: {
        displayNode?: Declaration;
        hasFlexWrap: boolean;
        isDisplayFlex: boolean;
        isFlexColumn: boolean;
      } = { hasFlexWrap: false, isDisplayFlex: false, isFlexColumn: false };

      // Collect all declarations in this rule
      ruleNode.walkDecls((decl) => {
        const { prop, value } = decl;

        // Check for display: flex
        if (prop === 'display' && isFlexDisplay(value)) {
          state.isDisplayFlex = true;
          state.displayNode = decl;
        }

        // Check for flex-direction: column
        if (prop === 'flex-direction' && isColumnDirection(value)) {
          state.isFlexColumn = true;
        }

        // Check for flex-flow (can set both direction and wrap)
        if (prop === 'flex-flow') {
          if (isColumnDirection(value)) {
            state.isFlexColumn = true;
          }
          if (hasWrapValue(value)) {
            state.hasFlexWrap = true;
          }
        }

        // Check for explicit flex-wrap
        if (prop === 'flex-wrap') {
          state.hasFlexWrap = true;
        }
      });

      if (
        state.isDisplayFlex &&
        !state.hasFlexWrap &&
        !state.isFlexColumn &&
        state.displayNode
      ) {
        report({
          message: messages.rejected,
          messageArgs: [selector],
          node: state.displayNode,
          result,
          ruleName: name,
          severity,
          word: selector,
        });
      }
    });
  },
  messages,
  meta,
  name,
});
