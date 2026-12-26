/**
 * The css-context module: where and when a node applies. Rules use it for
 * every walk up the tree.
 */

export type { ContextNode } from './ancestors';
export { ancestors } from './ancestors';
export type { AtRuleName } from './at-rules';
export { getAtRuleName, getAtRuleOwnership, isAtRule } from './at-rules';
export type { ElementKey } from './element-keys';
export { getElementKeys } from './element-keys';
export type { Layer } from './layers';
export { findLayer } from './layers';
export { getNestedRules } from './nested-rules';
export type { OwnDeclarations, Owner } from './owner';
export {
  getOwnDeclarations,
  getOwner,
  getParentDeclarations,
  isOwnedByParent,
} from './owner';
export {
  isScssVariable,
  isStandardSyntaxDeclaration,
  isStandardSyntaxRule,
} from './standard-syntax';
export { styleRules } from './style-rules';
export type { Condition } from './condition';
export { getCondition } from './condition';
export type { Coverage, Guard } from './coverage';
export {
  findSharedCondition,
  getCoverage,
  isCoveredOrUnknown,
} from './coverage';
