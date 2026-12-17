/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require all styles to be wrapped in a top-level @layer rule.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findRootLevelLayer } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  supportedLayerNames?: string[];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  supportedLayerNames: [(value: unknown) => typeof value === 'string'],
};

export const requireAtLayer: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { severity, supportedLayerNames = [] } = secondaryOptions;

    root.walkRules((ruleNode) => {
      // Skip rules nested inside another rule (only check top-level style rules)
      if (ruleNode.parent?.type === 'rule') {
        return;
      }

      const rootLayer = findRootLevelLayer(ruleNode);

      if (!rootLayer) {
        report({
          message: messages.notWrapped,
          messageArgs: [supportedLayerNames.join(', ')],
          node: ruleNode,
          result,
          ruleName: name,
          severity,
        });

        return;
      }

      if (
        supportedLayerNames.length &&
        !supportedLayerNames.includes(rootLayer.name)
      ) {
        report({
          message: messages.unsupportedName,
          messageArgs: [rootLayer.name, supportedLayerNames.join(', ')],
          node: ruleNode,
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
