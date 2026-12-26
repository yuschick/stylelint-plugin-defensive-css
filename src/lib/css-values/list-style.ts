import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isTokenNode,
  sourceIndices,
} from '@csstools/css-parser-algorithms';
import type { CSSToken } from '@csstools/css-tokenizer';
import {
  isTokenAtKeyword,
  isTokenDelim,
  isTokenIdent,
  isTokenURL,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';

/** Functions whose result the plugin can't know */
const unknownFunctions = new Set(['attr', 'env', 'var']);

/**
 * Functions that give an image, which sets `list-style-image` in the shorthand
 * https://drafts.csswg.org/css-images-4/#image-values
 */
const imageFunctions = new Set([
  '-webkit-image-set',
  'conic-gradient',
  'cross-fade',
  'element',
  'image',
  'image-set',
  'linear-gradient',
  'radial-gradient',
  'repeating-conic-gradient',
  'repeating-linear-gradient',
  'repeating-radial-gradient',
  'url',
]);

/**
 * Keywords that set `list-style-position` in the shorthand
 * https://drafts.csswg.org/css-lists/#list-style-position-property
 */
const positionKeywords = new Set(['inside', 'outside']);

/** The part of a value that sets `list-style-type` */
export interface ListStyleType {
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /**
   * The keyword in lowercase, such as `none` or `disc`, or `undefined` for a
   * string such as `"-"` or a function such as `symbols()`
   */
  keyword?: string;
  /** The start in `getValueSource()` */
  start: number;
}

/**
 * The part of the value of `decl`, a `list-style-type` or `list-style`
 * declaration, that sets the marker type. In the shorthand, `none` sets
 * whichever of the type and the image nothing else sets, so it is the type in
 * `none` and `url(a.png) none`, but the image in `none disc`.
 *
 * It gives `undefined` when the type can't be known, as with `var()` or a
 * preprocessor variable, and when the value doesn't set it, as in
 * `list-style: inside`.
 * https://drafts.csswg.org/css-lists/#list-style-property
 *
 * @example
 * findListStyleType(decl)?.keyword === 'none';
 */
export function findListStyleType(
  decl: Declaration,
): ListStyleType | undefined {
  const parts = getComponentValues(decl)
    .filter(({ containers }) => containers.length === 0)
    .map(({ componentValue }) => componentValue);

  if (parts.some(isUnknown)) {
    return undefined;
  }

  if (decl.prop.toLowerCase() === 'list-style-type') {
    const [onlyPart] = parts;

    return parts.length === 1 && onlyPart
      ? toListStyleType(onlyPart)
      : undefined;
  }

  const typePart =
    parts.find(isTypeValue) ?? parts.find((part) => toKeyword(part) === 'none');

  return typePart && toListStyleType(typePart);
}

// Anything but `none`, a position or an image, such as `disc`, `"-"` or
// `symbols()`
function isTypeValue(part: ComponentValue): boolean {
  const keyword = toKeyword(part);

  if (keyword !== undefined) {
    return keyword !== 'none' && !positionKeywords.has(keyword);
  }

  if (isFunctionNode(part)) {
    return !imageFunctions.has(part.getName().toLowerCase());
  }

  return !isTokenNode(part) || !isTokenURL(part.value);
}

function isUnknown(part: ComponentValue): boolean {
  if (isFunctionNode(part)) {
    return unknownFunctions.has(part.getName().toLowerCase());
  }

  return isTokenNode(part) && isVariable(part.value);
}

// A Less `@type`, or an SCSS `$type`, which the tokenizer reads as `$` and a
// keyword
function isVariable(token: CSSToken): boolean {
  return (
    isTokenAtKeyword(token) || (isTokenDelim(token) && token[4].value === '$')
  );
}

function toKeyword(part: ComponentValue): string | undefined {
  return isTokenNode(part) && isTokenIdent(part.value)
    ? part.value[4].value.toLowerCase()
    : undefined;
}

function toListStyleType(part: ComponentValue): ListStyleType {
  const [start, lastIndex] = sourceIndices(part);

  return { end: lastIndex + 1, keyword: toKeyword(part), start };
}
