import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getOwnDeclarations, styleRules } from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import { normalizeProperty } from '@package-utils/property';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { hasWrapValue, isColumnDirection, isFlexDisplay } from './utils';

const { report } = stylelint.utils;

/**
 * Requires flex containers to say how their items wrap, so a row of items
 * that outgrows its container is a deliberate choice, not an accident.
 *
 * Reports:
 * - `display: flex` or `inline-flex` without a `flex-wrap`, or a `flex-flow`
 *   that sets wrapping, among the rule's own declarations
 *
 * Allows:
 * - `flex-wrap: nowrap`, which is an explicit choice
 * - a container whose direction is `column` or `column-reverse`
 * - a rule with content the plugin can't read, such as `@include`, which may
 *   set `flex-wrap`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, whose declarations style whatever includes it
 * - a keyframe, such as `from`, which isn't an element
 */
export const requireFlexWrap: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    for (const ruleNode of styleRules(root)) {
      const { selector } = ruleNode;
      const state: {
        displayNode?: Declaration;
        hasFlexWrap: boolean;
        isDisplayFlex: boolean;
        isFlexColumn: boolean;
      } = { hasFlexWrap: false, isDisplayFlex: false, isFlexColumn: false };

      const { decls, unresolved } = getOwnDeclarations(ruleNode);

      for (const decl of decls) {
        const prop = normalizeProperty(decl.prop);
        const value = decl.value.toLowerCase();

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
    }
  },
  messages,
  meta,
  name,
});
