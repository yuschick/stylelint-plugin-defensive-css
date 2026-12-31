/**
 * Reads the rule a plugin registers, for test helpers that need its metadata
 * or messages.
 */

import type { Plugin, Rule } from 'stylelint';

/** A plugin's rule and name, whether it's exported directly or as `default` */
export function toRegisteredRule(plugin: Plugin): {
  rule: Rule;
  ruleName: string;
} {
  if ('ruleName' in plugin) {
    return plugin;
  }

  if (plugin.default === undefined) {
    throw new TypeError('A registered plugin has no rule');
  }

  return plugin.default;
}
