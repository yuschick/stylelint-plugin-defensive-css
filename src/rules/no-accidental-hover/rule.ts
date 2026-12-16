/**
 * @author Daniel Yuschick
 * @fileoverview Rule to disallow accidental use of :hover outside of appropriate media queries.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { hasMatchingAncestor } from '@package-utils/traversal';
import type { SeverityProps } from '@package-utils/types';
import { severityOption } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report, validateOptions } = stylelint.utils;

export const noAccidentalHover: Rule = (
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

      // Skip if no :hover in selector
      if (!selector.includes(':hover')) {
        return;
      }

      // Skip if :hover is inside :not()
      if (/:not\(([^)]*:hover[^)]*)\)/g.test(selector)) {
        return;
      }

      // Check if wrapped in @media (hover: hover) or @media (hover)
      const isWrappedInHoverMedia = hasMatchingAncestor({
        node: ruleNode,
        predicate: (ancestor) =>
          ancestor.type === 'atrule' &&
          ancestor.name === 'media' &&
          /hover(:\s*hover)?/.test(ancestor.params),
      });

      // Report if :hover is not wrapped in appropriate media query
      if (!isWrappedInHoverMedia) {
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

noAccidentalHover.ruleName = name;
noAccidentalHover.messages = messages;
noAccidentalHover.meta = meta;
