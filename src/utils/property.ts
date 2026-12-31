/** A vendor prefix, such as `-webkit-` in `-webkit-filter`, but not `--moz-a` */
const vendorPrefixPattern = /^-(?:moz|ms|o|webkit)-/;

/**
 * The property name as browsers compare it. They ignore the letter case of a
 * standard property, so `DISPLAY` is `display`, but not of a custom property,
 * so `--Size` and `--size` stay different.
 * https://drafts.csswg.org/css-variables/#defining-variables
 *
 * Compare with the result, but report `decl.prop`, which is what the user wrote.
 *
 * @example
 * if (normalizeProperty(decl.prop) === 'display') {
 * }
 */
export function normalizeProperty(prop: string): string {
  return prop.startsWith('--') ? prop : prop.toLowerCase();
}

/**
 * The standard name of `prop`, from `normalizeProperty()`, so `-webkit-filter`
 * is `filter`. A custom property such as `--moz-a` has no prefix.
 */
export function toUnprefixed(prop: string): string {
  return prop.replace(vendorPrefixPattern, '');
}
