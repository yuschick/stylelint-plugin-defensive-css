import type { AnyNode, AtRule } from 'postcss';

/**
 * What an at-rule's prelude means for when the nodes inside it apply.
 *
 * - `media`: a media query list the module evaluates, such as
 *   `@media (hover: hover)`
 * - `supports`: a supports condition the module evaluates, such as
 *   `@supports (height: 100dvh)`
 * - `independent`: a condition that can be true or false, but is independent
 *   of everything the module evaluates, such as `@container (width > 1px)`
 * - `none`: no condition, such as `@layer base`
 * - `unknown`: anything not in the table, such as SCSS `@include`, which may
 *   hide any condition
 */
export type AtRuleCondition =
  'independent' | 'media' | 'none' | 'supports' | 'unknown';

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

interface AtRuleClassification {
  condition: AtRuleCondition;
  ownership: AtRuleOwnership;
}

/** Vendor names that mean the same at-rule as a standard one */
const atRuleAliases: ReadonlyMap<string, string> = new Map([
  ['-moz-keyframes', 'keyframes'],
  ['-o-keyframes', 'keyframes'],
  ['-webkit-keyframes', 'keyframes'],
]);

/** Every at-rule the module knows, by its standard name */
const atRuleClassifications = {
  container: { condition: 'independent', ownership: 'passes-through' },
  'font-face': { condition: 'none', ownership: 'descriptors' },
  'font-palette-values': { condition: 'none', ownership: 'descriptors' },
  keyframes: { condition: 'none', ownership: 'keyframes' },
  layer: { condition: 'none', ownership: 'passes-through' },
  media: { condition: 'media', ownership: 'passes-through' },
  scope: { condition: 'none', ownership: 'passes-through' },
  'starting-style': { condition: 'independent', ownership: 'passes-through' },
  supports: { condition: 'supports', ownership: 'passes-through' },
  'view-transition': { condition: 'none', ownership: 'descriptors' },
} as const satisfies Record<string, AtRuleClassification>;

/** The standard name of an at-rule the module knows, such as `media` */
export type AtRuleName = keyof typeof atRuleClassifications;

function isAtRuleName(atRuleName: string): atRuleName is AtRuleName {
  return Object.hasOwn(atRuleClassifications, atRuleName);
}

function findClassification(
  atRuleName: string,
): AtRuleClassification | undefined {
  return isAtRuleName(atRuleName)
    ? atRuleClassifications[atRuleName]
    : undefined;
}

/**
 * The at-rule's standard name: lowercased, and with a vendor name resolved
 * only when the alias table lists it, so `@-WEBKIT-Keyframes` is `keyframes`.
 */
export function getAtRuleName(atRule: AtRule): string {
  const atRuleName = atRule.name.toLowerCase();

  return atRuleAliases.get(atRuleName) ?? atRuleName;
}

/**
 * What the at-rule's prelude means for when the nodes inside it apply, or
 * `unknown` for an at-rule the table doesn't list.
 */
export function getAtRuleCondition(atRule: AtRule): AtRuleCondition {
  return findClassification(getAtRuleName(atRule))?.condition ?? 'unknown';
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

  return findClassification(atRuleName)?.ownership ?? 'unknown';
}

/**
 * A type guard for an at-rule with any of `names`, matched by its standard
 * name, so `isAtRule('keyframes')` also matches `@-webkit-keyframes` and
 * `@KEYFRAMES`. A name the at-rule table doesn't list fails to compile.
 *
 * @example
 * const closestSupports = ancestors(decl).find(isAtRule('supports'));
 */
export function isAtRule(
  ...names: [AtRuleName, ...AtRuleName[]]
): (node: AnyNode) => node is AtRule {
  const atRuleNames = new Set<string>(names);

  return (node): node is AtRule =>
    node.type === 'atrule' && atRuleNames.has(getAtRuleName(node));
}
