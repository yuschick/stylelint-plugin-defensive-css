import type { Declaration } from 'postcss';

/**
 * The value of `decl` as written, comments included, which is the text a
 * `Dimension`'s `start` and `end` count from.
 *
 * PostCSS keeps the original in `raws`, which is stale once a fix changes
 * `decl.value`, so the original is used only while the two agree.
 */
export function getValueSource({ raws, value }: Declaration): string {
  return raws.value?.value === value ? raws.value.raw : value;
}

/**
 * Where the value starts in `decl`, to add to a position in the value for the
 * `index` and `endIndex` of `report()`.
 */
export function getValueOffset({ prop, raws }: Declaration): number {
  // A declaration created by another plugin has no `between`, and prints as `: `
  return prop.length + (raws.between ?? ': ').length;
}
