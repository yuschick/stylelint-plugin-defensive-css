import type { AtRule } from 'postcss';

/**
 * What an at-rule means for the declarations inside it.
 *
 * - `passes-through`: they style whatever block encloses the at-rule
 * - `keyframes`: its child rules are keyframes, not style rules
 * - `descriptors`: they are descriptors of the at-rule itself
 * - `unknown`: anything not in the table, such as SCSS `@mixin` or Tailwind `@apply`
 */
export type AtRuleOwnership =
  'descriptors' | 'keyframes' | 'passes-through' | 'unknown';

/** Vendor names that mean the same at-rule as a standard one */
const atRuleAliases: ReadonlyMap<string, string> = new Map([
  ['-moz-keyframes', 'keyframes'],
  ['-o-keyframes', 'keyframes'],
  ['-webkit-keyframes', 'keyframes'],
]);

/** Every at-rule whose ownership is known, by its standard name */
const atRuleOwnerships: ReadonlyMap<string, AtRuleOwnership> = new Map([
  ['container', 'passes-through'],
  ['font-face', 'descriptors'],
  ['font-palette-values', 'descriptors'],
  ['keyframes', 'keyframes'],
  ['layer', 'passes-through'],
  ['media', 'passes-through'],
  ['scope', 'passes-through'],
  ['starting-style', 'passes-through'],
  ['supports', 'passes-through'],
  ['view-transition', 'descriptors'],
]);

/**
 * The at-rule's standard name: lowercased, and with a vendor name resolved
 * only when the alias table lists it, so `@-WEBKIT-Keyframes` is `keyframes`.
 */
export function getAtRuleName(atRule: AtRule): string {
  const atRuleName = atRule.name.toLowerCase();

  return atRuleAliases.get(atRuleName) ?? atRuleName;
}

/**
 * What the at-rule means for the declarations inside it, or `unknown` for an
 * at-rule the table doesn't list.
 */
export function getAtRuleOwnership(atRule: AtRule): AtRuleOwnership {
  const atRuleName = getAtRuleName(atRule);

  // `@scope (.card)` styles the scoping root, which isn't the enclosing block
  if (atRuleName === 'scope' && atRule.params.trim() !== '') {
    return 'unknown';
  }

  return atRuleOwnerships.get(atRuleName) ?? 'unknown';
}
