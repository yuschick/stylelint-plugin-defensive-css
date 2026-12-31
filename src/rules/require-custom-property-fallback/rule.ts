import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnorePattern } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { getMissingFallbacks } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/**
 * Requires every `var()` to have a fallback, so a custom property that isn't
 * defined can't leave the declaration without a value.
 *
 * Reports:
 * - a `var()` without a fallback, at any depth, such as `--b` in
 *   `var(--a, var(--b))`, in any letter case
 * - a `var()` in an SCSS variable, which is copied where the variable is
 *   used, out of the rule's sight
 *
 * Allows:
 * - a fallback of any kind, including an empty one, as in `var(--a,)`
 * - a `var()` in a custom property's own value, such as
 *   `--button-bg: var(--brand)`, which is invalid without `--brand`, so the
 *   fallback where `--button-bg` is used applies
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
        // A custom property is invalid when its `var()` is, so the fallback
        // where it's used applies, and that `var()` is checked there
        // https://drafts.csswg.org/css-variables/#invalid-variables
        if (decl.prop.startsWith('--')) {
          return;
        }

        // Most values have no `var()`, so skip them before parsing
        if (!/var\(/i.test(decl.value)) {
          return;
        }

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
