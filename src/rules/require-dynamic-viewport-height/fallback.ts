import type { Declaration, Rule } from 'postcss';
import type { Selector } from 'postcss-selector-parser';

import type { Condition, ContextNode, Guard } from '@package-lib/css-context';
import {
  ancestors,
  getAtRuleOwnership,
  getCondition,
  getCoverage,
  isAtRule,
  isOwnedByParent,
} from '@package-lib/css-context';
import {
  getSelectors,
  resolveSelector,
  toSelectorText,
} from '@package-lib/css-selectors';
import { normalizeProperty } from '@package-utils/property';

import { hasDynamicViewportHeight } from './utils';

interface IsStaticViewportFallbackOptions {
  decl: Declaration;
  /** The declarations after `decl` in the file that may override it */
  laterDecls: readonly Declaration[];
}

const supported: Guard = {
  capability: 'dynamic-viewport-units',
  isSupported: true,
};
const unsupported: Guard = { ...supported, isSupported: false };

/**
 * Whether a static viewport height is only a fallback, so it never applies
 * where the browser supports dynamic viewport units: its own condition rules
 * them out, such as `@supports not (height: 100dvh)`, or a later dynamic
 * value for the same property and element overrides it.
 *
 * An override in an `@supports` that requires the unit always counts, even
 * when it tests something else too, because it shows the pair is deliberate.
 *
 * It's also true when the plugin can't tell, such as inside an `@include`
 * (`RULE-04`).
 */
export function isStaticViewportFallback({
  decl,
  laterDecls,
}: IsStaticViewportFallbackOptions): boolean {
  const prop = normalizeProperty(decl.prop);
  const overrides = laterDecls
    .filter(
      (laterDecl) =>
        normalizeProperty(laterDecl.prop) === prop &&
        (laterDecl.important || !decl.important) &&
        hasDynamicViewportHeight(laterDecl),
    )
    .map((laterDecl) => ({
      condition: getCondition(laterDecl),
      elementKeys: getElementKeys(laterDecl),
    }));
  const condition = getCondition(decl);

  // Each selector of a list needs an override of its own
  return getElementKeys(decl).every((elementKey) => {
    const overrideConditions = overrides
      .filter(({ elementKeys }) => elementKeys.includes(elementKey))
      .map((override) => override.condition);

    return (
      overrideConditions.some(requiresSupport) ||
      getCoverage({
        condition,
        within: [unsupported, ...overrideConditions],
      }) !== 'not-covered'
    );
  });
}

function requiresSupport(condition: Condition): boolean {
  return getCoverage({ condition, within: [supported] }) === 'covered';
}

type ElementKey = ContextNode | string;

/**
 * What `decl` styles, to compare with another declaration: the flat selectors
 * of its rule, or the block itself when it has none the plugin can read, such
 * as a keyframe, a mixin or SCSS `&__icon`.
 */
function getElementKeys(decl: Declaration): ElementKey[] {
  const block = findBlock(decl);

  if (block?.type !== 'rule' || ancestors(block).some(isAtRule('keyframes'))) {
    return block ? [block] : [];
  }

  return getSelectors(block).flatMap((selector): ElementKey[] => {
    const flatSelectors = resolveSelector({ ruleNode: block, selector });

    return flatSelectors?.map(toComparableText) ?? [block];
  });
}

// The closest rule, or without one, the at-rule or root that holds the styles,
// such as an SCSS `@mixin`
function findBlock(decl: Declaration): ContextNode | undefined {
  const ruleNode = ancestors(decl).find((node) => node.type === 'rule');

  return ruleNode
    ? getElementRule(ruleNode)
    : ancestors(decl).find(
        (node) =>
          node.type === 'root' ||
          (node.type === 'atrule' &&
            getAtRuleOwnership(node) !== 'passes-through'),
      );
}

// A `& {}` styles the same element as the rule it's in
function getElementRule(ruleNode: Rule): Rule {
  const parentRule = isOwnedByParent(ruleNode)
    ? ancestors(ruleNode).find((node) => node.type === 'rule')
    : undefined;

  return parentRule ? getElementRule(parentRule) : ruleNode;
}

function toComparableText(selector: Selector): string {
  return toSelectorText(selector).replaceAll(/\s+/g, ' ');
}
