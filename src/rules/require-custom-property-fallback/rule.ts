import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { matchesIgnorePattern } from '@package-utils/ignore';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { getMissingFallbacks } from './utils';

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
 * Requires every `var()` to have a fallback, so a custom property that isn't
 * defined can't leave the declaration without a value.
 *
 * Reports:
 * - a `var()` without a fallback, at any depth, such as `--b` in
 *   `var(--a, var(--b))`
 *
 * Allows:
 * - a fallback of any kind, including an empty one, as in `var(--a,)`
 * - `var()` in a string or a comment, and functions whose name only ends in
 *   `var`
 * - a name only a preprocessor can resolve, such as `var(--#{$prefix}-size)`
 * - a `var()` that matches `ignore` when written as `var(--name)`
 */
export const requireCustomPropertyFallback: Rule = createRule<SecondaryOptions>(
  {
    lint: ({ result, root, secondaryOptions }) => {
      const { ignore = [] } = secondaryOptions;

      root.walkDecls((decl) => {
        const valueOffset = getValueOffset(decl);

        for (const { end, expression, start } of getMissingFallbacks(decl)) {
          if (matchesIgnorePattern({ patterns: ignore, value: expression })) {
            continue;
          }

          report({
            endIndex: valueOffset + end,
            index: valueOffset + start,
            message: messages.rejected,
            messageArgs: [expression],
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
  },
);
