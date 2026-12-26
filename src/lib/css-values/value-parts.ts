import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isTokenNode,
  sourceIndices,
} from '@csstools/css-parser-algorithms';
import {
  isTokenComma,
  isTokenDelim,
  isTokenDimension,
  isTokenHash,
  isTokenIdent,
  isTokenNumber,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import type { PlacedComponentValue } from './component-values';
import { getComponentValues } from './component-values';

/**
 * What a part of a value is.
 *
 * - `keyword`: a keyword in lowercase, such as `solid` or `blue`
 * - `number`: a number, with its unit in lowercase, which is empty for `0`
 * - `hash`: a color such as `#00f`
 * - `function`: a function by its name in lowercase, such as `rgb` or `var`
 * - `unknown`: anything else, such as a string, a preprocessor variable, or a
 *   number or keyword a preprocessor calculates with
 */
type ValuePartContent =
  | { keyword: string; kind: 'keyword' }
  | { kind: 'function'; name: string }
  | { kind: 'hash' }
  | { kind: 'number'; unit: string; value: number }
  | { kind: 'unknown' };

/** A top-level part of a value, with its range in `getValueSource()` */
export type ValuePart = ValuePartContent & {
  /** Exclusive */
  end: number;
  start: number;
};

/**
 * The top-level parts of the value of `decl`, in source order, without
 * comments. Use it for a shorthand whose parts can come in any order, such as
 * `outline` or `border`. For a value made only of keywords, use
 * `findKeywords()`.
 *
 * A value that can't be parsed gives nothing.
 *
 * @example
 * getValueParts(decl).some((part) => part.kind === 'number' && part.value === 0);
 */
export function getValueParts(decl: Declaration): ValuePart[] {
  return getComponentValues(decl)
    .filter(({ containers }) => containers.length === 0)
    .map(toValuePart);
}

/**
 * The parts of each item of the value of `decl`, split at its top-level commas,
 * such as each transition in `opacity 1s, color 2s ease`. A comma inside a
 * function, such as `cubic-bezier()`, doesn't split.
 *
 * A value that can't be parsed gives nothing.
 *
 * @example
 * getListedParts(decl).map((parts) => parts.length);
 */
export function getListedParts(decl: Declaration): ValuePart[][] {
  const items: ValuePart[][] = [];
  let item: ValuePart[] = [];

  for (const placed of getComponentValues(decl)) {
    if (placed.containers.length > 0) {
      continue;
    }

    if (isComma(placed.componentValue)) {
      item = [];
      continue;
    }

    if (item.length === 0) {
      items.push(item);
    }

    item.push(toValuePart(placed));
  }

  return items;
}

function isComma(componentValue: ComponentValue): boolean {
  return isTokenNode(componentValue) && isTokenComma(componentValue.value);
}

function toValuePart(placed: PlacedComponentValue): ValuePart {
  const [start, lastIndex] = sourceIndices(placed.componentValue);

  return { ...toContent(placed), end: lastIndex + 1, start };
}

function toContent({
  componentValue,
  next,
  previous,
}: PlacedComponentValue): ValuePartContent {
  // SCSS `$none` is a `$` and a keyword, and `0 + $width` isn't zero. A `$`
  // after a part only starts the next one, as in `0 $color`
  if (
    findDelimiter(previous) !== undefined ||
    (findDelimiter(next) ?? '$') !== '$'
  ) {
    return { kind: 'unknown' };
  }

  if (isFunctionNode(componentValue)) {
    return { kind: 'function', name: componentValue.getName().toLowerCase() };
  }

  if (!isTokenNode(componentValue)) {
    return { kind: 'unknown' };
  }

  const { value: token } = componentValue;

  if (isTokenIdent(token)) {
    return { keyword: token[4].value.toLowerCase(), kind: 'keyword' };
  }

  if (isTokenNumber(token)) {
    return { kind: 'number', unit: '', value: token[4].value };
  }

  if (isTokenDimension(token)) {
    const { unit, value } = token[4];

    return { kind: 'number', unit: unit.toLowerCase(), value };
  }

  return { kind: isTokenHash(token) ? 'hash' : 'unknown' };
}

function findDelimiter(part: ComponentValue | undefined): string | undefined {
  return isTokenNode(part) && isTokenDelim(part.value)
    ? part.value[4].value
    : undefined;
}
