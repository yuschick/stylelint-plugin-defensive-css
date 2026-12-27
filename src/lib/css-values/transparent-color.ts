import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isFunctionNode, isTokenNode } from '@csstools/css-parser-algorithms';
import {
  isTokenHash,
  isTokenNumber,
  isTokenPercentage,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getTopLevelValues } from './component-values';
import type { ValueRange } from './parts';
import {
  findKeyword,
  getRange,
  isComma,
  isOperator,
  isUnknown,
  splitAt,
  withoutWhitespace,
} from './parts';

/**
 * Functions that take their alpha after a `/`, or as a fourth argument
 * https://drafts.csswg.org/css-color-4/#color-syntax
 */
const colorFunctions: ReadonlySet<string> = new Set([
  'color',
  'hsl',
  'hsla',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'rgb',
  'rgba',
]);

/** A hex color whose alpha is zero, such as `0000` or `ff000000`, not `000` */
const transparentHexPattern = /^(?:[\da-f]{3}0|[\da-f]{6}00)$/i;

/**
 * The color in the value of `decl` that can't be seen, because it is
 * `transparent` or its alpha is written as zero, such as `#0000`,
 * `rgb(0 0 0 / 0%)` or `rgba(0, 0, 0, 0)`.
 *
 * It gives `undefined` when the alpha isn't written out, as with
 * `color-mix()` or `rgb(0 0 0 / var(--alpha))`, for a color inside another
 * function, such as `light-dark(transparent, black)`, and when any part of the
 * value can't be known, as with `var(--color)` or a preprocessor variable.
 *
 * @example
 * const isHidden = findTransparentColor(decl) !== undefined;
 */
export function findTransparentColor(
  decl: Declaration,
): ValueRange | undefined {
  const parts = getTopLevelValues(decl);

  if (parts.some(isUnknown)) {
    return undefined;
  }

  const color = parts.find(isTransparent);

  return color && getRange(color);
}

function isTransparent(part: ComponentValue): boolean {
  if (isFunctionNode(part)) {
    return (
      colorFunctions.has(part.getName().toLowerCase()) &&
      hasZeroAlpha(withoutWhitespace(part.value))
    );
  }

  if (isTokenNode(part) && isTokenHash(part.value)) {
    return transparentHexPattern.test(part.value[4].value);
  }

  return findKeyword(part) === 'transparent';
}

function hasZeroAlpha(parts: readonly ComponentValue[]): boolean {
  const [, afterSlash] = splitAt({
    isSeparator: (part) =>
      isOperator({ componentValue: part, operators: ['/'] }),
    parts,
  });
  const [, , , fourthArgument] = splitAt({ isSeparator: isComma, parts });
  const [alpha, ...rest] = afterSlash ?? fourthArgument ?? [];

  return alpha !== undefined && rest.length === 0 && isZeroAlpha(alpha);
}

// Browsers raise a negative alpha to zero, and read `none` as zero
function isZeroAlpha(part: ComponentValue): boolean {
  if (
    isTokenNode(part) &&
    (isTokenNumber(part.value) || isTokenPercentage(part.value))
  ) {
    return part.value[4].value <= 0;
  }

  return findKeyword(part) === 'none';
}
