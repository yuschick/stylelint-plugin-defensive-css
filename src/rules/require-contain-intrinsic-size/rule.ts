import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { uncoveredTriggers } from '@package-lib/css-context';
import {
  findKeywords,
  getValueEnd,
  isContentSize,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnoredSelector } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import { normalizeProperty } from '@package-utils/property';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/** Properties that reserve a height, or decide not to, whatever their value */
const reservingProperties: ReadonlySet<string> = new Set([
  'contain-intrinsic-block-size',
  'contain-intrinsic-height',
  'contain-intrinsic-size',
  'min-block-size',
  'min-height',
]);

/**
 * Requires a height to reserve for content the browser skips while it's off
 * the screen, so the page doesn't grow and its scrollbar doesn't jump as
 * someone scrolls.
 *
 * Reports:
 * - `content-visibility: auto` that applies anywhere a reserved height
 *   doesn't, among the declarations that style the same element
 * - a `height` that depends on the content, such as `auto`, as if it weren't
 *   there, because skipped content has no height
 * - an element with only a `contain-intrinsic-width` or `max-height`
 *
 * Allows:
 * - any `contain-intrinsic-size`, `contain-intrinsic-height` or `min-height`,
 *   or their logical versions, including `none` and `0`, which are an explicit
 *   choice
 * - any other `height` or `block-size`
 * - an `aspect-ratio` such as `16 / 9`, which gives a height from the width,
 *   but not `auto`
 * - `content-visibility: hidden`, which hides the content until it's changed
 * - heights from a rule that styles the same element: a nested `& {}`, or the
 *   parent of a rule that narrows it, such as `&.b`
 * - heights under a condition the plugin can't compare with the visibility's
 * - a value the plugin can't read, such as `var(--visibility)`
 * - a rule with content the plugin can't read, such as `@include`
 * - a rule only a preprocessor reads, such as an SCSS `%placeholder` or a Less
 *   mixin such as `.mixin()`, and a keyframe
 * - a style rule whose flat selectors all match `ignore`
 */
export const requireContainIntrinsicSize: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    for (const { ruleNode, trigger } of uncoveredTriggers({
      pairs: [{ isRequirement, isTrigger }],
      root,
    })) {
      if (matchesIgnoredSelector({ decl: trigger, patterns: ignore })) {
        continue;
      }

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
  return (
    normalizeProperty(decl.prop) === 'content-visibility' &&
    findKeywords(decl)?.join(' ') === 'auto'
  );
}

function isRequirement(decl: Declaration): boolean {
  const prop = normalizeProperty(decl.prop);

  return (
    reservingProperties.has(prop) ||
    (['aspect-ratio', 'block-size', 'height'].includes(prop) &&
      !isContentSize(decl))
  );
}
