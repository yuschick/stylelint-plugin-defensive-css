import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getOwnDeclarations,
  getParentDeclarations,
  isOwnedByParent,
  styleRules,
} from '@package-lib/css-context';
import {
  getSelectors,
  toSelectorText,
  resolveSelector,
} from '@package-lib/css-selectors';
import { getValueOffset, getValueSource } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import {
  isFocusSelector,
  isUnsafeBoxShadow,
  isVisibleBoxShadow,
} from './utils';

const { report } = stylelint.utils;

/**
 * Requires a focus style that removes the outline to mark focus with more than
 * a `box-shadow`, because Forced Colors Mode, such as Windows High Contrast,
 * removes every `box-shadow`.
 * https://drafts.csswg.org/css-color-adjust/#forced-colors-properties
 *
 * Reports:
 * - a `box-shadow` on a focused element, `:focus` or `:focus-visible`, that
 *   applies anywhere in Forced Colors Mode where the outline is removed. The
 *   outline can be removed in the same rule or by a parent it narrows, as in
 *   `.a { outline: none; &:focus { box-shadow: 0 0 0 2px } }`.
 * - an outline without a style or a width, such as `outline: 0`, `outline:
 *   2px blue`, or `outline: none` with only `outline-width` set again
 * - a `box-shadow` with only a `border-color` such as `blue`, because Forced
 *   Colors Mode replaces the color
 * - each `box-shadow` that isn't safe, so a rule that changes it in a condition
 *   can be reported more than once
 * - a `box-shadow` the plugin can't read, such as `var(--ring)`, because Forced
 *   Colors Mode removes whatever it holds
 *
 * Allows:
 * - `outline: 2px solid transparent`, which Forced Colors Mode makes visible
 * - a border in the focus rule, on any side, which may be `transparent` for the
 *   same reason, or a `border-color` that is or may be a system color, such as
 *   `Highlight` or `var(--color)`
 * - an outline or a border set only in `@media (forced-colors: active)`
 * - a `box-shadow` that only applies outside Forced Colors Mode, such as in
 *   `@media (forced-colors: none)`, or with `forced-color-adjust: none`
 * - an outline that isn't removed, or that is removed without a `box-shadow`
 * - a selector that styles something else, such as `.a:focus > .b`,
 *   `.a:focus::before`, `.a:focus-within` or `.a:not(:focus)`
 * - an outline, border or condition the plugin can't read, such as
 *   `outline: var(--outline)`, and a removal and a `box-shadow` under
 *   conditions that may never apply together
 * - a rule with content the plugin can't read, such as `@include`, which may
 *   set the outline
 */
export const requireForcedColorsFocus: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    for (const ruleNode of styleRules(root)) {
      // Its declarations are judged with its parent's, as the same element
      if (isOwnedByParent(ruleNode)) {
        continue;
      }

      const own = getOwnDeclarations(ruleNode);
      const triggers = own.decls.filter(isVisibleBoxShadow);

      if (triggers.length === 0 || own.unresolved.length > 0) {
        continue;
      }

      const focusSelectors = getSelectors(ruleNode).filter((selector) =>
        // As written when only a preprocessor can resolve it
        (resolveSelector({ ruleNode, selector }) ?? [selector]).some(
          isFocusSelector,
        ),
      );

      if (focusSelectors.length === 0) {
        continue;
      }

      const fromParents = getParentDeclarations(ruleNode);

      // An `@include` in a parent may restore an outline the parent removes,
      // but not one this rule removes
      const decls =
        fromParents.unresolved.length > 0
          ? own.decls
          : [...fromParents.decls, ...own.decls];

      for (const trigger of triggers) {
        if (!isUnsafeBoxShadow({ decls, ownDecls: own.decls, trigger })) {
          continue;
        }

        // The declaration without its `!important` or `;`
        report({
          endIndex: getValueOffset(trigger) + getValueSource(trigger).length,
          index: 0,
          message: messages.rejected,
          messageArgs: [focusSelectors.map(toSelectorText).join(', ')],
          node: trigger,
          result,
          ruleName: name,
        });
      }
    }
  },
  messages,
  meta,
  name,
});
