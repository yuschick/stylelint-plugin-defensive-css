import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isTokenDimension, isTokenPercentage } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import type { PlacedComponentValue } from './component-values';
import { getTopLevelParts } from './component-values';
import type { ValueRange } from './parts';
import {
  findDelimiter,
  getRange,
  isCalculable,
  isOperator,
  isViewportUnit,
  splitAt,
} from './parts';

/** https://drafts.csswg.org/css-values/#absolute-lengths */
const absoluteUnits: ReadonlySet<string> = new Set([
  'cm',
  'in',
  'mm',
  'pc',
  'pt',
  'px',
  'q',
]);

/**
 * The font size in the value of `decl`, a `font-size` or `font`, when it has a
 * fixed length, such as `16px` or `12pt`, and nothing that follows the size of
 * other text. That includes one that follows only the screen, such as
 * `clamp(14px, 1vw, 18px)`.
 *
 * It gives `undefined` for any other size: a relative one, such as `100%` or
 * `calc(1rem + 2px)`, zero, only viewport units, or one the plugin can't
 * read, such as `var(--size, 16px)` or SCSS `16px * $scale`. The line height
 * in `font: 100%/24px serif` isn't a font size.
 *
 * @example
 * const isFixed = findFixedFontSize(decl) !== undefined;
 */
export function findFixedFontSize(decl: Declaration): ValueRange | undefined {
  const parts = getTopLevelParts(decl);
  const fixedSize =
    decl.prop.toLowerCase() === 'font'
      ? findShorthandSize(parts)
      : findOnlyPart(parts);

  return fixedSize && isFixedSize(fixedSize) ? getRange(fixedSize) : undefined;
}

// Several parts are arithmetic only a preprocessor reads, such as `16px * 2`
function findOnlyPart(
  parts: readonly PlacedComponentValue[],
): ComponentValue | undefined {
  return parts.length === 1 ? parts[0]?.componentValue : undefined;
}

// Everything before the size is a keyword or a plain number, and after the
// first `/` is the line height
function findShorthandSize(
  parts: readonly PlacedComponentValue[],
): ComponentValue | undefined {
  const [beforeLineHeight = []] = splitAt({
    isSeparator: ({ componentValue }) =>
      isOperator({ componentValue, operators: ['/'] }),
    parts,
  });

  return beforeLineHeight.find(
    (part) => isFixedSize(part.componentValue) && !isOperand(part),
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

function isFixedSize(componentValue: ComponentValue): boolean {
  if (!isCalculable(componentValue)) {
    return false;
  }

  const tokens = componentValue.tokens();
  const dimensions = tokens
    .filter(isTokenDimension)
    .map(([, , , , { unit, value }]) => ({ unit: unit.toLowerCase(), value }));

  return (
    !tokens.some(isTokenPercentage) &&
    dimensions.every(
      ({ unit }) => absoluteUnits.has(unit) || isViewportUnit(unit),
    ) &&
    dimensions.some(({ unit, value }) => absoluteUnits.has(unit) && value !== 0)
  );
}
