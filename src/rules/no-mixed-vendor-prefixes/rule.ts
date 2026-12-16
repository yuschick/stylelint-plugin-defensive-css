/**
 * @author Daniel Yuschick
 * @fileoverview Rule to disallow grouping multiple vendor prefixes in a single selector.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { SeverityProps } from '@package-utils/types';
import { severityOption } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findVendorPrefixes } from './utils';

const { report, validateOptions } = stylelint.utils;

export const noMixedVendorPrefixes: Rule = (
  primaryOption,
  secondaryOptions: SeverityProps = {},
) => {
  return (root, result) => {
    const hasValidOptions = validateOptions(
      result,
      name,
      {
        actual: primaryOption,
        possible: [true, false],
      },
      {
        actual: secondaryOptions,
        optional: true,
        possible: severityOption,
      },
    );

    if (!hasValidOptions) {
      return;
    }

    const { severity } = secondaryOptions;

    root.walkRules((ruleNode) => {
      const { selector } = ruleNode;
      const hasMultiplePrefixes = findVendorPrefixes(selector);

      if (hasMultiplePrefixes) {
        report({
          message: messages.rejected(selector),
          node: ruleNode,
          result,
          ruleName: name,
          severity,
          word: selector,
        });
      }
    });
  };
};

noMixedVendorPrefixes.ruleName = name;
noMixedVendorPrefixes.messages = messages;
noMixedVendorPrefixes.meta = meta;
