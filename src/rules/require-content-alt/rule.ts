import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getCondition, getOwner } from '@package-lib/css-context';
import { getFlatSelectors } from '@package-lib/css-selectors';
import { findContentSymbol, getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnoredSelector } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import { isUsedOutsidePrint } from '@package-utils/print';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { canHaveAlternativeText, isAnnounced, isFallback } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/**
 * Requires alternative text for a symbol in `content`, so the author decides
 * what a screen reader says. Without it, the symbol becomes part of the
 * element's name, and is read by a name of its own, such as "north east arrow".
 * https://drafts.csswg.org/css-content/#alt
 *
 * Reports:
 * - an emoji or a symbol such as `→`, `×` or `✔` in the `content` of a
 *   pseudo-element, alone or with words, written as itself or as an escape,
 *   once for each declaration, on the first symbol
 * - one after a `content` with alternative text in the same block, because the
 *   last one wins
 *
 * Allows:
 * - any alternative text, including `""`, which is an explicit choice
 * - a fallback, when a `content` directly beside it wins over it
 * - one only for browsers without alternative text, such as in
 *   `@supports not (content: "" / "")`
 * - words, punctuation such as `•` or `›`, ASCII symbols such as `+`,
 *   currencies, and `©`, `®`, `™` and `°`, whose names say what they mean
 * - icon fonts, whose characters have no name to read, and images, which are
 *   silent without alternative text
 * - an element, such as `.icon`, where browsers ignore a string
 * - a style rule whose flat selectors are all inside `[aria-hidden="true"]`
 * - styles only for print, and a keyframe
 * - a value or condition the plugin can't read, such as `var(--icon, "→")` or
 *   SCSS `$icon`
 * - a style rule whose flat selectors all match `ignore`
 */
export const requireContentAlt: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    root.walkDecls(/^content$/i, (decl) => {
      const contentSymbol = findContentSymbol(decl);

      if (!contentSymbol || isFallback(decl)) {
        return;
      }

      const condition = getCondition(decl);
      const owner = getOwner(decl);

      if (
        owner.kind !== 'style-rule' ||
        !getFlatSelectors(owner).some(isAnnounced) ||
        !isUsedOutsidePrint(condition) ||
        !canHaveAlternativeText(condition) ||
        matchesIgnoredSelector({ decl, patterns: ignore })
      ) {
        return;
      }

      const valueOffset = getValueOffset(decl);

      report({
        endIndex: valueOffset + contentSymbol.end,
        index: valueOffset + contentSymbol.start,
        message: messages.rejected,
        messageArgs: [contentSymbol.symbol],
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
