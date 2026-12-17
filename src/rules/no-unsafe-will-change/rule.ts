/**
 * @author Daniel Yuschick
 * @fileoverview Rule to enforce safer use of the will-change property
 * @license MIT
 */

import type { PropertiesHyphen } from 'csstype';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { compositeProperties, defaultValues, globals } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: (keyof PropertiesHyphen)[];
  maxProperties?: number;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [(value: unknown) => typeof value === 'string'],
  maxProperties: [(value: unknown) => typeof value === 'number' && value > 0],
};

export const noUnsafeWillChange: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const {
      ignore = [],
      maxProperties = 2,
      severity = 'error',
    } = secondaryOptions;

    root.walkDecls('will-change', (decl) => {
      const { parent, value } = decl;

      // If selector is *, throw error
      if (parent?.type === 'rule') {
        const hasUniversalSelector = parent.selector
          .split(/[\s,>+~]/)
          .some((part) => part.trim() === '*');

        if (hasUniversalSelector) {
          report({
            message: messages.invalidSelector,
            messageArgs: [parent.selector],
            node: decl,
            result,
            ruleName: name,
            severity,
          });
        }
      }

      const properties = value
        .split(',')
        .map((part) => part.trim().toLowerCase())
        .filter(Boolean);

      // If the amount of properties exceeds maxProperties, error
      if (properties.length > maxProperties) {
        report({
          message: messages.exceedsLimit,
          messageArgs: [properties.length, maxProperties],
          node: decl,
          result,
          ruleName: name,
          severity,
        });
      }

      const filteredProperties = Array.from(properties).filter(
        (prop) => !ignore.includes(prop as keyof PropertiesHyphen),
      );

      // If non-composite properties are in the value, and not in ignore, error
      const safeValues = [...compositeProperties, ...defaultValues, ...globals];

      const nonCompositeProperties = filteredProperties.filter(
        (prop) => !safeValues.includes(prop),
      );

      if (nonCompositeProperties.length > 0) {
        report({
          message: messages.invalidProperty,
          messageArgs: [nonCompositeProperties.join(', ')],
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
