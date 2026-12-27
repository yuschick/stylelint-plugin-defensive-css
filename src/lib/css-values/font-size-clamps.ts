import type {
  ComponentValue,
  FunctionNode,
} from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
} from '@csstools/css-parser-algorithms';
import { isTokenDimension, isTokenPercentage } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getTopLevelValues } from './component-values';
import type { ValueRange } from './parts';
import {
  getRange,
  isCalculable,
  isComma,
  isOperator,
  isViewportUnit,
  splitAt,
  withoutWhitespace,
} from './parts';

/**
 * The min or max of a `clamp()`.
 *
 * - `size`: one number with a unit, such as `16px` or `100%`
 * - `calculated`: made only of numbers, but not one with a unit, such as
 *   `calc(1rem + 2px)` or `0`
 * - `unknown`: anything else, such as `var(--min)`, `none`, SCSS `$min` or a
 *   custom function
 */
export type ClampBound =
  | { kind: 'calculated' }
  | { kind: 'size'; unit: string; value: number }
  | { kind: 'unknown' };

/** A `clamp()` that sets a font size */
export interface FontSizeClamp extends ValueRange {
  /** Whether its middle argument uses a viewport unit, such as `vw` */
  hasViewportUnit: boolean;
  max: ClampBound;
  min: ClampBound;
}

/**
 * Every `clamp()` that sets the font size in the value of `decl`, a
 * `font-size` or `font`, in source order.
 *
 * It may be the size itself, a `var()` fallback, or scaled in `calc()`, as in
 * `calc(clamp(1rem, 5vw, 2rem) * 2)`, which keeps the ratio of its min and
 * max. One that is only a part of the size is left out, as in
 * `calc(1rem + clamp(…))` or `min(2rem, clamp(…))`, and so is the line height
 * in `font: 1rem / clamp(…) serif`.
 *
 * @example
 * getFontSizeClamps(decl).filter(({ hasViewportUnit }) => hasViewportUnit);
 */
export function getFontSizeClamps(decl: Declaration): FontSizeClamp[] {
  return getClamps(getTopLevelValues(decl));
}

function getClamps(componentValues: ComponentValue[]): FontSizeClamp[] {
  return componentValues.flatMap((componentValue, index) => {
    const previous = componentValues[index - 1];

    // A line height in `font`, or a divisor in `calc()`
    if (
      previous &&
      isOperator({ componentValue: previous, operators: ['/'] })
    ) {
      return [];
    }

    if (isSimpleBlockNode(componentValue)) {
      return getScaledClamps(componentValue.value);
    }

    if (!isFunctionNode(componentValue)) {
      return [];
    }

    const functionName = componentValue.getName().toLowerCase();

    if (functionName === 'clamp') {
      return toFontSizeClamps(componentValue);
    }

    if (functionName === 'var') {
      return getClamps(withoutWhitespace(componentValue.value));
    }

    return functionName === 'calc' ? getScaledClamps(componentValue.value) : [];
  });
}

// Adding to a `clamp()` changes the ratio of its min and max, and scaling it
// doesn't
function getScaledClamps(componentValues: ComponentValue[]): FontSizeClamp[] {
  const parts = withoutWhitespace(componentValues);
  const isSum = parts.some((componentValue) =>
    isOperator({ componentValue, operators: ['+', '-'] }),
  );

  return isSum ? [] : getClamps(parts);
}

function toFontSizeClamps(clampNode: FunctionNode): FontSizeClamp[] {
  const [min, preferred, max, ...extraArguments] = splitAt({
    isSeparator: isComma,
    parts: withoutWhitespace(clampNode.value),
  });

  if (!min || !preferred || !max || extraArguments.length > 0) {
    return [];
  }

  return [
    {
      ...getRange(clampNode),
      hasViewportUnit: preferred.some(hasViewportUnit),
      max: toBound(max),
      min: toBound(min),
    },
  ];
}

function toBound(componentValues: ComponentValue[]): ClampBound {
  const [componentValue, ...rest] = componentValues;

  if (isTokenNode(componentValue) && rest.length === 0) {
    const token = componentValue.value;

    if (isTokenDimension(token)) {
      const { unit, value } = token[4];

      return { kind: 'size', unit: unit.toLowerCase(), value };
    }

    if (isTokenPercentage(token)) {
      return { kind: 'size', unit: '%', value: token[4].value };
    }
  }

  return componentValues.length > 0 && componentValues.every(isCalculable)
    ? { kind: 'calculated' }
    : { kind: 'unknown' };
}

function hasViewportUnit(componentValue: ComponentValue): boolean {
  if (isFunctionNode(componentValue) || isSimpleBlockNode(componentValue)) {
    return componentValue.value.some(hasViewportUnit);
  }

  return (
    isTokenNode(componentValue) &&
    isTokenDimension(componentValue.value) &&
    isViewportUnit(componentValue.value[4].unit)
  );
}
