/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require :focus-visible instead of :focus for better keyboard navigation.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import {
  hasFocusPseudoClass,
  hasAcceptableFocusPseudoClass,
  isFocusInsideNot,
} from './utils';

const { report } = stylelint.utils;

export const requireFocusVisible: Rule = createRule<SeverityProps>({
  lint: ({ result, root, secondaryOptions }) => {
    const { severity } = secondaryOptions;

    root.walkRules((ruleNode) => {
      const { selector } = ruleNode;

      // Skip if no :focus pseudo-class
      if (!hasFocusPseudoClass(selector)) {
        return;
      }

      // Skip if already using :focus-visible or :focus-within
      if (hasAcceptableFocusPseudoClass(selector)) {
        return;
      }

      // Skip if :focus is inside :not() - usually intentional
      if (isFocusInsideNot(selector)) {
        return;
      }

      // Report the violation
      report({
        message: messages.rejected,
        messageArgs: [selector],
        node: ruleNode,
        result,
        ruleName: name,
        severity,
        word: selector,
      });
    });
  },
  messages,
  meta,
  name,
});
