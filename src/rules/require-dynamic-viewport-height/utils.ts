import type { Declaration } from 'postcss';

import type { Dimension } from '@package-lib/css-values';
import { getDimensions, getValueSource } from '@package-lib/css-values';
import type { SeverityProps } from '@package-utils/types';

/** Whether each property is checked by default */
export const defaultProperties = {
  'block-size': true,
  height: true,
  'max-block-size': true,
  'max-height': true,
  // A minimum doesn't clip content when the viewport shrinks
  'min-block-size': false,
  'min-height': false,
} satisfies Record<string, boolean>;

export type SizeProperty = keyof typeof defaultProperties;

export type Properties = Partial<
  Record<SizeProperty, boolean | [boolean, SeverityProps]>
>;

export function isSizeProperty(prop: string): prop is SizeProperty {
  return Object.hasOwn(defaultProperties, prop);
}

const dynamicUnits: ReadonlySet<string> = new Set([
  'dvb',
  'dvh',
  'lvb',
  'lvh',
  'svb',
  'svh',
]);

/** Whether a value uses a dynamic, small or large viewport height unit */
export function hasDynamicViewportHeight(decl: Declaration): boolean {
  return getDimensions(decl).some(({ unit }) => dynamicUnits.has(unit));
}

/** Each `100vh` or `100vb` in the value of `decl`, at any depth */
export function getStaticViewportHeights(decl: Declaration): Dimension[] {
  return getDimensions(decl).filter(
    ({ unit, value }) =>
      (unit === 'vb' || unit === 'vh') && Math.abs(value) === 100,
  );
}

/**
 * The value of `decl` with each static viewport height in its dynamic unit.
 * Only the unit changes, so `100.0vh` becomes `100.0dvh`.
 */
export function getFixedValue(decl: Declaration): string {
  // From the last to the first, so each replacement leaves the earlier positions unchanged
  return getStaticViewportHeights(decl).reduceRight(
    (value, { end, unit }) =>
      `${value.slice(0, end - unit.length)}d${unit}${value.slice(end)}`,
    getValueSource(decl),
  );
}
