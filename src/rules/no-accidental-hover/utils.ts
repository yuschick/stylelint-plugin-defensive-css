import type { Declaration, Rule } from 'postcss';
import type { Pseudo, Selector } from 'postcss-selector-parser';

import type { Guard } from '@package-lib/css-context';
import {
  getCondition,
  getCoverage,
  getNestedRules,
  getOwnDeclarations,
} from '@package-lib/css-context';
import {
  getSelectors,
  getUsedPseudoClasses,
  shouldMatchParent,
} from '@package-lib/css-selectors';

// Any input that can hover counts, not only the primary one
const hoverGuards = [
  { feature: 'hover', value: 'hover' },
  { feature: 'any-hover', value: 'hover' },
] satisfies [Guard, ...Guard[]];

/** The first `:hover` that `selector` requires, as written */
export function findHover(selector: Selector): Pseudo | undefined {
  return getUsedPseudoClasses({ name: ':hover', selector })[0];
}

/**
 * Whether a `:hover` written in `ruleNode` styles anything where the device
 * may not hover. Each declaration is judged by its own conditions, so the
 * guard can be around the rule, inside it, or inside a nested rule.
 *
 * A nested rule that writes its own `:hover` is left to itself, so each
 * declaration is reported once, on the nearest rule that writes `:hover`.
 */
export function hasUnguardedHover(ruleNode: Rule): boolean {
  return (
    getOwnDeclarations(ruleNode).decls.some(isUnguarded) ||
    getNestedRules(ruleNode).some(
      (nestedRule) =>
        getSelectors(nestedRule).some(isHoverInherited) &&
        hasUnguardedHover(nestedRule),
    )
  );
}

function isHoverInherited(selector: Selector): boolean {
  return !findHover(selector) && shouldMatchParent(selector);
}

// An unknown condition, such as an SCSS `@include`, may be the guard
function isUnguarded(decl: Declaration): boolean {
  return (
    getCoverage({ condition: getCondition(decl), within: hoverGuards }) ===
    'not-covered'
  );
}
