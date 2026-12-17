/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require a fallback value for custom properties.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { matchesIgnorePattern } from '@package-utils/ignore';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findCustomPropertiesWithoutFallback } from './utils';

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

export const requireCustomPropertyFallback: Rule = createRule<SecondaryOptions>(
  {
    lint: ({ result, root, secondaryOptions }) => {
      const { severity } = secondaryOptions;

      const ignorePatterns = secondaryOptions.ignore || [];

      root.walkDecls((decl) => {
        const propertiesWithoutFallback = findCustomPropertiesWithoutFallback(
          decl.value,
        );

        if (propertiesWithoutFallback.length === 0) {
          return;
        }

        const violatingProperties = propertiesWithoutFallback.filter(
          (property) => {
            return !matchesIgnorePattern({
              patterns: ignorePatterns,
              value: property,
            });
          },
        );

        violatingProperties.forEach((property) => {
          report({
            message: messages.rejected,
            messageArgs: [property],
            node: decl,
            result,
            ruleName: name,
            severity,
            word: property,
          });
        });
      });
    },
    messages,
    meta,
    name,
    possibleOptions,
  },
);
