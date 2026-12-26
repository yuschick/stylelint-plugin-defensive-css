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
import type { Axis } from '@package-utils/overflow';
import { getScrollableAxes } from '@package-utils/overflow';
import { normalizeProperty } from '@package-utils/property';
import type { SeverityProps } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { messages, meta, name } from './meta';
import { getOverscrollAxes } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  x?: boolean | [boolean, SeverityProps];
  y?: boolean | [boolean, SeverityProps];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  x: [(value: unknown) => validateBasicOption(value)],
  y: [(value: unknown) => validateBasicOption(value)],
};

/**
 * Requires `overscroll-behavior` wherever a box can scroll, so reaching the
 * end of its scroll doesn't scroll the page behind it by accident.
 *
 * Reports:
 * - an `overflow`, `overflow-x`, `overflow-y`, `overflow-inline` or
 *   `overflow-block` of `auto`, `scroll` or `overlay` on an axis where an
 *   `overscroll-behavior` for that axis doesn't apply everywhere the overflow
 *   does, among the declarations that style the same element. The
 *   shorthand's first value is the x axis and its second the y axis.
 * - each such declaration once, with the severity of its first uncovered axis
 *
 * Allows:
 * - any `overscroll-behavior` value, including `auto`, which is an explicit
 *   choice
 * - an axis turned off with the `x` or `y` option
 * - `overscroll-behavior` from a rule that styles the same element: a nested
 *   `& {}`, or the parent of a rule that narrows it, such as `&.b` or
 *   `&:hover`
 * - `overscroll-behavior` under a condition the plugin can't compare with the
 *   overflow's
 * - an overflow the plugin can't read, such as `var(--overflow)`
 * - a rule with content the plugin can't read, such as `@include`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, and a keyframe, which isn't an element
 *
 * A logical property is read in a horizontal writing mode, so inline is x
 * and block is y.
 */
export const requireOverscrollBehavior: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const checkedAxes = (['x', 'y'] satisfies Axis[]).filter(
      (axis) => secondaryOptions[axis] !== false,
    );

    if (checkedAxes.length === 0) {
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

      const requirements = [...fromParents.decls, ...own.decls].flatMap(
        (decl) =>
          getOverscrollAxes(normalizeProperty(decl.prop)).map((axis) => ({
            axis,
            condition: getCondition(decl),
          })),
      );

      for (const trigger of own.decls) {
        const uncoveredAxis = getScrollableAxes({
          keywords: findTriggerKeywords(trigger),
          prop: normalizeProperty(trigger.prop),
        }).find(
          (axis) =>
            checkedAxes.includes(axis) &&
            !isCoveredOrUnknown({
              condition: getCondition(trigger),
              requirements: requirements
                .filter((requirement) => requirement.axis === axis)
                .map(({ condition }) => condition),
            }),
        );

        if (uncoveredAxis === undefined) {
          continue;
        }

        const option = secondaryOptions[uncoveredAxis];

        // The declaration without its `!important` or `;`
        report({
          endIndex: getValueOffset(trigger) + getValueSource(trigger).length,
          index: 0,
          message: messages.rejected,
          messageArgs: [ruleNode.selector],
          node: trigger,
          result,
          ruleName: name,
          // Without a severity of its own, an axis takes the rule's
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
