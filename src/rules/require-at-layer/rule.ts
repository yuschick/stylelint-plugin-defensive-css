/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require all styles to be wrapped in a top-level @layer rule.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { findLayer } from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  supportedLayerNames?: string[];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  supportedLayerNames: [(value: unknown) => typeof value === 'string'],
};

export const requireAtLayer: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { supportedLayerNames = [] } = secondaryOptions;

    root.walkRules((ruleNode) => {
      // Skip rules nested inside another rule (only check top-level style rules)
      if (ruleNode.parent?.type === 'rule') {
        return;
      }

      const layer = findLayer(ruleNode);

      if (!layer) {
        report({
          message: messages.notWrapped,
          messageArgs: [supportedLayerNames.join(', ')],
          node: ruleNode,
          result,
          ruleName: name,
        });

        return;
      }

      // A name the plugin can't read, such as SCSS `#{$layer}`, is never reported
      if (supportedLayerNames.length === 0 || layer.kind === 'unknown') {
        return;
      }

      const layerName = layer.kind === 'named' ? layer.name : '';

      if (supportedLayerNames.includes(layerName)) {
        return;
      }

      report({
        message: messages.unsupportedName,
        messageArgs: [layerName, supportedLayerNames.join(', ')],
        node: ruleNode,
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
