/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require a supported fallback font family.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { checkForCustomProperty, globalKeywords } from '@package-utils/css';
import { matchesIgnorePattern } from '@package-utils/ignore';
import { hasMatchingAncestor } from '@package-utils/traversal';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { cssSystemFonts, webSafeFonts } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: (string | RegExp)[];
  strict?: boolean;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [
    (value: unknown) => {
      return typeof value === 'string' || value instanceof RegExp;
    },
  ],
  strict: [true, false],
};

export const requireSystemFontFallback: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [], strict, severity } = secondaryOptions;

    root.walkDecls(/^font(?:-family)?$/, (decl) => {
      const isFontFaceDeclaration = hasMatchingAncestor({
        node: decl,
        predicate: (ancestor) =>
          ancestor.type === 'atrule' && ancestor.name === 'font-face',
      });

      if (isFontFaceDeclaration) {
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
          if (matchesIgnorePattern({ patterns: ignore, value: val })) {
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
          severity,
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
          severity,
        });
      }
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
