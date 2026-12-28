import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getValueEnd } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnoredSelector } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { getReplacedPaints } from './cascade';
import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/**
 * Requires a shape made with an image mask, such as an icon, to be painted
 * with something Forced Colors Mode keeps. It replaces a background color with
 * the color of the page, so the shape disappears.
 * https://drafts.csswg.org/css-color-adjust/#forced-colors-properties
 *
 * Reports:
 * - a background with a color of the author's own behind a `url()` or
 *   `image-set()` mask, in Forced Colors Mode
 * - `currentColor` and any `color-mix()`, which only Firefox keeps, and
 *   `contrast-color()`
 * - a gradient, even of system colors, which is removed
 * - a mask and a background in different rules, when both have the same flat
 *   selector, or one narrows the other, such as `&.b`
 * - `forced-color-adjust: preserve-parent-color` with a color such as `blue`,
 *   which Firefox still replaces
 *
 * Allows:
 * - a system color, such as `CanvasText`, also under a gradient, or for either
 *   scheme of `light-dark()`
 * - a background image with a `url()`
 * - a fix in the same rule, in a parent it narrows, or in any rule with the
 *   same flat selector, such as in `@media (forced-colors: active)`
 * - `forced-color-adjust: none` on the element, on the element a
 *   pseudo-element belongs to, or on any parent the rule is nested in, because
 *   it's inherited, and `preserve-parent-color` with `currentColor`
 * - a mask made only of gradients, such as a fade, or without a background,
 *   such as on an image
 * - a mask or a background with a value the plugin can't read, such as
 *   `var(--icon)` or `var(--color, blue)`
 * - a rule with content the plugin can't read, such as `@include`, which may
 *   hold the fix
 * - a keyframe, and a rule only a preprocessor reads, such as `%placeholder`
 * - a style rule whose flat selectors all match `ignore`
 */
export const requireForcedColorsMask: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    for (const { ruleNode, trigger } of getReplacedPaints(root)) {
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
