import type { ComponentValue } from '@csstools/css-parser-algorithms';
import type { Declaration } from 'postcss';

import type { PlacedComponentValue } from './component-values';
import { getTopLevelParts } from './component-values';
import { findDelimiter, isOperator, splitAt } from './parts';

interface FindFontSizePartOptions {
  /** A `font-size` or `font` */
  decl: Declaration;
  /** Whether a part is the kind of size to find */
  isMatch: (componentValue: ComponentValue) => boolean;
}

/**
 * The part of the value of `decl` that is its font size, when it matches. The
 * line height in `font: 100%/24px serif` isn't a font size, and nor is
 * arithmetic only a preprocessor reads, such as SCSS `16px * $scale`.
 */
export function findFontSizePart({
  decl,
  isMatch,
}: FindFontSizePartOptions): ComponentValue | undefined {
  const parts = getTopLevelParts(decl);

  if (decl.prop.toLowerCase() === 'font') {
    return findShorthandSize({ isMatch, parts });
  }

  const [onlyPart, ...otherParts] = parts;

  // Several parts are arithmetic only a preprocessor reads, such as `16px * 2`
  return onlyPart && otherParts.length === 0 && isMatch(onlyPart.componentValue)
    ? onlyPart.componentValue
    : undefined;
}

interface FindShorthandSizeOptions extends Pick<
  FindFontSizePartOptions,
  'isMatch'
> {
  parts: readonly PlacedComponentValue[];
}

// Everything before the size is a keyword or a plain number, and after the
// first `/` is the line height
function findShorthandSize({
  isMatch,
  parts,
}: FindShorthandSizeOptions): ComponentValue | undefined {
  const [beforeLineHeight = []] = splitAt({
    isSeparator: ({ componentValue }) =>
      isOperator({ componentValue, operators: ['/'] }),
    parts,
  });

  return beforeLineHeight.find(
    (part) => isMatch(part.componentValue) && !isOperand(part),
  )?.componentValue;
}

// Part of arithmetic only a preprocessor reads, such as `16px * $scale`. A `/`
// starts the line height, and a `$` an SCSS variable.
function isOperand({ next, previous }: PlacedComponentValue): boolean {
  return (
    findDelimiter(previous) !== undefined ||
    !['$', '/', undefined].includes(findDelimiter(next))
  );
}
