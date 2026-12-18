/**
 * The css-values module: what a declaration's value contains. Rules use it
 * for every read of a value's parts.
 */

export type { Dimension } from './dimensions';
export { getDimensions } from './dimensions';
export { getValueOffset, getValueSource } from './source';
