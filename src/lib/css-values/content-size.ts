import type { Declaration } from 'postcss';

import { toUnprefixed } from '@package-utils/property';

import { findKeywords } from './keywords';

const contentSizes: ReadonlySet<string> = new Set([
  'auto',
  'fit-content',
  'initial',
  'max-content',
  'min-content',
  'revert',
  'unset',
]);

/**
 * Whether the value of `decl`, a `width`, `height`, logical version or
 * `aspect-ratio`, leaves the size to the content, such as `auto` or
 * `-moz-fit-content`. A value the plugin can't read, such as `var(--size)`,
 * doesn't, as far as it knows.
 *
 * @example
 * if (prop === 'height' && !isContentSize(decl)) {
 * }
 */
export function isContentSize(decl: Declaration): boolean {
  return findKeywords(decl)?.some(isContentKeyword) ?? false;
}

function isContentKeyword(keyword: string): boolean {
  return contentSizes.has(toUnprefixed(keyword));
}
