import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { styleRules } from '@package-lib/css-context';
import {
  getSelectors,
  resolveSelector,
  toSelectorText,
} from '@package-lib/css-selectors';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findImpureElement } from './utils';

const { report } = stylelint.utils;

export interface SecondaryOptions extends SeverityProps {
  ignoreAttributeModifiers?: boolean;
  /**
   * @deprecated Use the 'ignoreAttributeModifiers' prop instead.
   * The 'ignoreAttributeSelectors' prop will be removed in the next major release.
   */
  ignoreAttributeSelectors?: boolean;
  ignoreElements?: (keyof HTMLElementTagNameMap)[];
  strict?: boolean;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignoreAttributeModifiers: [true, false],
  ignoreAttributeSelectors: [true, false],
  ignoreElements: [(value: unknown) => typeof value === 'string'],
  strict: [true, false],
};

/**
 * Requires selectors to target classes or IDs instead of elements, so styles
 * don't depend on the HTML structure.
 *
 * Reports:
 * - a selector made only of elements, attributes or `*`, such as `div` or
 *   `ul > li`
 * - the same in a nested rule whose parents add no class or ID, such as
 *   `span` in `div { span {} }`
 * - with `strict`, any element, even beside a class, such as `.card button`
 *
 * Allows:
 * - an element beside a class or ID, such as `.card button`, and its nested
 *   form `.card { button {} }`
 * - a nested selector that adds nothing impure itself, such as `&:hover` in
 *   `div { &:hover {} }`, because only `div` needs to change
 * - elements in `ignoreElements`, and attributes with
 *   `ignoreAttributeModifiers`
 * - a nested selector only a preprocessor can resolve
 */
export const requirePureSelectors: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions: options }) => {
    for (const ruleNode of styleRules(root)) {
      const hasNestedAttributeModifier =
        options.ignoreAttributeModifiers &&
        ruleNode.some(
          (child) => child.type === 'rule' && /^&\[/.test(child.selector),
        );

      if (hasNestedAttributeModifier) {
        continue;
      }

      for (const selector of getSelectors(ruleNode)) {
        const impureNode = findImpureElement({ options, selector });

        if (!impureNode) {
          continue;
        }

        // A parent may add the class or ID that makes the selector pure
        const hasImpureResult = resolveSelector({ ruleNode, selector })?.some(
          (resolved) => findImpureElement({ options, selector: resolved }),
        );

        if (!hasImpureResult) {
          continue;
        }

        report({
          endIndex: impureNode.sourceIndex + String(impureNode).trim().length,
          index: impureNode.sourceIndex,
          message: messages.rejected,
          messageArgs: [toSelectorText(selector)],
          node: ruleNode,
          result,
          ruleName: name,
        });
      }
    }
  },
  messages,
  meta,
  name,
  possibleOptions,
});
