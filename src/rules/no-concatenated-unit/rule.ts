import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { isStandardSyntaxDeclaration } from '@package-lib/css-context';
import { getStrayUnits, getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

/**
 * Disallows a unit after a `var()`, because CSS doesn't join the two the way Sass
 * does, and browsers discard the declaration.
 *
 * Reports:
 * - a unit or `%` after `var()` or `env()`, such as `var(--size)px`, at any
 *   depth, also in a custom property, whose value then never works as a
 *   length. A space or a comment between them makes no difference, and
 *   Prettier adds a space.
 * - the same after a math function with one of these in it, such as
 *   `calc(var(--size) * 2)px`
 *
 * Allows:
 * - multiplying by one of the unit, such as `calc(var(--size) * 1px)`
 * - a keyword after `var()`, such as `var(--width)solid`, and the units that are
 *   also keywords: `cap`, `ex`, `in` and `x`, as in
 *   `linear-gradient(var(--angle) in oklab, …)`
 * - a function without `var()` or `env()`, such as `calc(1 + 2)px`, which
 *   Stylelint's `declaration-property-value-no-unknown` reports
 * - two properties, such as `var(--size)var(--unit)`, whose values are unknown
 * - a function or interpolation only a preprocessor can resolve, such as SCSS
 *   `#{$size}px`, which does join them
 */
export const noConcatenatedUnit: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    root.walkDecls((decl) => {
      // Most values have neither function, so skip them before parsing
      if (
        !/(?:env|var)\(/i.test(decl.value) ||
        !isStandardSyntaxDeclaration(decl)
      ) {
        return;
      }

      const valueOffset = getValueOffset(decl);

      for (const { end, expression, start, unit } of getStrayUnits(decl)) {
        report({
          endIndex: valueOffset + end,
          index: valueOffset + start,
          message: messages.rejected,
          messageArgs: [unit, expression],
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
});
