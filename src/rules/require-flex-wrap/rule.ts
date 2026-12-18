/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require explicit flex-wrap declaration for flex containers.
 * @license MIT
 */

import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getOwnDeclarations } from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { hasWrapValue, isColumnDirection, isFlexDisplay } from './utils';

const { report } = stylelint.utils;

export const requireFlexWrap: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    root.walkRules((ruleNode) => {
      const { selector } = ruleNode;
      const state: {
        displayNode?: Declaration;
        hasFlexWrap: boolean;
        isDisplayFlex: boolean;
        isFlexColumn: boolean;
      } = { hasFlexWrap: false, isDisplayFlex: false, isFlexColumn: false };

      const { decls, unresolved } = getOwnDeclarations(ruleNode);

      for (const decl of decls) {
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
      }

      // Content the plugin can't read, such as an `@include`, may set `flex-wrap`
      const isWrapUnknown = unresolved.length > 0;

      if (
        state.isDisplayFlex &&
        !state.hasFlexWrap &&
        !state.isFlexColumn &&
        !isWrapUnknown &&
        state.displayNode
      ) {
        report({
          message: messages.rejected,
          messageArgs: [selector],
          node: state.displayNode,
          result,
          ruleName: name,
          word: selector,
        });
      }
    });
  },
  messages,
  meta,
  name,
});
