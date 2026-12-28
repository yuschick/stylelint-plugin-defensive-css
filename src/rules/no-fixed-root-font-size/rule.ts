import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getCondition,
  getOwner,
  isStandardSyntaxDeclaration,
} from '@package-lib/css-context';
import { getSelectors, resolveSelector } from '@package-lib/css-selectors';
import {
  findFixedFontSize,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import { isUsedOutsidePrint } from '@package-utils/print';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { isRootSelector } from './utils';

const { report } = stylelint.utils;

/**
 * Disallows a fixed font size on the root element, because it replaces the
 * text size someone chose in their browser, and every `rem` follows it.
 *
 * Reports:
 * - `font-size`, or the size in `font`, in an absolute unit such as `px` or
 *   `pt`, on `html` or `:root`, alone or with a condition, such as
 *   `html.dark`, `:where(html)` or `html, body`
 * - a function with a fixed length and nothing relative to the chosen size,
 *   such as `calc(10px + 6px)`, or `clamp(14px, 1vw, 18px)`, which follows
 *   only the screen
 *
 * Allows:
 * - a percentage, including `62.5%`, a relative unit such as `rem`, a keyword
 *   such as `medium`, and a function with one of these in it, such as
 *   `calc(100% + 2px)`
 * - a size made only of viewport units, such as `1vw`, which isn't fixed, and
 *   zero
 * - styles only for print, such as `@media print`, where sizes are physical
 * - any other element, such as `body`, `*`, `:host` or `html .card`, which
 *   `rem` doesn't follow or which doesn't name the root
 * - a value, selector or condition the plugin can't read, such as
 *   `var(--size, 16px)`, SCSS `$size` or `@media (--print)`
 */
export const noFixedRootFontSize: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    root.walkDecls(/^font(?:-size)?$/i, (decl) => {
      if (!isStandardSyntaxDeclaration(decl)) {
        return;
      }

      const fixedSize = findFixedFontSize(decl);

      if (!fixedSize) {
        return;
      }

      const owner = getOwner(decl);

      if (owner.kind !== 'style-rule') {
        return;
      }

      const { ruleNode } = owner;
      const isOnRoot = getSelectors(ruleNode).some((selector) =>
        resolveSelector({ ruleNode, selector })?.some(isRootSelector),
      );

      if (!isOnRoot || !isUsedOutsidePrint(getCondition(decl))) {
        return;
      }

      const { end, start } = fixedSize;
      const valueOffset = getValueOffset(decl);

      report({
        endIndex: valueOffset + end,
        index: valueOffset + start,
        message: messages.rejected,
        messageArgs: [getValueSource(decl).slice(start, end)],
        node: decl,
        result,
        ruleName: name,
      });
    });
  },
  messages,
  meta,
  name,
});
