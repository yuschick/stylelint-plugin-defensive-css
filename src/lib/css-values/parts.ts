import type {
  ComponentValue,
  FunctionNode,
} from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
  isWhiteSpaceOrCommentNode,
  parseListOfComponentValues,
  sourceIndices,
} from '@csstools/css-parser-algorithms';
import {
  isTokenAtKeyword,
  isTokenComma,
  isTokenDelim,
  isTokenIdent,
  isTokenNumeric,
  tokenize,
} from '@csstools/css-tokenizer';

/** Functions whose result the plugin can't know */
const unknownFunctions = new Set(['attr', 'env', 'var']);

/**
 * The units with a fixed size, in lowercase.
 * https://drafts.csswg.org/css-values/#absolute-lengths
 */
export const absoluteUnits: ReadonlySet<string> = new Set([
  'cm',
  'in',
  'mm',
  'pc',
  'pt',
  'px',
  'q',
]);

/** A viewport unit, such as `vw` or `dvmin`, but not a container's `cqw` */
const viewportUnitPattern = /^[dls]?v(?:b|h|i|max|min|w)$/i;

/**
 * Every function that calculates a number, in lowercase, except `rem()`, which
 * is often a Sass or PostCSS function that converts to `rem`
 * https://drafts.csswg.org/css-values/#math
 */
const mathFunctions: ReadonlySet<string> = new Set([
  'abs',
  'acos',
  'asin',
  'atan',
  'atan2',
  'calc',
  'clamp',
  'cos',
  'exp',
  'hypot',
  'log',
  'max',
  'min',
  'mod',
  'pow',
  'round',
  'sign',
  'sin',
  'sqrt',
  'tan',
]);

/**
 * The parts of `source`, or none when it can't be parsed. Never throws, so a
 * parser change can't crash Stylelint.
 */
export function parseComponentValues(source: string): ComponentValue[] {
  let parseErrorCount = 0;

  function onParseError(): void {
    parseErrorCount += 1;
  }

  try {
    const componentValues = parseListOfComponentValues(
      tokenize({ css: source }, { onParseError }),
      { onParseError },
    );

    return parseErrorCount > 0 ? [] : componentValues;
  } catch {
    return [];
  }
}

/** The parts of a value that aren't whitespace or a comment. */
export function withoutWhitespace(
  parts: readonly ComponentValue[],
): ComponentValue[] {
  return parts.filter((part) => !isWhiteSpaceOrCommentNode(part));
}

interface SplitAtOptions<Part> {
  isSeparator: (part: Part) => boolean;
  parts: readonly Part[];
}

/**
 * The parts between each separator, without the separators. An item may be
 * empty, as between the commas of `a,, b`, and no parts give one empty item.
 *
 * @example
 * const args = splitAt({ isSeparator: isComma, parts });
 */
export function splitAt<Part>({
  isSeparator,
  parts,
}: SplitAtOptions<Part>): Part[][] {
  const items: Part[][] = [[]];

  for (const part of parts) {
    if (isSeparator(part)) {
      items.push([]);
    } else {
      items.at(-1)?.push(part);
    }
  }

  return items;
}

/** Whether a part is a comma. */
export function isComma(part: ComponentValue): boolean {
  return isTokenNode(part) && isTokenComma(part.value);
}

/** The keyword a part is, in lowercase, such as `none`. */
export function findKeyword(part: ComponentValue): string | undefined {
  return isTokenNode(part) && isTokenIdent(part.value)
    ? part.value[4].value.toLowerCase()
    : undefined;
}

/**
 * The delimiter a part is, such as `/`, `*`, or the `$` that starts an SCSS
 * variable. A comma isn't one.
 */
export function findDelimiter(
  part: ComponentValue | undefined,
): string | undefined {
  return isTokenNode(part) && isTokenDelim(part.value)
    ? part.value[4].value
    : undefined;
}

/**
 * Whether a part is a preprocessor variable: a Less `@size`, or the `$` of an
 * SCSS `$size`, which the tokenizer reads as `$` and a keyword.
 */
export function isVariable(part: ComponentValue): boolean {
  return (
    findDelimiter(part) === '$' ||
    (isTokenNode(part) && isTokenAtKeyword(part.value))
  );
}

/**
 * Whether the plugin can't know what a part stands for: `var()`, `env()`,
 * `attr()` or a preprocessor variable. It doesn't cover interpolation such as
 * SCSS `#{$size}`.
 */
export function isUnknown(part: ComponentValue): boolean {
  return isFunctionNode(part)
    ? unknownFunctions.has(part.getName().toLowerCase())
    : isVariable(part);
}

/** Whether a unit is a viewport unit, such as `vw` or `dvmin`. */
export function isViewportUnit(unit: string): boolean {
  return viewportUnitPattern.test(unit);
}

/** Whether a part is a function that calculates a number, such as `calc()`. */
export function isMathFunction(part: ComponentValue): part is FunctionNode {
  return (
    isFunctionNode(part) && mathFunctions.has(part.getName().toLowerCase())
  );
}

interface IsOperatorOptions {
  componentValue: ComponentValue;
  operators: string[];
}

/** Whether a part is one of `operators`, such as `+`. */
export function isOperator({
  componentValue,
  operators,
}: IsOperatorOptions): boolean {
  const delimiter = findDelimiter(componentValue);

  return delimiter !== undefined && operators.includes(delimiter);
}

/**
 * Whether a part holds only numbers, with any unit, so its value depends on
 * nothing the plugin can't see. That's true for `16px` and `calc(1rem + 2vw)`,
 * and false for `auto`, `calc(var(--size) * 2)` and an unknown function.
 */
export function isCalculable(componentValue: ComponentValue): boolean {
  if (isFunctionNode(componentValue)) {
    return (
      isMathFunction(componentValue) &&
      withoutWhitespace(componentValue.value).every(isCalculable)
    );
  }

  if (isSimpleBlockNode(componentValue)) {
    return withoutWhitespace(componentValue.value).every(isCalculable);
  }

  return (
    (isTokenNode(componentValue) && isTokenNumeric(componentValue.value)) ||
    isComma(componentValue) ||
    isOperator({ componentValue, operators: ['*', '+', '-', '/'] })
  );
}

/** Where something is in a value, for the range of `report()` */
export interface ValueRange {
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /** The start in `getValueSource()` */
  start: number;
}

/** Where a part is in the value. */
export function getRange(part: ComponentValue): ValueRange {
  const [start, lastIndex] = sourceIndices(part);

  return { end: lastIndex + 1, start };
}
