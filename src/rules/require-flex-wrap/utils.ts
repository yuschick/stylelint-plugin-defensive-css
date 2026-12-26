/** The outer display types that pair with `flex` in the two-value syntax */
const outerDisplayTypes = new Set(['block', 'inline', 'run-in']);

/**
 * Keywords that take the value from elsewhere, so the plugin can't tell what
 * it sets
 * https://drafts.csswg.org/css-cascade/#defaulting-keywords
 */
const cssWideKeywords = new Set([
  'inherit',
  'initial',
  'revert',
  'revert-layer',
  'unset',
]);

/**
 * Whether a `display` makes a flex container: `flex` or `inline-flex`, or the
 * two-value syntax such as `block flex` or `flex inline`. A prefixed value,
 * such as `-webkit-flex`, is a fallback written beside a standard one, which
 * is the one checked.
 * https://drafts.csswg.org/css-display/#the-display-properties
 */
export function isFlexDisplay(keywords: readonly string[]): boolean {
  const [first, second, ...rest] = keywords;

  if (rest.length > 0) {
    return false;
  }

  if (second === undefined) {
    return first === 'flex' || first === 'inline-flex';
  }

  return (
    (first === 'flex' && outerDisplayTypes.has(second)) ||
    (second === 'flex' && first !== undefined && outerDisplayTypes.has(first))
  );
}

function isColumnDirection(keyword: string): boolean {
  return keyword === 'column' || keyword === 'column-reverse';
}

function isWrapKeyword(keyword: string): boolean {
  return (
    keyword === 'nowrap' || keyword === 'wrap' || keyword === 'wrap-reverse'
  );
}

interface IsWrapRequirementOptions {
  /**
   * The value's keywords, from `findKeywords()`. `undefined` when the value
   * can't be read, such as `var(--flow)`.
   */
  keywords?: readonly string[];
  /** The property, from `normalizeProperty()` */
  prop: string;
}

/**
 * Whether a declaration settles how a flex container's items wrap: any
 * `flex-wrap`, a `flex-flow` that sets wrapping, or a column direction, which
 * grows downward instead of overflowing. A `flex-flow` or `flex-direction`
 * the plugin can't read, such as `var(--flow)` or `inherit`, may do either, so
 * it counts.
 */
export function isWrapRequirement({
  keywords,
  prop,
}: IsWrapRequirementOptions): boolean {
  if (prop === 'flex-wrap') {
    return true;
  }

  if (prop !== 'flex-direction' && prop !== 'flex-flow') {
    return false;
  }

  if (!keywords || keywords.some((keyword) => cssWideKeywords.has(keyword))) {
    return true;
  }

  // `flex-flow` can set the direction and the wrap in one declaration
  return keywords.some(
    (keyword) =>
      isColumnDirection(keyword) ||
      (prop === 'flex-flow' && isWrapKeyword(keyword)),
  );
}
