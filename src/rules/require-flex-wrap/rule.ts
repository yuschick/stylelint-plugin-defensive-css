import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getCondition,
  getCoverage,
  getOwnDeclarations,
  styleRules,
} from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import { normalizeProperty } from '@package-utils/property';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { isFlexDisplay, isWrapRequirement } from './utils';

const { report } = stylelint.utils;

/**
 * Requires flex containers to say how their items wrap, so a row of items
 * that outgrows its container is a deliberate choice, not an accident.
 *
 * Reports:
 * - `display: flex` or `inline-flex` that applies anywhere a `flex-wrap`, or a
 *   `flex-flow` that sets wrapping, doesn't, among the rule's own
 *   declarations. `.a { display: flex; @media (min-width: 40em) { flex-wrap:
 *   wrap } }` is reported, because nothing wraps below 40em.
 * - each `display` that isn't covered, so a container that changes display in
 *   a condition can be reported more than once
 *
 * Allows:
 * - `flex-wrap: nowrap`, which is an explicit choice
 * - a container whose direction is `column` or `column-reverse` wherever its
 *   `display` applies
 * - wrapping set under a condition the plugin can't compare with the
 *   `display`'s, such as `(width < 40em)` and `(width >= 40em)`, which may
 *   together cover every width, or a custom media query
 * - a rule with content the plugin can't read, such as `@include`, which may
 *   set `flex-wrap`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, whose declarations style whatever includes it
 * - a keyframe, such as `from`, which isn't an element
 */
export const requireFlexWrap: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    for (const ruleNode of styleRules(root)) {
      const { decls, unresolved } = getOwnDeclarations(ruleNode);

      // Content the plugin can't read, such as an `@include`, may set `flex-wrap`
      if (unresolved.length > 0) {
        continue;
      }

      const triggers = decls.filter(
        (decl) =>
          normalizeProperty(decl.prop) === 'display' &&
          isFlexDisplay(decl.value.toLowerCase()),
      );
      const [firstRequirement, ...otherRequirements] = decls
        .filter((decl) =>
          isWrapRequirement({
            prop: normalizeProperty(decl.prop),
            value: decl.value.toLowerCase(),
          }),
        )
        .map(getCondition);

      for (const trigger of triggers) {
        const coverage = firstRequirement
          ? getCoverage({
              condition: getCondition(trigger),
              within: [firstRequirement, ...otherRequirements],
            })
          : 'not-covered';

        if (coverage !== 'not-covered') {
          continue;
        }

        report({
          message: messages.rejected,
          messageArgs: [ruleNode.selector],
          node: trigger,
          result,
          ruleName: name,
          word: ruleNode.selector,
        });
      }
    }
  },
  messages,
  meta,
  name,
});
