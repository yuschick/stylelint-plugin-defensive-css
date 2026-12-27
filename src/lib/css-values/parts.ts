import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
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
  tokenize,
} from '@csstools/css-tokenizer';

/** Functions whose result the plugin can't know */
const unknownFunctions = new Set(['attr', 'env', 'var']);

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
