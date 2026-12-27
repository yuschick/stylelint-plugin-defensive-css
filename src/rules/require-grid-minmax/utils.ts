import type { Declaration } from 'postcss';

import type { Dimension } from '@package-lib/css-values';
import { getDimensions, getValueSource } from '@package-lib/css-values';

/**
 * Functions whose arguments can become a track of their own. A `1fr` in any
 * other is either safe, as in `minmax()`, or an argument the plugin can't
 * judge, such as one passed to a Sass function.
 */
const trackFunctions: ReadonlySet<string> = new Set([
  'env',
  'if',
  'repeat',
  'var',
]);

/** Each `1fr` in the value of `decl` that sets a track's size on its own */
export function getRawFrTracks(decl: Declaration): Dimension[] {
  return getDimensions(decl).filter(
    ({ containers, isOperand, unit, value }) =>
      unit === 'fr' &&
      value === 1 &&
      !isOperand &&
      containers.every((container) => trackFunctions.has(container)),
  );
}

/** The value of `decl` with each raw `1fr` replaced by `minmax(0, 1fr)` */
export function getFixedValue(decl: Declaration): string {
  // From the last to the first, so each replacement leaves the earlier positions unchanged
  return getRawFrTracks(decl).reduceRight(
    (value, { end, start }) =>
      `${value.slice(0, start)}minmax(0, 1fr)${value.slice(end)}`,
    getValueSource(decl),
  );
}
