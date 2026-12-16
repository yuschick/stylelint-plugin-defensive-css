import type { AtRule, ChildNode, Declaration, Rule } from 'postcss';

import { hasMatchingAncestor } from '@package-utils/traversal';

/* Match dynamic, small or large viewport block units: dvh, svh, lvh, dvb, svb, lvb */
export const hasDynamicViewportHeight = (value: string): boolean => {
  return /\d[dsl]v[hb]\b/i.test(value);
};

const isSupportsAtRule = (node: ChildNode | AtRule): node is AtRule => {
  return node.type === 'atrule' && node.name.toLowerCase() === 'supports';
};

const isDynamicSupportsQuery = (node: ChildNode | AtRule): node is AtRule => {
  return isSupportsAtRule(node) && hasDynamicViewportHeight(node.params);
};

const isNegatedDynamicSupportsQuery = (node: AtRule): boolean => {
  return isDynamicSupportsQuery(node) && /\bnot\b/i.test(node.params);
};

const normalizeSelector = (selector: string): string =>
  selector.replace(/\s+/g, ' ').trim();

/* Check whether a container directly declares the property with a dynamic viewport unit */
interface DeclaresDynamicPropertyOptions {
  container: AtRule | Rule;
  prop: string;
}

const declaresDynamicProperty = ({
  container,
  prop,
}: DeclaresDynamicPropertyOptions): boolean => {
  return (container.nodes ?? []).some((node) => {
    return (
      node.type === 'decl' &&
      node.prop.toLowerCase() === prop &&
      hasDynamicViewportHeight(node.value)
    );
  });
};

/**
 * Check whether a static viewport declaration is an intentional fallback for browsers
 * without dynamic viewport unit support. A declaration is a fallback when:
 * - a later declaration of the same property in the same block uses a dynamic unit
 * - a later nested @supports block for dynamic units redeclares the property
 * - it is inside an @supports not (...) query for dynamic units
 * - an @supports block for dynamic units redeclares the property for the same selector
 */
export const isStaticViewportFallback = (decl: Declaration): boolean => {
  const prop = decl.prop.toLowerCase();

  let sibling = decl.next();

  while (sibling) {
    if (
      sibling.type === 'decl' &&
      sibling.prop.toLowerCase() === prop &&
      hasDynamicViewportHeight(sibling.value)
    ) {
      return true;
    }

    if (
      isDynamicSupportsQuery(sibling) &&
      !isNegatedDynamicSupportsQuery(sibling)
    ) {
      if (declaresDynamicProperty({ container: sibling, prop })) {
        return true;
      }
    }

    sibling = sibling.next();
  }

  if (
    hasMatchingAncestor({
      node: decl,
      predicate: (ancestor) =>
        ancestor.type === 'atrule' && isNegatedDynamicSupportsQuery(ancestor),
    })
  ) {
    return true;
  }

  const parent = decl.parent;

  if (parent?.type !== 'rule') {
    return false;
  }

  const selector = normalizeSelector(parent.selector);
  let hasSupportsPair = false;

  decl.root().walkAtRules(/^supports$/i, (atRule) => {
    if (
      !isDynamicSupportsQuery(atRule) ||
      isNegatedDynamicSupportsQuery(atRule)
    ) {
      return;
    }

    atRule.walkRules((rule) => {
      if (
        rule !== parent &&
        normalizeSelector(rule.selector) === selector &&
        declaresDynamicProperty({ container: rule, prop })
      ) {
        hasSupportsPair = true;
        return false;
      }
    });

    if (hasSupportsPair) {
      return false;
    }
  });

  return hasSupportsPair;
};
