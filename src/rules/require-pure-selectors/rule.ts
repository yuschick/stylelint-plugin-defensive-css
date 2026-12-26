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
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findImpureElement } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignoreAttributeModifiers?: boolean;
  ignoreElements?: ListOption<string>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignoreAttributeModifiers: (value: unknown) => typeof value === 'boolean',
  ignoreElements: [(value: unknown) => typeof value === 'string'],
};

/**
 * Requires selectors to target classes or IDs instead of elements, so styles
 * don't depend on the HTML structure.
 *
 * Reports:
 * - a selector made only of elements, attributes or `*`, such as `div` or
 *   `ul > li`, at its first element
 * - the same in a nested rule whose parents add no class or ID, such as
 *   `span` in `div { span {} }`
 *
 * Allows:
 * - an element beside a class or ID, such as `.card button`, and its nested
 *   form `.card { button {} }`. To report any element, use Stylelint's
 *   `selector-max-type: [0, { ignoreTypes }]`.
 * - a nested selector that adds nothing impure itself, such as `&:hover` in
 *   `div { &:hover {} }`, because only `div` needs to change
 * - elements in `ignoreElements`, in any letter case, and with
 *   `ignoreAttributeModifiers`, an element with an attribute, such as
 *   `button[disabled]`, nested or not. The element on its own, such as
 *   `button` in `button { &[disabled] {} }`, is still reported.
 * - a nested selector only a preprocessor can resolve, and keyframes
 */
export const requirePureSelectors: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignoreAttributeModifiers, ignoreElements = [] } = secondaryOptions;
    const options = {
      ignoreAttributeModifiers,
      ignoreElements: [ignoreElements].flat(),
    };

    for (const ruleNode of styleRules(root)) {
      for (const selector of getSelectors(ruleNode)) {
        const impureNode = findImpureElement({ ...options, selector });

        if (!impureNode) {
          continue;
        }

        // A parent may add the class or ID that makes the selector pure
        const hasImpureResult = resolveSelector({ ruleNode, selector })?.some(
          (resolved) => findImpureElement({ ...options, selector: resolved }),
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
