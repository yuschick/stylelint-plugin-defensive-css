/**
 * The css-context module: where and when a node applies. Rules use it for
 * every walk up the tree.
 */

export type { ContextNode } from './ancestors';
export { ancestors } from './ancestors';
export type { Owner } from './owner';
export { getOwner } from './owner';
