import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { ancestors } from '@package-lib/css-context';
import { getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { matchesIgnorePattern } from '@package-utils/ignore';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { getFixedValue, getRawFrTracks } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: (string | RegExp)[];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [
    (value: unknown) => {
      return typeof value === 'string' || value instanceof RegExp;
    },
  ],
};

/**
 * Requires `minmax(0, 1fr)` instead of `1fr` for grid columns, so a long word
 * or a wide image can't force a column to grow past its share.
 *
 * Reports:
 * - a `1fr` column in `grid-template-columns` or `grid-auto-columns`, on its
 *   own, in `repeat()` or as a fallback such as `var(--size, 1fr)`
 *
 * Allows:
 * - a `1fr` in `minmax()` or `fit-content()`
 * - other sizes in `fr`, such as `2fr`
 * - rows, and the `grid` and `grid-template` shorthands
 * - a `1fr` the plugin can't judge, such as in Sass arithmetic or an argument
 *   to a Sass function
 * - rules whose selector, or a parent's, matches `ignore`
 */
export const requireGridMinmax: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    root.walkDecls(/^grid-(?:auto|template)-columns$/i, (decl) => {
      const tracks = getRawFrTracks(decl);
      const [firstTrack] = tracks;
      const lastTrack = tracks.at(-1);

      if (!firstTrack || !lastTrack) {
        return;
      }

      const isIgnored = ancestors(decl).some(
        (ancestor) =>
          ancestor.type === 'rule' &&
          matchesIgnorePattern({ patterns: ignore, value: ancestor.selector }),
      );

      if (isIgnored) {
        return;
      }

      const valueOffset = getValueOffset(decl);

      // Reported once per declaration, because one fix replaces every `1fr`
      report({
        endIndex: valueOffset + lastTrack.end,
        fix: () => {
          decl.value = getFixedValue(decl);
        },
        index: valueOffset + firstTrack.start,
        message: messages.rejected,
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
