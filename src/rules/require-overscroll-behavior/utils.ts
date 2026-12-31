import type { Axis } from '@package-utils/overflow';
import { findLonghandAxis } from '@package-utils/overflow';

/**
 * The axes an `overscroll-behavior` property sets. Any value is an explicit
 * choice, including `auto`.
 */
export function getOverscrollAxes(prop: string): Axis[] {
  if (prop === 'overscroll-behavior') {
    return ['x', 'y'];
  }

  const axis = findLonghandAxis({ prefix: 'overscroll-behavior', prop });

  return axis ? [axis] : [];
}
