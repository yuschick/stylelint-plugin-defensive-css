import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
  sourceIndices,
} from '@csstools/css-parser-algorithms';
import {
  isTokenAtKeyword,
  isTokenDelim,
  isTokenDimension,
  isTokenIdent,
  isTokenPercentage,
  isTokenString,
} from '@csstools/css-tokenizer';
import type { AtRule, Declaration } from 'postcss';

import { getComponentValues } from './component-values';

/** A length that is always the same size, with its range in the value */
export interface FixedLength {
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /** The start in `getValueSource()` */
  start: number;
}

/**
 * Functions whose result depends on their arguments together, so a fixed length
 * inside one can still give a flexible size, as in `clamp(200px, 50%, 800px)`
 */
const sizingFunctions = new Set([
  'calc',
  'calc-size',
  'clamp',
  'fit-content',
  'max',
  'min',
  'minmax',
  'translate',
  'translatex',
  'translatey',
]);

/** Sizes that depend on the content or the space available */
const flexibleKeywords = new Set([
  'auto',
  'fit-content',
  'max-content',
  'min-content',
  'stretch',
]);

/**
 * Each length in `px` in the value of a declaration, or the params of an
 * at-rule such as `@media`, in source order, except zero. A sizing function
 * such as `calc()` or `minmax()` is one length, given only when nothing in it
 * is flexible, or may be, such as a percentage, `auto`, `var()` or SCSS `$gap`.
 *
 * `repeat()` only repeats its tracks, so each is judged as if written out. Any
 * other function is left out, such as `rgb()`, `var()` or SCSS `rem(16px)`.
 *
 * A value that can't be parsed gives nothing.
 *
 * @example
 * const isFixed = getFixedLengths(decl).length > 0;
 */
export function getFixedLengths(node: AtRule | Declaration): FixedLength[] {
  const placedValues = getComponentValues(node);

  return placedValues.flatMap(({ componentValue, containers }) => {
    const isJudgedAlone = containers.every(
      (container) => container === '(' || container === 'repeat',
    );

    if (!isJudgedAlone) {
      return [];
    }

    const [start, lastIndex] = sourceIndices(componentValue);
    const range = { end: lastIndex + 1, start };

    if (!isSizingFunction(componentValue)) {
      return isPixelLength(componentValue) ? [range] : [];
    }

    const contents = placedValues
      .map((placed) => placed.componentValue)
      .filter((content) => {
        const [contentStart] = sourceIndices(content);

        return contentStart > start && contentStart < range.end;
      });

    return contents.some(isPixelLength) && !contents.some(isMaybeFlexible)
      ? [range]
      : [];
  });
}

function isSizingFunction(componentValue: ComponentValue): boolean {
  return (
    isFunctionNode(componentValue) &&
    sizingFunctions.has(componentValue.getName().toLowerCase())
  );
}

function isPixelLength(componentValue: ComponentValue): boolean {
  if (!isTokenNode(componentValue) || !isTokenDimension(componentValue.value)) {
    return false;
  }

  const { unit, value } = componentValue.value[4];

  return unit.toLowerCase() === 'px' && value !== 0;
}

// Inside a sizing function: another unit, a flexible keyword, or something
// whose value can't be known
function isMaybeFlexible(componentValue: ComponentValue): boolean {
  if (isFunctionNode(componentValue)) {
    return !isSizingFunction(componentValue);
  }

  if (!isTokenNode(componentValue)) {
    // `#{…}` interpolation, but not a calculation's parentheses
    return (
      isSimpleBlockNode(componentValue) && componentValue.startToken[1] === '{'
    );
  }

  const { value: token } = componentValue;

  if (isTokenDimension(token)) {
    return token[4].unit.toLowerCase() !== 'px';
  }

  if (isTokenIdent(token)) {
    return flexibleKeywords.has(token[4].value.toLowerCase());
  }

  // SCSS `$gap` starts with a `$`, and Less `~"…"` is a string
  return (
    isTokenPercentage(token) ||
    isTokenAtKeyword(token) ||
    isTokenString(token) ||
    (isTokenDelim(token) && token[4].value === '$')
  );
}
