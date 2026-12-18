import type { Container, Declaration } from 'postcss';

import {
  followingSiblings,
  getCondition,
  getCoverage,
  isAtRule,
} from '@package-lib/css-context';
import { normalizeProperty } from '@package-utils/property';

/* Match dynamic, small or large viewport block units: dvh, svh, lvh, dvb, svb, lvb */
export function hasDynamicViewportHeight(value: string): boolean {
  return /\d[dsl]v[hb]\b/i.test(value);
}

const isSupportsAtRule = isAtRule('supports');

function normalizeSelector(selector: string): string {
  return selector.replace(/\s+/g, ' ').trim();
}

interface HasSupportGuardOptions {
  decl: Declaration;
  isSupported: boolean;
}

// Whether the declaration applies only where dynamic viewport units are, or
// aren't, supported. An unknown condition may be that guard (RULE-04).
function hasSupportGuard({
  decl,
  isSupported,
}: HasSupportGuardOptions): boolean {
  return (
    getCoverage({
      condition: getCondition(decl),
      within: [{ capability: 'dynamic-viewport-units', isSupported }],
    }) !== 'not-covered'
  );
}

interface IsDynamicRedeclarationOptions {
  decl: Declaration;
  prop: string;
}

function isDynamicRedeclaration({
  decl,
  prop,
}: IsDynamicRedeclarationOptions): boolean {
  return (
    normalizeProperty(decl.prop) === prop &&
    hasDynamicViewportHeight(decl.value)
  );
}

interface HasGuardedRedeclarationOptions {
  container: Container;
  prop: string;
}

// The property is declared again directly in `container` with a dynamic unit,
// where only a browser that supports the unit applies it
function hasGuardedRedeclaration({
  container,
  prop,
}: HasGuardedRedeclarationOptions): boolean {
  return container.some(
    (node) =>
      node.type === 'decl' &&
      isDynamicRedeclaration({ decl: node, prop }) &&
      hasSupportGuard({ decl: node, isSupported: true }),
  );
}

/**
 * Check whether a static viewport declaration is an intentional fallback for browsers
 * without dynamic viewport unit support. A declaration is a fallback when:
 * - it only applies where dynamic viewport units are unsupported, such as inside
 *   `@supports not (height: 100dvh)`
 * - a later declaration of the same property in the same block uses a dynamic unit
 * - a later nested `@supports` block redeclares the property with a dynamic unit
 *   where the unit is supported
 * - an `@supports` block redeclares the property for the same selector with a
 *   dynamic unit where the unit is supported
 */
export function isStaticViewportFallback(decl: Declaration): boolean {
  if (hasSupportGuard({ decl, isSupported: false })) {
    return true;
  }

  const prop = normalizeProperty(decl.prop);

  const isFollowedByDynamicValue = followingSiblings(decl).some((sibling) => {
    if (sibling.type === 'decl') {
      return isDynamicRedeclaration({ decl: sibling, prop });
    }

    return (
      isSupportsAtRule(sibling) &&
      hasGuardedRedeclaration({ container: sibling, prop })
    );
  });

  if (isFollowedByDynamicValue) {
    return true;
  }

  const parent = decl.parent;

  if (parent?.type !== 'rule') {
    return false;
  }

  const selector = normalizeSelector(parent.selector);
  let hasSupportsPair = false;

  decl.root().walkAtRules(/^supports$/i, (atRule) => {
    atRule.walkRules((ruleNode) => {
      if (
        ruleNode !== parent &&
        normalizeSelector(ruleNode.selector) === selector &&
        hasGuardedRedeclaration({ container: ruleNode, prop })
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
}
