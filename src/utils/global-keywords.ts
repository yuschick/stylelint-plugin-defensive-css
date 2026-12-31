/**
 * The keywords every property accepts, in lowercase. Each takes the value from
 * elsewhere, so a rule can't tell what it sets.
 * https://drafts.csswg.org/css-cascade/#defaulting-keywords
 */
export const globalKeywords: ReadonlySet<string> = new Set([
  'inherit',
  'initial',
  'revert',
  'revert-layer',
  'unset',
]);
