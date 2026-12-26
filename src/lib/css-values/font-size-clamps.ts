import type {
  ComponentValue,
  FunctionNode,
} from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
  isWhiteSpaceOrCommentNode,
} from '@csstools/css-parser-algorithms';
import {
  isTokenComma,
  isTokenDelim,
  isTokenDimension,
  isTokenNumeric,
  isTokenPercentage,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';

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
export interface FontSizeClamp {
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /** Whether its middle argument uses a viewport unit, such as `vw` */
  hasViewportUnit: boolean;
  max: ClampBound;
  min: ClampBound;
  /** The start in `getValueSource()` */
  start: number;
}

/** A viewport unit, such as `vw` or `dvmin`, but not a container's `cqw` */
const viewportUnitPattern = /^[dls]?v(?:b|h|i|max|min|w)$/i;

// Not `rem()`, which is often a Sass or PostCSS function that converts to `rem`
const mathFunctions: ReadonlySet<string> = new Set([
  'abs',
  'calc',
  'clamp',
  'hypot',
  'max',
  'min',
  'mod',
  'round',
]);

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
  const topLevelValues = getComponentValues(decl)
    .filter(({ containers }) => containers.length === 0)
    .map(({ componentValue }) => componentValue);

  return findClamps(topLevelValues);
}

function findClamps(componentValues: ComponentValue[]): FontSizeClamp[] {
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
      return findScaledClamps(componentValue.value);
    }

    if (!isFunctionNode(componentValue)) {
      return [];
    }

    const functionName = componentValue.getName().toLowerCase();

    if (functionName === 'clamp') {
      return toFontSizeClamps(componentValue);
    }

    if (functionName === 'var') {
      return findClamps(withoutWhitespace(componentValue.value));
    }

    return functionName === 'calc'
      ? findScaledClamps(componentValue.value)
      : [];
  });
}

// Adding to a `clamp()` changes the ratio of its min and max, and scaling it
// doesn't
function findScaledClamps(componentValues: ComponentValue[]): FontSizeClamp[] {
  const parts = withoutWhitespace(componentValues);
  const isSum = parts.some((componentValue) =>
    isOperator({ componentValue, operators: ['+', '-'] }),
  );

  return isSum ? [] : findClamps(parts);
}

function toFontSizeClamps(clampNode: FunctionNode): FontSizeClamp[] {
  const [min, preferred, max, ...extraArguments] = splitArguments(
    clampNode.value,
  );

  if (!min || !preferred || !max || extraArguments.length > 0) {
    return [];
  }

  const [, , start] = clampNode.name;
  const [, , , lastIndex] = clampNode.endToken;

  return [
    {
      end: lastIndex + 1,
      hasViewportUnit: preferred.some(hasViewportUnit),
      max: toBound(max),
      min: toBound(min),
      start,
    },
  ];
}

function splitArguments(componentValues: ComponentValue[]): ComponentValue[][] {
  const args: ComponentValue[][] = [[]];

  for (const componentValue of withoutWhitespace(componentValues)) {
    if (isTokenNode(componentValue) && isTokenComma(componentValue.value)) {
      args.push([]);
    } else {
      args.at(-1)?.push(componentValue);
    }
  }

  return args;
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

// Whether it holds only numbers, so its value depends on nothing the plugin
// can't see
function isCalculable(componentValue: ComponentValue): boolean {
  if (isFunctionNode(componentValue)) {
    return (
      mathFunctions.has(componentValue.getName().toLowerCase()) &&
      withoutWhitespace(componentValue.value).every(isCalculable)
    );
  }

  if (isSimpleBlockNode(componentValue)) {
    return withoutWhitespace(componentValue.value).every(isCalculable);
  }

  return (
    isTokenNode(componentValue) &&
    (isTokenNumeric(componentValue.value) ||
      isTokenComma(componentValue.value) ||
      isOperator({ componentValue, operators: ['*', '+', '-', '/'] }))
  );
}

function hasViewportUnit(componentValue: ComponentValue): boolean {
  if (isFunctionNode(componentValue) || isSimpleBlockNode(componentValue)) {
    return componentValue.value.some(hasViewportUnit);
  }

  return (
    isTokenNode(componentValue) &&
    isTokenDimension(componentValue.value) &&
    viewportUnitPattern.test(componentValue.value[4].unit)
  );
}

interface IsOperatorOptions {
  componentValue: ComponentValue;
  operators: string[];
}

function isOperator({ componentValue, operators }: IsOperatorOptions): boolean {
  return (
    isTokenNode(componentValue) &&
    isTokenDelim(componentValue.value) &&
    operators.includes(componentValue.value[4].value)
  );
}

function withoutWhitespace(
  componentValues: ComponentValue[],
): ComponentValue[] {
  return componentValues.filter(
    (componentValue) => !isWhiteSpaceOrCommentNode(componentValue),
  );
}
