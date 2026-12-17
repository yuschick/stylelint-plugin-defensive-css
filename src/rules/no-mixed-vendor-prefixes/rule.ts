/**
 * @author Daniel Yuschick
 * @fileoverview Rule to disallow grouping multiple vendor prefixes in a single selector.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findVendorPrefixes } from './utils';

const { report } = stylelint.utils;

export const noMixedVendorPrefixes: Rule = createRule<SeverityProps>({
  lint: ({ result, root, secondaryOptions }) => {
    const { severity } = secondaryOptions;

    root.walkRules((ruleNode) => {
      const { selector } = ruleNode;
      const hasMultiplePrefixes = findVendorPrefixes(selector);

      if (hasMultiplePrefixes) {
        report({
          message: messages.rejected,
          messageArgs: [selector],
          node: ruleNode,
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
