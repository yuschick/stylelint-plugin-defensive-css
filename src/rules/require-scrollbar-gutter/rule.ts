/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require scrollbar-gutter property when using scrollable overflow.
 * @license MIT
 */

import type { Declaration } from 'postcss';
import type { Rule, Severity } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { messages, meta, name } from './meta';
import { getOverflowAxis, isScrollableOverflow } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  x?: boolean | [boolean, SeverityProps];
  y?: boolean | [boolean, SeverityProps];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  x: [(value: unknown) => validateBasicOption(value)],
  y: [(value: unknown) => validateBasicOption(value)],
};

export const requireScrollbarGutter: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    // Default both to true
    const shouldCheckX = secondaryOptions.x !== false;
    const shouldCheckY = secondaryOptions.y !== false;

    // If both are disabled, nothing to check
    if (!shouldCheckX && !shouldCheckY) {
      return;
    }

    const { severity } = secondaryOptions;
    const xSeverity: Severity | undefined = Array.isArray(secondaryOptions.x)
      ? secondaryOptions.x[1].severity
      : severity;
    const ySeverity: Severity | undefined = Array.isArray(secondaryOptions.y)
      ? secondaryOptions.y[1].severity
      : severity;

    root.walkRules((ruleNode) => {
      const state: {
        hasScrollableOverflowX: boolean;
        hasScrollableOverflowY: boolean;
        hasScrollbarGutter: boolean;
        overflowNode?: Declaration;
      } = {
        hasScrollableOverflowX: false,
        hasScrollableOverflowY: false,
        hasScrollbarGutter: false,
      };

      // Collect all declarations in this rule
      ruleNode.walkDecls((decl) => {
        const { prop, value } = decl;

        const axis = getOverflowAxis(prop);

        // Check for scrollable overflow properties
        if (axis && isScrollableOverflow(value)) {
          state.overflowNode = decl;

          if (axis === 'x') {
            state.hasScrollableOverflowX = true;
          } else if (axis === 'y') {
            state.hasScrollableOverflowY = true;
          } else {
            // overflow shorthand affects both axes
            state.hasScrollableOverflowX = true;
            state.hasScrollableOverflowY = true;
          }
        }

        // Check for scrollbar-gutter property
        if (prop === 'scrollbar-gutter') {
          state.hasScrollbarGutter = true;
        }
      });

      if (
        shouldCheckX &&
        state.hasScrollableOverflowX &&
        !state.hasScrollbarGutter &&
        state.overflowNode
      ) {
        report({
          message: messages.rejected,
          messageArgs: [ruleNode.selector],
          node: state.overflowNode,
          result,
          ruleName: name,
          severity: xSeverity,
          word: ruleNode.selector,
        });

        return;
      }

      if (
        shouldCheckY &&
        state.hasScrollableOverflowY &&
        !state.hasScrollbarGutter &&
        state.overflowNode
      ) {
        report({
          message: messages.rejected,
          messageArgs: [ruleNode.selector],
          node: state.overflowNode,
          result,
          ruleName: name,
          severity: ySeverity,
          word: ruleNode.selector,
        });
      }
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
