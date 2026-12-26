import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getOwner,
  isStandardSyntaxDeclaration,
} from '@package-lib/css-context';
import {
  findFontFamilies,
  findKeywords,
  getValueOffset,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { globalKeywords } from '@package-utils/css';
import { isIgnorePattern, matchesIgnorePattern } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import { normalizeProperty } from '@package-utils/property';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { isFallback, systemFontKeywords } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/**
 * Requires a font family list to end in a font every system has, so text
 * still renders in a suitable font when the others fail to load.
 *
 * Reports:
 * - a `font-family`, or the families of a `font` shorthand, without a
 *   web-safe font, such as Arial or `"Times New Roman"`, or a generic family,
 *   such as `sans-serif`. The range is the last family.
 *
 * Allows:
 * - a generic family or web-safe font in any letter case. A quoted generic
 *   name, such as `"serif"`, names a family called serif, so it doesn't count.
 * - a system font as the whole shorthand, such as `font: caption`
 * - a CSS-wide keyword, such as `inherit`
 * - `font-family` in `@font-face` or `@font-palette-values`, where it names a
 *   font rather than choosing one
 * - families the plugin can't read, such as `var(--font)` or `$font-stack`,
 *   which may hold the fallback
 * - a family that matches `ignore`
 *
 * For a generic family only, without web-safe fonts, use Stylelint's
 * `font-family-no-missing-generic-family-keyword`.
 */
export const requireSystemFontFallback: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    root.walkDecls(/^font(?:-family)?$/i, (decl) => {
      // A value only a preprocessor can read, such as `$font-stack`, may hold the fallback
      if (!isStandardSyntaxDeclaration(decl)) {
        return;
      }

      // `font-family` in `@font-face` or `@font-palette-values` names a font, so it needs no fallback
      if (getOwner(decl).kind === 'descriptors') {
        return;
      }

      const [keyword, ...otherKeywords] = findKeywords(decl) ?? [];
      const isWholeValueKeyword =
        keyword !== undefined &&
        otherKeywords.length === 0 &&
        (globalKeywords.includes(keyword) ||
          (normalizeProperty(decl.prop) === 'font' &&
            systemFontKeywords.has(keyword)));

      if (isWholeValueKeyword) {
        return;
      }

      const families = findFontFamilies(decl);
      const lastFamily = families?.at(-1);

      if (
        !families ||
        !lastFamily ||
        families.some(isFallback) ||
        families.some((family) =>
          matchesIgnorePattern({ patterns: ignore, value: family.name }),
        )
      ) {
        return;
      }

      const valueOffset = getValueOffset(decl);

      report({
        endIndex: valueOffset + lastFamily.end,
        index: valueOffset + lastFamily.start,
        message: messages.rejected,
        messageArgs: [decl.value],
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
