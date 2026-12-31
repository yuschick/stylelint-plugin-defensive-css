import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnoredSelector } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { getFixedValue, getRawFrTracks } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/**
 * Requires `minmax(0, 1fr)` instead of `1fr` for grid columns, so a long word
 * or a wide image can't force a column to grow past its share.
 *
 * Reports:
 * - each `1fr` column in `grid-template-columns` or `grid-auto-columns`, in
 *   any letter case, on its own, in `repeat()` or as a fallback such as
 *   `var(--size, 1fr)`
 *
 * Allows:
 * - a `1fr` in `minmax()` or `fit-content()`
 * - other sizes in `fr`, such as `2fr`
 * - rows, and the `grid` and `grid-template` shorthands
 * - a `1fr` the plugin can't judge, such as in Sass arithmetic or an argument
 *   to a Sass function
 * - a style rule whose flat selectors all match `ignore`, so
 *   `.list { .grid {} }` is compared as `.list .grid`
 */
export const requireGridMinmax: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    root.walkDecls(/^grid-(?:auto|template)-columns$/i, (decl) => {
      const tracks = getRawFrTracks(decl);

      if (tracks.length === 0) {
        return;
      }

      if (matchesIgnoredSelector({ decl, patterns: ignore })) {
        return;
      }

      const valueOffset = getValueOffset(decl);

      for (const { end, start } of tracks) {
        report({
          endIndex: valueOffset + end,
          // Each fix replaces every `1fr`, so the ones after the first find
          // nothing left to change
          fix: () => {
            decl.value = getFixedValue(decl);
          },
          index: valueOffset + start,
          message: messages.rejected,
          node: decl,
          result,
          ruleName: name,
        });
      }
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
