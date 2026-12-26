import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isFunctionNode, isTokenNode } from '@csstools/css-parser-algorithms';
import type { CSSToken } from '@csstools/css-tokenizer';
import {
  isTokenAtKeyword,
  isTokenComma,
  isTokenDelim,
  isTokenDimension,
  isTokenIdent,
  isTokenPercentage,
  isTokenString,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';

/**
 * The keywords that can give the size in the `font` shorthand
 * https://drafts.csswg.org/css-fonts/#font-size-prop
 */
const fontSizeKeywords = new Set([
  'large',
  'larger',
  'math',
  'medium',
  'small',
  'smaller',
  'x-large',
  'x-small',
  'xx-large',
  'xx-small',
  'xxx-large',
]);

/** Functions whose result the plugin can't know */
const unknownFunctions = new Set(['attr', 'env', 'var']);

/** One family in a font family list */
export interface FontFamily {
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /**
   * Whether it's a single unquoted keyword, such as `serif`, which may be a
   * generic family. A quoted `"serif"` names a family called serif.
   */
  isKeyword: boolean;
  /**
   * The name as written, without quotes, and with the words of an unquoted
   * name joined by one space, so `Times   New Roman` is `Times New Roman`
   */
  name: string;
  /** The start in `getValueSource()` */
  start: number;
}

/**
 * The families in the value of `decl`, a `font-family` or `font` declaration,
 * in source order. In the shorthand, the families are what follows the size
 * and the optional line height, so `font: bold 12px/1.5 Foo, serif` gives
 * `Foo` and `serif`.
 *
 * It gives `undefined` when the families can't be known: a value with `var()`
 * or a preprocessor variable, which may hold any family, a shorthand without
 * a size that doesn't end in a quoted name, or anything that isn't a family
 * name.
 *
 * @example
 * findFontFamilies(decl)?.some(({ isKeyword, name }) => isKeyword && name === 'serif');
 */
export function findFontFamilies(decl: Declaration): FontFamily[] | undefined {
  const parts = getComponentValues(decl)
    .filter(({ containers }) => containers.length === 0)
    .map(({ componentValue }) => componentValue);

  if (parts.length === 0 || parts.some(isUnknown)) {
    return undefined;
  }

  const [first = [], ...rest] = splitAtCommas(parts);
  const firstFamily =
    decl.prop.toLowerCase() === 'font' ? findAfterSize(first) : first;

  if (firstFamily === undefined) {
    return undefined;
  }

  const families = [firstFamily, ...rest].map(toFamily);

  return families.every((family) => family !== undefined)
    ? families
    : undefined;
}

function isUnknown(componentValue: ComponentValue): boolean {
  if (isFunctionNode(componentValue)) {
    return unknownFunctions.has(componentValue.getName().toLowerCase());
  }

  return isTokenNode(componentValue) && isVariable(componentValue.value);
}

// A Less `@stack`, or an SCSS `$stack`, which the tokenizer reads as `$` and
// a keyword
function isVariable(token: CSSToken): boolean {
  return (
    isTokenAtKeyword(token) || (isTokenDelim(token) && token[4].value === '$')
  );
}

function splitAtCommas(parts: ComponentValue[]): ComponentValue[][] {
  const items: ComponentValue[][] = [[]];

  for (const part of parts) {
    if (isTokenNode(part) && isTokenComma(part.value)) {
      items.push([]);
    } else {
      items.at(-1)?.push(part);
    }
  }

  return items;
}

/**
 * The part of the shorthand's first item after its size and line height. A
 * shorthand without a size is invalid, but one ending in a quoted name, such
 * as `bold "Custom Font"`, clearly names its family.
 */
function findAfterSize(item: ComponentValue[]): ComponentValue[] | undefined {
  const sizeIndex = item.findIndex(isFontSize);

  if (sizeIndex === -1) {
    const last = item.at(-1);

    return last && isTokenNode(last) && isTokenString(last.value)
      ? [last]
      : undefined;
  }

  const next = item[sizeIndex + 1];
  const hasLineHeight =
    next !== undefined &&
    isTokenNode(next) &&
    isTokenDelim(next.value) &&
    next.value[4].value === '/';

  return item.slice(sizeIndex + (hasLineHeight ? 3 : 1));
}

// A number without a unit is a weight, such as `700`, not a size
function isFontSize(componentValue: ComponentValue): boolean {
  if (isFunctionNode(componentValue)) {
    return true;
  }

  if (!isTokenNode(componentValue)) {
    return false;
  }

  const token = componentValue.value;

  return (
    isTokenDimension(token) ||
    isTokenPercentage(token) ||
    (isTokenIdent(token) && fontSizeKeywords.has(token[4].value.toLowerCase()))
  );
}

// A family is one string, or one or more keywords
function toFamily(item: ComponentValue[]): FontFamily | undefined {
  const tokens = item.flatMap((part) =>
    isTokenNode(part) ? [part.value] : [],
  );
  const [first] = tokens;
  const last = tokens.at(-1);

  if (!first || !last || tokens.length !== item.length) {
    return undefined;
  }

  const bounds = { end: last[3] + 1, start: first[2] };

  if (isTokenString(first)) {
    return tokens.length === 1
      ? { ...bounds, isKeyword: false, name: first[4].value }
      : undefined;
  }

  const words = tokens.flatMap((token) =>
    isTokenIdent(token) ? [token[4].value] : [],
  );

  return words.length === tokens.length
    ? { ...bounds, isKeyword: words.length === 1, name: words.join(' ') }
    : undefined;
}
