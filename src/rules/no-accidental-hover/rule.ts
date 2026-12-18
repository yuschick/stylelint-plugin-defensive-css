/**
 * @author Daniel Yuschick
 * @fileoverview Rule to disallow accidental use of :hover outside of appropriate media queries.
 * @license MIT
 */

import type { Rule as RuleNode } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { Condition, Guard } from '@package-lib/css-context';
import {
  getCondition,
  getCoverage,
  getOwnDeclarations,
} from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

// Any input that can hover counts, not only the primary one
const hoverGuards = [
  { feature: 'hover', value: 'hover' },
  { feature: 'any-hover', value: 'hover' },
] satisfies [Guard, ...Guard[]];

// The declarations decide when a rule applies, so `.a:hover { @media … }` is
// judged by the conditions its declarations have. Content the plugin can't
// read, such as an `@include`, may hold a guard, so it gives no condition.
function findDeclConditions(ruleNode: RuleNode): Condition[] | undefined {
  const { decls, unresolved } = getOwnDeclarations(ruleNode);

  if (decls.length > 0) {
    return decls.map(getCondition);
  }

  if (unresolved.length > 0) {
    return undefined;
  }

  // TODO: judge nested rules by their resolved selectors once the Milestone 3 selector module lands
  return [getCondition(ruleNode)];
}

export const noAccidentalHover: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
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

      const declConditions = findDeclConditions(ruleNode);

      if (!declConditions) {
        return;
      }

      // An unknown condition, such as an SCSS `@include`, is never reported
      const isUnguarded = declConditions.some(
        (condition) =>
          getCoverage({ condition, within: hoverGuards }) === 'not-covered',
      );

      if (!isUnguarded) {
        return;
      }

      report({
        message: messages.rejected,
        messageArgs: [selector],
        node: ruleNode,
        result,
        ruleName: name,
        word: selector,
      });
    });
  },
  messages,
  meta,
  name,
});
