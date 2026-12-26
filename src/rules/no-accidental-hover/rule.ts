import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { styleRules } from '@package-lib/css-context';
import {
  getSelectors,
  resolveSelector,
  toSelectorText,
} from '@package-lib/css-selectors';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findHover, hasUnguardedHover } from './utils';

const { report } = stylelint.utils;

/**
 * Requires `:hover` styles to be guarded by a hover media query, so they don't
 * stick after a tap on a touch screen.
 *
 * Reports:
 * - each selector that requires `:hover`, in any letter case, when any
 *   declaration it applies to can match on a device that doesn't hover,
 *   including declarations in nested rules
 * - a nested selector once for each flat selector it gives, so
 *   `.p, .q { & .b:hover {} }` is reported as `.p .b:hover` and `.q .b:hover`
 *
 * Allows:
 * - a guard of `(hover: hover)`, `(any-hover: hover)` or an equivalent such as
 *   `not (hover: none)`, around the rule, inside it or inside a nested rule
 * - `:not(:hover)`, which styles the element when it isn't hovered
 * - a rule with no declarations, which styles nothing
 * - declarations in a condition the plugin can't read, such as `@include`,
 *   which may be the guard
 */
export const noAccidentalHover: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    for (const ruleNode of styleRules(root)) {
      // Most selectors never mention hover, so skip them before parsing
      if (!/:hover/i.test(ruleNode.selector)) {
        continue;
      }

      if (!hasUnguardedHover(ruleNode)) {
        continue;
      }

      for (const selector of getSelectors(ruleNode)) {
        const pseudo = findHover(selector);

        if (!pseudo) {
          continue;
        }

        // A parent list gives one flat selector for each parent, as Stylelint's
        // selector rules report them. A parent only a preprocessor can resolve
        // leaves the selector as written, because its `:hover` is still certain
        const flatSelectors = resolveSelector({ ruleNode, selector }) ?? [
          selector,
        ];

        for (const flatSelector of flatSelectors) {
          report({
            endIndex: pseudo.sourceIndex + pseudo.value.length,
            index: pseudo.sourceIndex,
            message: messages.rejected,
            messageArgs: [toSelectorText(flatSelector)],
            node: ruleNode,
            result,
            ruleName: name,
          });
        }
      }
    }
  },
  messages,
  meta,
  name,
});
