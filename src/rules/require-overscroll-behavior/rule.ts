import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { uncoveredTriggers } from '@package-lib/css-context';
import { getValueEnd } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { Axis } from '@package-utils/overflow';
import { getScrollableAxes } from '@package-utils/overflow';
import { normalizeProperty } from '@package-utils/property';
import type { ToggleOption } from '@package-utils/toggle-option';
import { isToggleOption, toToggle } from '@package-utils/toggle-option';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { getOverscrollAxes } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  x?: ToggleOption;
  y?: ToggleOption;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  x: isToggleOption,
  y: isToggleOption,
};

const axes: Axis[] = ['x', 'y'];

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
 *   `&:hover`, but not `&::before`, which is a different element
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
    const pairs = axes
      .map((axis) => ({
        ...toToggle(secondaryOptions[axis]),
        isRequirement: ({ prop }: Declaration) =>
          getOverscrollAxes(normalizeProperty(prop)).includes(axis),
        isTrigger: (decl: Declaration) =>
          getScrollableAxes(decl).includes(axis),
      }))
      .filter(({ isEnabled }) => isEnabled);

    if (pairs.length === 0) {
      return;
    }

    for (const { pair, ruleNode, trigger } of uncoveredTriggers({
      pairs,
      root,
    })) {
      report({
        endIndex: getValueEnd(trigger),
        index: 0,
        message: messages.rejected,
        messageArgs: [ruleNode.selector],
        node: trigger,
        result,
        ruleName: name,
        severity: pair.severity,
      });
    }
  },
  messages,
  meta,
  name,
  possibleOptions,
});
