import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getCondition,
  getOwnDeclarations,
  getParentDeclarations,
  isCoveredOrUnknown,
  isOwnedByParent,
  isStandardSyntaxDeclaration,
  styleRules,
} from '@package-lib/css-context';
import {
  findKeywords,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { getScrollableAxes } from '@package-utils/overflow';
import { normalizeProperty } from '@package-utils/property';
import type { SeverityProps } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  y?: boolean | [boolean, SeverityProps];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  y: [(value: unknown) => validateBasicOption(value)],
};

/**
 * Requires `scrollbar-gutter` wherever a box can scroll vertically, so a
 * scrollbar that appears as content grows doesn't shift the layout.
 *
 * Reports:
 * - an `overflow`, `overflow-y` or `overflow-block` of `auto`, `scroll` or
 *   `overlay` on the y axis where a `scrollbar-gutter` doesn't apply
 *   everywhere the overflow does, among the declarations that style the same
 *   element. The shorthand's second value, or its only one, is the y axis.
 *
 * Allows:
 * - overflow only on the x axis, such as `overflow-x: auto` or `overflow:
 *   auto hidden`, because `scrollbar-gutter` reserves space only for the
 *   scrollbar at the inline edges, which is the vertical one
 *   https://drafts.csswg.org/css-overflow/#scrollbar-gutter-property
 * - any `scrollbar-gutter` value, including `auto`, which is an explicit
 *   choice
 * - the rule turned off for the y axis with `y: false`
 * - `scrollbar-gutter` from a rule that styles the same element: a nested
 *   `& {}`, or the parent of a rule that narrows it, such as `&.b` or
 *   `&:hover`
 * - `scrollbar-gutter` under a condition the plugin can't compare with the
 *   overflow's
 * - an overflow the plugin can't read, such as `var(--overflow)`
 * - a rule with content the plugin can't read, such as `@include`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, and a keyframe, which isn't an element
 *
 * A logical property is read in a horizontal writing mode, so block is y.
 */
export const requireScrollbarGutter: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { y: option } = secondaryOptions;

    if (option === false) {
      return;
    }

    for (const ruleNode of styleRules(root)) {
      // Its declarations are judged with its parent's, as the same element
      if (isOwnedByParent(ruleNode)) {
        continue;
      }

      const own = getOwnDeclarations(ruleNode);
      const fromParents = getParentDeclarations(ruleNode);

      // Content the plugin can't read, such as an `@include`, may set it
      if (own.unresolved.length > 0 || fromParents.unresolved.length > 0) {
        continue;
      }

      const requirements = [...fromParents.decls, ...own.decls]
        .filter((decl) => normalizeProperty(decl.prop) === 'scrollbar-gutter')
        .map(getCondition);

      for (const trigger of own.decls) {
        const isScrollableY = getScrollableAxes({
          keywords: findTriggerKeywords(trigger),
          prop: normalizeProperty(trigger.prop),
        }).includes('y');

        if (
          !isScrollableY ||
          isCoveredOrUnknown({ condition: getCondition(trigger), requirements })
        ) {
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
          // Without a severity of its own, the axis takes the rule's
          severity: Array.isArray(option) ? option[1].severity : undefined,
        });
      }
    }
  },
  messages,
  meta,
  name,
  possibleOptions,
});

// Only an overflow can be a trigger, so other values aren't parsed
function findTriggerKeywords(decl: Declaration): string[] {
  if (
    !normalizeProperty(decl.prop).startsWith('overflow') ||
    !isStandardSyntaxDeclaration(decl)
  ) {
    return [];
  }

  return findKeywords(decl) ?? [];
}
