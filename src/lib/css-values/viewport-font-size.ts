import type {
  ComponentValue,
  FunctionNode,
} from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
} from '@csstools/css-parser-algorithms';
import {
  isTokenDimension,
  isTokenNumeric,
  isTokenPercentage,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { findFontSizePart } from './font-size-part';
import type { ValueRange } from './parts';
import {
  findKeyword,
  getRange,
  isCalculable,
  isComma,
  isOperator,
  isViewportUnit,
  splitAt,
  withoutWhitespace,
} from './parts';

/**
 * The font size in the value of `decl`, a `font-size` or `font`, when it can
 * never be larger than a length in viewport units, such as `5vw`,
 * `calc(2vw * 1.5)` or `min(5vw, 3rem)`. A `var()` fallback counts too.
 *
 * It gives `undefined` for a size with another part that can be larger, such
 * as `calc(1rem + 2vw)`, `max(1rem, 5vw)` or `clamp(1rem, 5vw, 2rem)`, or that
 * the plugin can't read, such as `calc(5vw * var(--scale))` or SCSS
 * `5vw * $scale`.
 *
 * @example
 * const isViewportSized = findViewportFontSize(decl) !== undefined;
 */
export function findViewportFontSize(
  decl: Declaration,
): undefined | ValueRange {
  const sizePart = findFontSizePart({
    decl,
    isMatch: (componentValue) => findViewportSize(componentValue) !== undefined,
  });
  const viewportSize = sizePart && findViewportSize(sizePart);

  return viewportSize && getRange(viewportSize);
}

// The part itself, or the one in its `var()` fallback
function findViewportSize(
  componentValue: ComponentValue,
): ComponentValue | undefined {
  if (
    !isFunctionNode(componentValue) ||
    componentValue.getName().toLowerCase() !== 'var'
  ) {
    return isViewportLimited([componentValue]) ? componentValue : undefined;
  }

  const [, fallback = [], ...otherArguments] = getArguments(componentValue);
  const [onlyPart, ...otherParts] = fallback;

  return onlyPart && otherParts.length + otherArguments.length === 0
    ? findViewportSize(onlyPart)
    : undefined;
}

// Whether every term of a sum or a difference is limited, so `5vw - 1rem`,
// which is less certain, isn't
function isViewportLimited(calculation: readonly ComponentValue[]): boolean {
  const terms = splitAt({
    isSeparator: (componentValue) =>
      isOperator({ componentValue, operators: ['+', '-'] }),
    parts: calculation,
  });

  return terms.every(isLimitedTerm);
}

// One length in viewport units, scaled only by plain numbers
function isLimitedTerm(term: readonly ComponentValue[]): boolean {
  const limitedIndex = term.findIndex(isLimitedPart);
  const limitedPart = term[limitedIndex];
  const beforeLimited = term[limitedIndex - 1];

  return (
    limitedPart !== undefined &&
    !(
      beforeLimited &&
      isOperator({ componentValue: beforeLimited, operators: ['/'] })
    ) &&
    term.every(
      (componentValue) =>
        componentValue === limitedPart || isPlainNumber(componentValue),
    )
  );
}

function isLimitedPart(componentValue: ComponentValue): boolean {
  if (isSimpleBlockNode(componentValue)) {
    return (
      componentValue.startToken[1] === '(' &&
      isViewportLimited(withoutWhitespace(componentValue.value))
    );
  }

  if (!isFunctionNode(componentValue)) {
    return isViewportLength(componentValue);
  }

  const calculations = getArguments(componentValue);

  switch (componentValue.getName().toLowerCase()) {
    case 'calc':
    case 'max': {
      return calculations.every(isViewportLimited);
    }
    case 'clamp': {
      return isLimitedClamp(calculations);
    }
    case 'min': {
      return calculations.some(isViewportLimited);
    }
    default: {
      return false;
    }
  }
}

// `clamp(min, size, max)` is `max(min, min(size, max))`, and a min of `none`
// sets no limit
function isLimitedClamp(calculations: readonly ComponentValue[][]): boolean {
  const [min = [], size = [], max = [], ...otherCalculations] = calculations;
  const [minPart, ...otherMinParts] = min;
  const hasNoMin =
    minPart !== undefined &&
    otherMinParts.length === 0 &&
    findKeyword(minPart) === 'none';

  return (
    max.length > 0 &&
    otherCalculations.length === 0 &&
    (hasNoMin || isViewportLimited(min)) &&
    (isViewportLimited(size) || isViewportLimited(max))
  );
}

function isViewportLength(componentValue: ComponentValue): boolean {
  if (!isTokenNode(componentValue) || !isTokenDimension(componentValue.value)) {
    return false;
  }

  const { unit, value } = componentValue.value[4];

  return isViewportUnit(unit) && value > 0;
}

// Numbers and their operators, such as `*`, or `(4 / 3)`, without any unit
function isPlainNumber(componentValue: ComponentValue): boolean {
  return (
    isCalculable(componentValue) &&
    !componentValue
      .tokens()
      .filter(isTokenNumeric)
      .some((token) => isTokenDimension(token) || isTokenPercentage(token))
  );
}

function getArguments(functionNode: FunctionNode): ComponentValue[][] {
  return splitAt({
    isSeparator: isComma,
    parts: withoutWhitespace(functionNode.value),
  });
}
