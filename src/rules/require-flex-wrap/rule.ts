import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { Condition } from '@package-lib/css-context';
import {
  getCondition,
  getCoverage,
  getOwnDeclarations,
  getParentDeclarations,
  isOwnedByParent,
  styleRules,
} from '@package-lib/css-context';
import {
  findKeywords,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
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
 * - `display: flex` or `inline-flex`, or the two-value syntax such as `block
 *   flex`, that applies anywhere a `flex-wrap`, or a `flex-flow` that sets
 *   wrapping, doesn't. `.a { display: flex; @media (min-width: 40em) {
 *   flex-wrap: wrap } }` is reported, because nothing wraps below 40em.
 * - each `display` that isn't covered, so a container that changes display in
 *   a condition can be reported more than once
 *
 * Allows:
 * - `flex-wrap: nowrap`, which is an explicit choice
 * - a container whose direction is `column` or `column-reverse` wherever its
 *   `display` applies
 * - wrapping from a rule that styles the same element: a nested `& {}`, or the
 *   parent of a rule that narrows it, such as `&.b`, `&:hover` or `.theme &`,
 *   because `.a.b` is also `.a`. A descendant, such as `& .b`, is a different
 *   element.
 * - wrapping set under a condition the plugin can't compare with the
 *   `display`'s, such as `(width < 40em)` and `(width >= 40em)`, which may
 *   together cover every width, or a custom media query
 * - a value the plugin can't read, such as `display: var(--display)`, or a
 *   `flex-flow` or `flex-direction` such as `var(--flow)` or `inherit`, which
 *   may set wrapping
 * - a prefixed `display`, such as `-webkit-flex`, a fallback beside the
 *   standard value, which is the one checked
 * - a rule with content the plugin can't read, such as `@include`, which may
 *   set `flex-wrap`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, whose declarations style whatever includes it
 * - a keyframe, such as `from`, which isn't an element
 */
export const requireFlexWrap: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    for (const ruleNode of styleRules(root)) {
      // Its declarations are judged with its parent's, as the same element
      if (isOwnedByParent(ruleNode)) {
        continue;
      }

      const own = getOwnDeclarations(ruleNode);
      const fromParents = getParentDeclarations(ruleNode);

      // Content the plugin can't read, such as an `@include`, may set `flex-wrap`
      if (own.unresolved.length > 0 || fromParents.unresolved.length > 0) {
        continue;
      }

      const triggers = own.decls.filter((decl) => {
        if (normalizeProperty(decl.prop) !== 'display') {
          return false;
        }

        const keywords = findKeywords(decl);

        return keywords !== undefined && isFlexDisplay(keywords);
      });

      if (triggers.length === 0) {
        continue;
      }

      const requirements = [...fromParents.decls, ...own.decls]
        .filter((decl) =>
          isWrapRequirement({
            keywords: findKeywords(decl),
            prop: normalizeProperty(decl.prop),
          }),
        )
        .map(getCondition);

      for (const trigger of triggers) {
        if (isCovered({ requirements, trigger: getCondition(trigger) })) {
          continue;
        }

        // The declaration without its `!important` or `;`
        report({
          endIndex: getValueOffset(trigger) + getValueSource(trigger).length,
          index: 0,
          message: messages.rejected,
          messageArgs: [ruleNode.selector],
          node: trigger,
          result,
          ruleName: name,
        });
      }
    }
  },
  messages,
  meta,
  name,
});

interface IsCoveredOptions {
  requirements: Condition[];
  trigger: Condition;
}

// A requirement may apply wherever the trigger does, or the plugin can't tell
function isCovered({ requirements, trigger }: IsCoveredOptions): boolean {
  const [firstRequirement, ...otherRequirements] = requirements;

  return (
    firstRequirement !== undefined &&
    getCoverage({
      condition: trigger,
      within: [firstRequirement, ...otherRequirements],
    }) !== 'not-covered'
  );
}
