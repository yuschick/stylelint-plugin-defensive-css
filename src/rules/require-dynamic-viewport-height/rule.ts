import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { FixProps, SeverityProps } from '@package-utils/types';
import { fixOption } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { isStaticViewportFallback } from './fallback';
import { messages, meta, name } from './meta';
import type { Properties } from './utils';
import { hasStaticViewportHeight, recommendedOptions } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends FixProps, SeverityProps {
  properties?: Properties;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ...fixOption,
  properties: [
    (value: unknown) => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return false;
      }

      const props = value as Record<string, unknown>;

      return Object.entries(props).every(([key, val]) => {
        if (!(key in recommendedOptions)) {
          return false;
        }

        return validateBasicOption(val);
      });
    },
  ],
};

export const requireDynamicViewportHeight: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { severity } = secondaryOptions;

    const completePropertyOptions: Properties = {
      ...recommendedOptions,
      ...secondaryOptions.properties,
    };

    root.walkDecls((decl) => {
      const { prop, value } = decl;

      const customRuleOption =
        secondaryOptions.properties?.[prop as keyof Properties];
      const defaultRuleOption = recommendedOptions[prop as keyof Properties];
      const resolvedRuleOption =
        completePropertyOptions[prop as keyof Properties];

      const isRuleEnabled = Array.isArray(resolvedRuleOption)
        ? resolvedRuleOption[0]
        : resolvedRuleOption;

      const resolvedSeverity = Array.isArray(customRuleOption)
        ? customRuleOption[1].severity
        : (severity ??
          (Array.isArray(defaultRuleOption)
            ? defaultRuleOption[1].severity
            : undefined));

      if (!isRuleEnabled || !resolvedSeverity) {
        return;
      }

      if (hasStaticViewportHeight(value) && !isStaticViewportFallback(decl)) {
        report({
          fix: () => {
            decl.value = value
              .replace(/\b100vh\b/gi, '100dvh')
              .replace(/\b100vb\b/gi, '100dvb');
          },
          message: messages.rejected,
          messageArgs: [prop],
          node: decl,
          result,
          ruleName: name,
          severity: resolvedSeverity,
        });
      }
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
