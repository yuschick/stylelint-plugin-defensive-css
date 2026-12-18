/**
 * @author Daniel Yuschick
 * @fileoverview Rule to disallow accidental use of :hover outside of appropriate media queries.
 * @license MIT
 */

import type { Rule as RuleNode } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { Condition, Guard } from '@package-lib/css-context';
import { ancestors, getCondition, getCoverage } from '@package-lib/css-context';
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
// judged by the conditions its declarations have
function getDeclConditions(ruleNode: RuleNode): Condition[] {
  const conditions: Condition[] = [];

  ruleNode.walkDecls((decl) => {
    const closestRule = ancestors(decl).find(
      (ancestor) => ancestor.type === 'rule',
    );

    if (closestRule === ruleNode) {
      conditions.push(getCondition(decl));
    }
  });

  // TODO: judge nested rules by their resolved selectors once the Milestone 3 selector module lands
  return conditions.length > 0 ? conditions : [getCondition(ruleNode)];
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

      // An unknown condition, such as an SCSS `@include`, is never reported
      const isUnguarded = getDeclConditions(ruleNode).some(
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
