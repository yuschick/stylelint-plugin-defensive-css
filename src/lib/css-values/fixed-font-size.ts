import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isTokenDimension, isTokenPercentage } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { findFontSizePart } from './font-size-part';
import type { ValueRange } from './parts';
import { absoluteUnits, getRange, isCalculable, isViewportUnit } from './parts';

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
  const fixedSize = findFontSizePart({ decl, isMatch: isFixedSize });

  return fixedSize && getRange(fixedSize);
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
