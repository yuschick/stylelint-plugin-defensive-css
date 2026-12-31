import type { AtRule, Declaration } from 'postcss';

/**
 * The value of a declaration, or the params of an at-rule such as `@media`, as
 * written, comments included, which is the text a `Dimension`'s `start` and
 * `end` count from.
 *
 * PostCSS keeps the original in `raws`, which is stale once a fix changes the
 * node, so the original is used only while the two agree.
 */
export function getValueSource(node: AtRule | Declaration): string {
  if (node.type === 'atrule') {
    const { params, raws } = node;

    return raws.params?.value === params ? raws.params.raw : params;
  }

  const { raws, value } = node;

  return raws.value?.value === value ? raws.value.raw : value;
}

/**
 * Where the text from `getValueSource()` starts in `node`, to add to a
 * position in it for the `index` and `endIndex` of `report()`.
 */
export function getValueOffset(node: AtRule | Declaration): number {
  // A node created by another plugin has no `raws`, and prints with the
  // defaults below
  return node.type === 'atrule'
    ? `@${node.name}${node.raws.afterName ?? ' '}`.length
    : `${node.prop}${node.raws.between ?? ': '}`.length;
}

/**
 * Where the value ends in `node`, before any `!important`, for the `endIndex`
 * of `report()`.
 */
export function getValueEnd(node: AtRule | Declaration): number {
  return getValueOffset(node) + getValueSource(node).length;
}
