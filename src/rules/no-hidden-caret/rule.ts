import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getOwner } from '@package-lib/css-context';
import { getFlatSelectors } from '@package-lib/css-selectors';
import {
  findTransparentColor,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnoredSelector } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { isUneditable } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/**
 * Disallows an invisible caret, which shows people where they are typing and
 * may be the only sign that a text field has focus.
 *
 * Reports:
 * - a `caret-color`, or a color in `caret`, that is `transparent` or whose
 *   alpha is written as zero, such as `#0000` or `rgb(0 0 0 / 0%)`, on the
 *   color, for any selector, because fields inherit it
 *
 * Allows:
 * - a style rule whose flat selectors all name a field nobody types in, with
 *   `:disabled`, `:read-only`, `[disabled]`, `[readonly]`, `[aria-disabled]`
 *   or `[aria-readonly]`, or the same as `:not(:enabled)` or
 *   `:not(:read-write)`, on the field or around it
 * - a keyframe, which hides the caret only for a moment
 * - a color the plugin can't read, such as `var(--caret)`, `color-mix()` or
 *   `light-dark()`
 * - a declaration whose selector can't be known, such as in a mixin
 * - a style rule whose flat selectors all match `ignore`
 */
export const noHiddenCaret: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    root.walkDecls(/^caret(?:-color)?$/i, (decl) => {
      const color = findTransparentColor(decl);

      if (!color) {
        return;
      }

      const owner = getOwner(decl);

      if (
        owner.kind !== 'style-rule' ||
        getFlatSelectors(owner).every(isUneditable) ||
        matchesIgnoredSelector({ decl, patterns: ignore })
      ) {
        return;
      }

      const valueOffset = getValueOffset(decl);

      report({
        endIndex: valueOffset + color.end,
        index: valueOffset + color.start,
        message: messages.rejected,
        messageArgs: [getValueSource(decl).slice(color.start, color.end)],
        node: decl,
        result,
        ruleName: name,
      });
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
