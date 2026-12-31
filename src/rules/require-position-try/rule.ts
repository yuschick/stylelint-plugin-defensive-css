import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { ContextNode } from '@package-lib/css-context';
import { ancestors, uncoveredTriggers } from '@package-lib/css-context';
import {
  findKeywords,
  getAnchorSides,
  getValueEnd,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnoredSelector } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import { normalizeProperty } from '@package-utils/property';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { isInset, isOuterArea, isOuterInset } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/**
 * Requires a fallback position for an element placed beside its anchor, so a
 * tooltip or menu near the edge of the screen moves instead of covering its
 * anchor or leaving the screen.
 *
 * Reports:
 * - a `position-area` with a row or column beside the anchor, such as `top` or
 *   `bottom span-right`, that applies anywhere a `position-try-fallbacks` or
 *   `position-try` doesn't, among the declarations that style the same element
 * - an inset at the anchor's far side, such as `top: anchor(bottom)`, on its
 *   own, in a shorthand such as `inset`, or in a calculation such as
 *   `calc(anchor(bottom) + 8px)`, in the same way
 * - the first of these in each block, because one fallback covers them all
 *
 * Allows:
 * - an element on top of its anchor, such as `position-area: center` or
 *   `span-top`, or `top: anchor(top)`, which includes most sliding indicators
 * - any `position-try-fallbacks` or `position-try` value, including `none`,
 *   which is an explicit choice. `position-try-order` and `position-visibility`
 *   aren't enough, because neither gives the element another position.
 * - `position-anchor`, `anchor-size()` or `anchor-center` alone, which don't
 *   put the element beside its anchor
 * - fallbacks from a rule that styles the same element: a nested `& {}`, or
 *   the parent of a rule that narrows it, such as `&.b` or `&:hover`, but not
 *   `&::before`, which is a different element
 * - fallbacks under a condition the plugin can't compare with the placement's
 * - a placement the plugin can't read, such as `var(--area)`
 * - a rule with content the plugin can't read, such as `@include`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, a keyframe, and a `@position-try`, which is a
 *   fallback itself
 * - a style rule whose flat selectors all match `ignore`
 *
 * A logical property or side is read in a horizontal, left-to-right writing
 * mode.
 */
export const requirePositionTry: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;
    const reportedBlocks = new Set<ContextNode | undefined>();

    for (const { ruleNode, trigger } of uncoveredTriggers({
      pairs: [{ isRequirement, isTrigger }],
      root,
    })) {
      const [block] = ancestors(trigger);

      if (
        reportedBlocks.has(block) ||
        matchesIgnoredSelector({ decl: trigger, patterns: ignore })
      ) {
        continue;
      }

      reportedBlocks.add(block);
      report({
        endIndex: getValueEnd(trigger),
        index: 0,
        message: messages.rejected,
        messageArgs: [ruleNode.selector],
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
  const prop = normalizeProperty(decl.prop);

  if (prop === 'position-area') {
    return isOuterArea(findKeywords(decl) ?? []);
  }

  // Checked first, so the values of other properties aren't parsed
  return isInset(prop) && isOuterInset({ prop, sides: getAnchorSides(decl) });
}

function isRequirement(decl: Declaration): boolean {
  const prop = normalizeProperty(decl.prop);

  return prop === 'position-try' || prop === 'position-try-fallbacks';
}
