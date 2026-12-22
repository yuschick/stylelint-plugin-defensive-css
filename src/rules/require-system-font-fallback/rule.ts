/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require a supported fallback font family.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getOwner,
  isStandardSyntaxDeclaration,
} from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { checkForCustomProperty, globalKeywords } from '@package-utils/css';
import { isIgnorePattern, matchesIgnorePattern } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { cssSystemFonts, webSafeFonts } from './utils';

const { report } = stylelint.utils;

/**
 * A family name in matching quotes, such as `"Exact Font"` or `'Exact Font'`,
 * capturing the name inside. A name with unmatched quotes, such as `"Font'`,
 * is left as it is.
 */
const quotedFamilyNamePattern = /^(["'])(.*)\1$/s;

interface SecondaryOptions extends SeverityProps {
  ignore?: IgnorePattern[];
  strict?: boolean;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
  strict: [true, false],
};

export const requireSystemFontFallback: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [], strict } = secondaryOptions;

    root.walkDecls(/^font(?:-family)?$/, (decl) => {
      // A value only a preprocessor can read, such as `$font-stack`, may hold the fallback
      if (!isStandardSyntaxDeclaration(decl)) {
        return;
      }

      // `font-family` in `@font-face` or `@font-palette-values` names a font, so it needs no fallback
      if (getOwner(decl).kind === 'descriptors') {
        return;
      }

      if (globalKeywords.includes(decl.value.trim())) {
        return;
      }

      const values =
        decl.value.match(/(?:[^\s"'`]|["'`][^"'`]*["'`])+/g)?.reverse() || [];

      let hasSystemFallback = false;
      let hasWebSafeFallback = false;

      for (const value of values) {
        if (checkForCustomProperty(value)[0]) {
          return;
        }

        for (const val of value.split(',')) {
          // A quoted and an unquoted family name are the same family
          const familyName = val.replace(quotedFamilyNamePattern, '$2');

          if (matchesIgnorePattern({ patterns: ignore, value: familyName })) {
            return;
          }

          if (!hasSystemFallback) {
            hasSystemFallback = cssSystemFonts.has(val);
          }

          if (!hasWebSafeFallback) {
            hasWebSafeFallback = webSafeFonts.has(val);
          }
        }
      }

      // Strict mode requires a CSS system font fallback for maximum support
      if (strict && !hasSystemFallback) {
        report({
          message: messages.strictReject,
          messageArgs: [decl.value],
          node: decl,
          result,
          ruleName: name,
        });
      }

      // Loose mode requires either a web safe or CSS system font fallback
      if (!strict && !hasWebSafeFallback && !hasSystemFallback) {
        report({
          message: messages.looseReject,
          messageArgs: [decl.value],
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
