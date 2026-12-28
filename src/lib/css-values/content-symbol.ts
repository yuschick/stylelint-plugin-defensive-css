import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isFunctionNode, isTokenNode } from '@csstools/css-parser-algorithms';
import { isTokenString } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getTopLevelValues } from './component-values';
import type { ValueRange } from './parts';
import { findKeyword, getRange, withoutWhitespace } from './parts';

/**
 * Functions that give text or an image to `content`, and never the `/` before
 * alternative text. Any other may come from a preprocessor.
 * https://drafts.csswg.org/css-content/#content-property
 */
const contentFunctions: ReadonlySet<string> = new Set([
  '-webkit-image-set',
  'attr',
  'counter',
  'counters',
  'image-set',
  'url',
]);

/** `linear-gradient` or `-webkit-radial-gradient`, but not `gradient-map` */
const gradientPattern = /-gradient$/;

/**
 * An emoji, or a symbol such as `→`, `×` or `✔`, with what follows it to choose
 * its style. It doesn't match an ASCII symbol such as `+`, a currency such as
 * `€`, punctuation such as `•` or `›`, a character of an icon font, which has
 * no name, or `©`, `®`, `™` and `°`, whose names say what they mean.
 */
const symbolPattern =
  /(?![©®™°])(?:\p{RGI_Emoji}|[[\p{Extended_Pictographic}\p{Sm}\p{So}]--\p{ASCII}][\uFE0E\uFE0F]?)/v;

/**
 * One character of a string as written: an escape such as `\2197`, with the
 * space that ends it, an escaped line break or character, or the character
 * itself. It doesn't match two characters, such as `ab`.
 */
const characterPattern =
  /\\([\da-f]{1,6})(?:\r\n|\s)?|\\(?:\r\n|[\n\f\r])|\\?([\s\S])/giu;

/** A symbol in a string, with its range as written */
interface ContentSymbol extends ValueRange {
  /** The symbol itself, such as `→` for `\2192` */
  symbol: string;
}

/**
 * The first symbol or emoji in the strings of `decl`, a `content` declaration,
 * when it has no alternative text after a `/`, so a screen reader may say its
 * name.
 *
 * It gives `undefined` when any part can't be known, such as `var(--icon)` or a
 * preprocessor variable, which may hold the alternative text.
 *
 * @example
 * const contentSymbol = findContentSymbol(decl);
 */
export function findContentSymbol(
  decl: Declaration,
): ContentSymbol | undefined {
  const parts = getTopLevelValues(decl);

  // The `/` before alternative text isn't content, so it ends the search too
  if (!parts.every(isContent)) {
    return undefined;
  }

  for (const part of parts) {
    const contentSymbol = findSymbol(part);

    if (contentSymbol) {
      return contentSymbol;
    }
  }

  return undefined;
}

function isContent(part: ComponentValue): boolean {
  if (!isFunctionNode(part)) {
    return (
      findKeyword(part) !== undefined ||
      // An unquoted `url()` is a token, not a function
      (isTokenNode(part) &&
        ['string-token', 'url-token'].includes(part.value[0]))
    );
  }

  const name = part.getName().toLowerCase();

  return (
    (contentFunctions.has(name) && !hasSyntaxType(part.value)) ||
    gradientPattern.test(name)
  );
}

// `attr(data-icon type(*))` can give any value, not only text
function hasSyntaxType(parts: ComponentValue[]): boolean {
  return withoutWhitespace(parts).some(
    (part) => isFunctionNode(part) && part.getName().toLowerCase() === 'type',
  );
}

interface Character extends ValueRange {
  text: string;
  /** Where `text` starts once the characters are joined */
  textStart: number;
}

function findSymbol(part: ComponentValue): ContentSymbol | undefined {
  if (!isTokenNode(part) || !isTokenString(part.value)) {
    return undefined;
  }

  const [, source] = part.value;
  const characters = getCharacters(source);
  const match = symbolPattern.exec(characters.map(({ text }) => text).join(''));

  if (!match) {
    return undefined;
  }

  const { 0: symbol, index } = match;
  const offset = getRange(part).start;
  // An escaped line break has no text, so it isn't part of the symbol
  const matched = characters.filter(
    ({ text, textStart }) =>
      text !== '' && textStart >= index && textStart < index + symbol.length,
  );

  return {
    end: offset + Math.max(...matched.map(({ end }) => end)),
    start: offset + Math.min(...matched.map(({ start }) => start)),
    symbol,
  };
}

function getCharacters(source: string): Character[] {
  let textStart = 0;

  return [...source.matchAll(characterPattern)].map((match) => {
    const [written, code, plainText = ''] = match;
    const text = code === undefined ? plainText : toCodePoint(code);
    const character: Character = {
      end: match.index + written.length,
      start: match.index,
      text,
      textStart,
    };

    textStart += text.length;

    return character;
  });
}

// CSS reads zero, half of a pair and anything past the last character as U+FFFD
// https://drafts.csswg.org/css-syntax/#consume-escaped-code-point
function toCodePoint(code: string): string {
  const codePoint = Number.parseInt(code, 16);

  return codePoint === 0 ||
    codePoint > 0x10_ff_ff ||
    (codePoint >= 0xd8_00 && codePoint <= 0xdf_ff)
    ? '\uFFFD'
    : String.fromCodePoint(codePoint);
}
