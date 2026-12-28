import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getOwner, uncoveredTriggers } from '@package-lib/css-context';
import { getFlatSelectors } from '@package-lib/css-selectors';
import { findKeywords, getValueEnd } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnoredSelector } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import { normalizeProperty } from '@package-utils/property';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { isMaximum, isMinimum, isSelect } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/** What a field needs, with the limits to ask for when it's missing */
const pairs = [
  {
    isRequirement: (decl: Declaration) => isMinimum(decl) || isMaximum(decl),
    isTrigger,
    limits: '"min-width" and "max-width"',
  },
  { isRequirement: isMinimum, isTrigger, limits: '"min-width"' },
  { isRequirement: isMaximum, isTrigger, limits: '"max-width"' },
];

/**
 * Requires a minimum and a maximum width for a field sized by its content, so
 * it doesn't collapse when it's empty or overflow when its value is long.
 *
 * Reports:
 * - `field-sizing: content` that applies anywhere a minimum or a maximum width
 *   doesn't, among the declarations that style the same element, once, naming
 *   the limits that are missing
 * - a `width` that depends on the content, such as `auto` or `fit-content`, as
 *   if it weren't there
 * - a field with limits only on its height, because its width still collapses
 *
 * Allows:
 * - any `min-width` and `max-width`, or their logical versions, including `0`
 *   and `none`, which are an explicit choice
 * - any other `width` or `inline-size`, which is both limits
 * - a style rule whose flat selectors all style a `select`, which is as wide as
 *   its longest option without `field-sizing: content`
 * - limits from a rule that styles the same element: a nested `& {}`, or the
 *   parent of a rule that narrows it, such as `&.b` or `&:focus`
 * - limits under a condition the plugin can't compare with the sizing's
 * - a value the plugin can't read, such as `width: var(--width)`
 * - a rule with content the plugin can't read, such as `@include`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, and a keyframe
 * - a style rule whose flat selectors all match `ignore`
 */
export const requireFieldSizingLimits: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    for (const { pair, ruleNode, trigger } of uncoveredTriggers({
      pairs,
      root,
    })) {
      if (matchesIgnoredSelector({ decl: trigger, patterns: ignore })) {
        continue;
      }

      report({
        endIndex: getValueEnd(trigger),
        index: 0,
        message: messages.rejected,
        messageArgs: [pair.limits, ruleNode.selector],
        node: trigger,
        result,
        ruleName: name,
      });
    }
  },
  messages,
  meta,
  name,
  possibleOptions,
});

function isTrigger(decl: Declaration): boolean {
  if (
    normalizeProperty(decl.prop) !== 'field-sizing' ||
    findKeywords(decl)?.join(' ') !== 'content'
  ) {
    return false;
  }

  const owner = getOwner(decl);

  return (
    owner.kind !== 'style-rule' || !getFlatSelectors(owner).every(isSelect)
  );
}
