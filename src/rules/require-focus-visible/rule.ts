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
import {
  findUnpairedMarker,
  getFocusProblems,
  toMarkedSelector,
} from './utils';

const { report } = stylelint.utils;

/**
 * Requires `:focus-visible` instead of `:focus`, so focus styles show for
 * keyboard users without also showing on every click.
 *
 * Reports:
 * - each `:focus` a selector requires, in any letter case, including inside
 *   `:is()`, `:where()` and `:has()`
 * - a `:focus` beside a `:focus-visible` or `:focus-within` that tests a
 *   different element or is in another selector of the list
 * - a nested `:focus` once for each flat selector it gives, so
 *   `.p, .q { & .b:focus {} }` is reported as `.p .b:focus` and `.q .b:focus`
 *
 * Allows:
 * - `:focus-visible` and `:focus-within`
 * - `:not(:focus)`, which styles the element when it isn't focused
 * - `:focus:not(:focus-visible)`, the fallback that removes a focus style
 *   where the browser wouldn't show one, also when nesting splits it, as in
 *   `.a:not(:focus-visible) { &:focus {} }`
 */
export const requireFocusVisible: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    for (const ruleNode of styleRules(root)) {
      // Most selectors never mention focus, so skip them before parsing
      if (!/:focus/i.test(ruleNode.selector)) {
        continue;
      }

      for (const selector of getSelectors(ruleNode)) {
        for (const pseudo of getFocusProblems(selector)) {
          // A parent list gives one flat selector for each parent, as
          // Stylelint's selector rules report them. A parent only a
          // preprocessor can resolve leaves the selector as written.
          const marked = toMarkedSelector({ pseudo, selector });
          const flatSelectors = resolveSelector({
            ruleNode,
            selector: marked,
          }) ?? [marked];

          for (const flatSelector of flatSelectors) {
            const marker = findUnpairedMarker(flatSelector);

            if (!marker) {
              continue;
            }

            // The message names the `:focus` as written
            marker.value = pseudo.value;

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
    }
  },
  messages,
  meta,
  name,
});
