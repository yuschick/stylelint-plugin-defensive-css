import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { isStandardSyntaxDeclaration } from '@package-lib/css-context';
import { getIfsWithoutElse, getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

/**
 * Requires an `else` in every `if()`, because when no condition matches,
 * browsers lose the declaration, and an earlier one doesn't replace it.
 *
 * Reports:
 * - an `if()` without an `else`, at any depth, such as in `calc()`, in the
 *   fallback of a `var()` or in another `if()`, whose own `else` doesn't cover it
 * - the same in a custom property, whose value is then empty or invalid
 *   depending on the browser, so the fallback of a `var()` may not apply
 * - conditions that seem to cover every case, such as `media(width < 40em)` and
 *   `media(width >= 40em)`, because the last one can be the `else`
 *
 * Allows:
 * - an `else` in any position
 * - an empty `else:`, which is an explicit choice, and leaves out part of a
 *   value, as in `padding: 10px if(style(--wide): 20px; else:)`
 * - a condition whose result is unknown, such as `var(--condition)`
 * - what only a preprocessor can resolve, such as `if($wide, 20px, 10px)` and
 *   Sass's `if(sass($wide): 20px)`
 */
export const requireIfElse: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    root.walkDecls((decl) => {
      // Most values have no `if()`, so skip them before parsing
      if (!/if\(/i.test(decl.value) || !isStandardSyntaxDeclaration(decl)) {
        return;
      }

      const valueOffset = getValueOffset(decl);

      for (const { end, start } of getIfsWithoutElse(decl)) {
        report({
          endIndex: valueOffset + end,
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
});
