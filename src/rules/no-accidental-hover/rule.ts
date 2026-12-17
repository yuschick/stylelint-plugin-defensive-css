/**
 * @author Daniel Yuschick
 * @fileoverview Rule to disallow accidental use of :hover outside of appropriate media queries.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import { hasMatchingAncestor } from '@package-utils/traversal';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

export const noAccidentalHover: Rule = createRule<SeverityProps>({
  lint: ({ result, root, secondaryOptions }) => {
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
