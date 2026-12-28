import type { Declaration } from 'postcss';
import type { Selector } from 'postcss-selector-parser';

import { getSubject } from '@package-lib/css-selectors';
import { findKeywords } from '@package-lib/css-values';
import { normalizeProperty, toUnprefixed } from '@package-utils/property';

/** Values of `width` that leave a field as wide as its content */
const contentWidths: ReadonlySet<string> = new Set([
  'auto',
  'fit-content',
  'initial',
  'max-content',
  'min-content',
  'revert',
  'unset',
]);

/** Whether `decl` sets a minimum width, on its own or as a set width. */
export function isMinimum(decl: Declaration): boolean {
  return (
    ['min-inline-size', 'min-width'].includes(normalizeProperty(decl.prop)) ||
    isSetWidth(decl)
  );
}

/** Whether `decl` sets a maximum width, on its own or as a set width. */
export function isMaximum(decl: Declaration): boolean {
  return (
    ['max-inline-size', 'max-width'].includes(normalizeProperty(decl.prop)) ||
    isSetWidth(decl)
  );
}

/** Whether `selector` styles a `select`, such as `.a select` or `:is(select)`. */
export function isSelect(selector: Selector): boolean {
  return getSubject(selector).some((node) => {
    if (node.type === 'tag') {
      return node.value.toLowerCase() === 'select';
    }

    return (
      node.type === 'pseudo' &&
      /^:(?:is|where)$/i.test(node.value) &&
      node.nodes.length > 0 &&
      node.nodes.every(isSelect)
    );
  });
}

/** Whether `decl` is a `width` that isn't known to depend on the content. */
function isSetWidth(decl: Declaration): boolean {
  if (!['inline-size', 'width'].includes(normalizeProperty(decl.prop))) {
    return false;
  }

  const [keyword = ''] = findKeywords(decl) ?? [];

  return !contentWidths.has(toUnprefixed(keyword));
}
