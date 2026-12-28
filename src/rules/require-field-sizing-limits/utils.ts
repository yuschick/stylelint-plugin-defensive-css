import type { Declaration } from 'postcss';
import type { Selector } from 'postcss-selector-parser';

import { getSubject } from '@package-lib/css-selectors';
import { getValueParts } from '@package-lib/css-values';
import { normalizeProperty, toUnprefixed } from '@package-utils/property';

/** Values that leave a field as wide as its content */
const contentKeywords: ReadonlySet<string> = new Set([
  'auto',
  'fit-content',
  'initial',
  'max-content',
  'min-content',
  'none',
  'revert',
  'unset',
]);

/** `flex` keywords that don't let an item grow */
const rigidFlexKeywords: ReadonlySet<string> = new Set([
  'initial',
  'none',
  'revert',
  'unset',
]);

/**
 * Whether `decl` keeps an empty field from collapsing: a width, a minimum
 * other than zero, or a flex item that grows.
 */
export function isMinimum(decl: Declaration): boolean {
  return (
    isWidth(decl) || (isMinWidth(decl) && !isZero(decl)) || isGrowing(decl)
  );
}

/** Whether `decl` keeps a long value from overflowing in any container. */
export function isMaximum(decl: Declaration): boolean {
  return (
    isWidth(decl) ||
    (['max-inline-size', 'max-width'].includes(normalizeProperty(decl.prop)) &&
      !isContentSized(decl))
  );
}

/**
 * Whether `decl` replaces a flex item's automatic minimum, which is the width
 * of its content, so the item can be narrower. `min-width: 0` does.
 * https://drafts.csswg.org/css-flexbox/#min-size-auto
 */
export function isMinWidth(decl: Declaration): boolean {
  return (
    ['min-inline-size', 'min-width'].includes(normalizeProperty(decl.prop)) &&
    !isContentSized(decl)
  );
}

/**
 * Whether `decl` makes a flex item fill its row without being held at the
 * width of its content, as `flex: 1 0 auto` is.
 */
export function isFlexible(decl: Declaration): boolean {
  if (!isGrowing(decl)) {
    return false;
  }

  const [, shrink, basis] = getValueParts(decl);
  const isRigid =
    shrink?.kind === 'number' && shrink.unit === '' && shrink.value === 0;

  // Without a basis, `flex: 1 0` starts from zero, not from the content
  return !isRigid || basis?.kind !== 'keyword';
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

function isWidth(decl: Declaration): boolean {
  return (
    ['inline-size', 'width'].includes(normalizeProperty(decl.prop)) &&
    !isContentSized(decl)
  );
}

function isContentSized(decl: Declaration): boolean {
  const [part] = getValueParts(decl);

  return (
    part?.kind === 'keyword' && contentKeywords.has(toUnprefixed(part.keyword))
  );
}

function isZero(decl: Declaration): boolean {
  const [part] = getValueParts(decl);

  return part?.kind === 'number' && part.value === 0;
}

/** Whether `decl` lets a flex item grow, or may, such as `flex: var(--flex)`. */
function isGrowing(decl: Declaration): boolean {
  if (!['flex', 'flex-grow'].includes(normalizeProperty(decl.prop))) {
    return false;
  }

  const [part] = getValueParts(decl);

  if (part?.kind === 'keyword') {
    return !rigidFlexKeywords.has(part.keyword);
  }

  // A first value with a unit is the basis, which leaves the growth at 1
  return part?.kind !== 'number' || part.unit !== '' || part.value > 0;
}
