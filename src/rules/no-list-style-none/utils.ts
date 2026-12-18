export const listStyleProperties = {
  listStyle: 'list-style',
  listStyleType: 'list-style-type',
};

/* Check if selector is within a nav element */
export function isNavSelector(selector: string): boolean {
  if (!/\bnav\b/.test(selector)) {
    return false;
  }

  if (/:not\([^)]*\bnav\b[^)]*\)/.test(selector)) {
    return false;
  }

  return true;
}

interface ValueToken {
  start: number;
  text: string;
}

const listStylePositionKeywords = ['inside', 'outside'];

const imageFunctionPattern =
  /^(?:-webkit-)?(?:url|image|image-set|cross-fade|element|(?:repeating-)?(?:linear|radial|conic)-gradient)\(/i;

/* Split a value on whitespace outside of functions and quoted strings */
function tokenizeValue(value: string): ValueToken[] {
  const tokens: ValueToken[] = [];
  let depth = 0;
  let quote: string | null = null;
  let start = -1;

  for (let index = 0; index <= value.length; index++) {
    const char = value[index];
    const isBoundary =
      char === undefined || (/\s/.test(char) && depth === 0 && !quote);

    if (isBoundary) {
      if (start !== -1) {
        tokens.push({ start, text: value.slice(start, index) });
        start = -1;
      }
      continue;
    }

    if (start === -1) {
      start = index;
    }

    if (quote) {
      if (char === '\\') {
        index++;
      } else if (char === quote) {
        quote = null;
      }
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '(') {
      depth++;
    } else if (char === ')') {
      depth = Math.max(0, depth - 1);
    }
  }

  return tokens;
}

/**
 * Find the `none` keyword that sets `list-style-type` to `none`, if any.
 *
 * In the `list-style` shorthand a `none` only applies to `list-style-type` when no
 * other value provides the type; otherwise it sets `list-style-image` (CSS Lists 3).
 * Returns the character offset of that `none`, or -1 when the type is not `none`.
 */
interface FindListStyleTypeNoneOptions {
  prop: string;
  value: string;
}

export function findListStyleTypeNone({
  prop,
  value,
}: FindListStyleTypeNoneOptions): number {
  const tokens = tokenizeValue(value);

  if (prop === listStyleProperties.listStyleType) {
    const [onlyToken] = tokens;

    return tokens.length === 1 && onlyToken?.text.toLowerCase() === 'none'
      ? onlyToken.start
      : -1;
  }

  const noneTokens = tokens.filter(
    (token) => token.text.toLowerCase() === 'none',
  );

  const [firstNone] = noneTokens;

  if (!firstNone) {
    return -1;
  }

  const hasTypeValue = tokens.some((token) => {
    const text = token.text.toLowerCase();

    return (
      text !== 'none' &&
      !listStylePositionKeywords.includes(text) &&
      !imageFunctionPattern.test(text)
    );
  });

  return hasTypeValue ? -1 : firstNone.start;
}
