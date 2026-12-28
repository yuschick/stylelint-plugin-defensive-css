import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
} from '@csstools/css-parser-algorithms';
import { isTokenPercentage } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getTopLevelValues } from './component-values';
import {
  findDelimiter,
  findKeyword,
  isComma,
  isMathFunction,
  isUnknown,
  splitAt,
  withoutWhitespace,
} from './parts';

/**
 * The sides of an anchor that each top-level part of the value of `decl` is
 * placed at, so `inset: anchor(--tip Bottom) auto` gives `[['bottom'], []]`. A
 * side is a keyword in lowercase, or a percentage such as `100%`.
 *
 * An `anchor()` counts on its own or in a math function, such as
 * `calc(anchor(top) + 8px)`. One that is only a fallback, as in
 * `var(--top, anchor(bottom))`, doesn't, and nor does a side that can't be
 * read, such as `anchor(var(--side))`.
 *
 * A value gives nothing when it can't be parsed, or when a top-level `var()`
 * or preprocessor variable may stand for several parts.
 *
 * @example
 * getAnchorSides(decl).flat().includes('bottom');
 */
export function getAnchorSides(decl: Declaration): string[][] {
  const parts = getTopLevelValues(decl);

  return parts.some(
    (part) => isUnknown(part) || findDelimiter(part) !== undefined,
  )
    ? []
    : parts.map(getSides);
}

function getSides(part: ComponentValue): string[] {
  if (isMathFunction(part) || isSimpleBlockNode(part)) {
    return part.value.flatMap(getSides);
  }

  if (!isFunctionNode(part) || part.getName().toLowerCase() !== 'anchor') {
    return [];
  }

  // The rest is what to use when there is no anchor
  const [reference = []] = splitAt({ isSeparator: isComma, parts: part.value });
  const parts = withoutWhitespace(reference);

  // SCSS `$top` is a `$` and a keyword, which isn't the side
  if (parts.some((component) => findDelimiter(component) !== undefined)) {
    return [];
  }

  return parts.flatMap((component) => findSide(component) ?? []);
}

// The anchor's name, such as `--tip`, may come before or after the side
function findSide(part: ComponentValue): string | undefined {
  if (isTokenNode(part) && isTokenPercentage(part.value)) {
    return `${String(part.value[4].value)}%`;
  }

  const keyword = findKeyword(part);

  return keyword?.startsWith('--') ? undefined : keyword;
}
