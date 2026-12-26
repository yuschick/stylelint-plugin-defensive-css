import type { Declaration } from 'postcss';

import { getOwner } from '@package-lib/css-context';
import {
  getSelectors,
  resolveSelector,
  toSelectorText,
} from '@package-lib/css-selectors';

/**
 * One entry of an `ignore` option: a string compared exactly, a string
 * written as `/regex/`, or a `RegExp`.
 */
export type IgnorePattern = string | RegExp;

interface MatchesIgnorePatternOptions {
  patterns: IgnorePattern[];
  value: string;
}

/**
 * A string written as a regular expression, such as `/^\.icon-/` or
 * `/^\.icon-/i`, capturing the source and the optional `i` flag. Stylelint
 * reads no other flag, so `/a/g` is compared as a plain string.
 */
const regexStringPattern = /^\/(.*)\/(i?)$/s;

/**
 * Whether a value matches an `ignore` pattern, by the conventions of
 * Stylelint's built-in rules: a string such as `".icon"` must equal the value,
 * a string such as `"/^\\.icon-/"` or `"/^\\.icon-/i"` is a regular
 * expression, and a `RegExp` is tested as given. A `RegExp` with the `g` or
 * `y` flag gives the same result on every call.
 */
export function matchesIgnorePattern({
  patterns,
  value,
}: MatchesIgnorePatternOptions): boolean {
  return patterns.some((pattern) => {
    if (pattern instanceof RegExp) {
      // `search()` ignores `lastIndex`, which `test()` advances under `g` and `y`
      return value.search(pattern) !== -1;
    }

    const regexString = regexStringPattern.exec(pattern);

    if (!regexString) {
      return value === pattern;
    }

    const [, source = '', flags = ''] = regexString;
    return new RegExp(source, flags).test(value);
  });
}

/**
 * Validates one entry of an `ignore` option in `possibleOptions`.
 */
export function isIgnorePattern(value: unknown): value is IgnorePattern {
  return typeof value === 'string' || value instanceof RegExp;
}

interface MatchesIgnoredSelectorOptions {
  decl: Declaration;
  patterns: IgnorePattern[];
}

/**
 * Whether every flat selector of the style rule that holds `decl` matches an
 * `ignore` pattern, so nested CSS gives the same result as its flat form:
 * `.list { .card { … } }` is compared as `.list .card`. At-rules that pass
 * through, such as `@media`, are looked through. A parent only a
 * preprocessor can resolve, such as `&__icon`, leaves the selector as
 * written. A declaration with no selector to compare, such as one in a
 * keyframe or a Less mixin, never matches.
 *
 * @example
 * if (matchesIgnoredSelector({ decl, patterns: ignore })) {
 *   return;
 * }
 */
export function matchesIgnoredSelector({
  decl,
  patterns,
}: MatchesIgnoredSelectorOptions): boolean {
  const owner = getOwner(decl);

  if (patterns.length === 0 || owner.kind !== 'style-rule') {
    return false;
  }

  const { ruleNode } = owner;

  return getSelectors(ruleNode)
    .flatMap(
      (selector) => resolveSelector({ ruleNode, selector }) ?? [selector],
    )
    .every((selector) =>
      matchesIgnorePattern({ patterns, value: toSelectorText(selector) }),
    );
}
