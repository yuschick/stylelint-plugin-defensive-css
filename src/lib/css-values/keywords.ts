import type { Declaration } from 'postcss';

import { getTopLevelValues } from './component-values';
import { findKeyword } from './parts';

/**
 * The keywords of the value of `decl`, in lowercase and source order, such as
 * `['block', 'flex']` for `display: Block FLEX`. Comments are left out.
 *
 * A value with anything else at its top level, such as `var()`, a number or a
 * string, gives `undefined`, because its keywords can't be known. So does a
 * value that can't be parsed. A rule treats either as unknown, never as a
 * value without the keyword it looks for.
 *
 * @example
 * findKeywords(decl)?.includes('wrap');
 */
export function findKeywords(decl: Declaration): string[] | undefined {
  const keywords: string[] = [];

  for (const part of getTopLevelValues(decl)) {
    const keyword = findKeyword(part);

    if (keyword === undefined) {
      return undefined;
    }

    keywords.push(keyword);
  }

  return keywords.length > 0 ? keywords : undefined;
}
