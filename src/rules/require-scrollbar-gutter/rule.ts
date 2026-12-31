import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { uncoveredTriggers } from '@package-lib/css-context';
import { getValueEnd } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { getScrollableAxes } from '@package-utils/overflow';
import { normalizeProperty } from '@package-utils/property';
import type { ToggleOption } from '@package-utils/toggle-option';
import { isToggleOption, toToggle } from '@package-utils/toggle-option';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  y?: ToggleOption;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  y: isToggleOption,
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
 *   `&:hover`, but not `&::before`, which is a different element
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
    const { isEnabled, severity } = toToggle(secondaryOptions.y);

    if (!isEnabled) {
      return;
    }

    for (const { ruleNode, trigger } of uncoveredTriggers({
      pairs: [{ isRequirement, isTrigger }],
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
        severity,
      });
    }
  },
  messages,
  meta,
  name,
  possibleOptions,
});

function isTrigger(decl: Declaration): boolean {
  return getScrollableAxes(decl).includes('y');
}

function isRequirement(decl: Declaration): boolean {
  return normalizeProperty(decl.prop) === 'scrollbar-gutter';
}
