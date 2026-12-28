/**
 * Range markers for rule tests: a reject case writes `a { «display: flex»; }`,
 * and the adapter checks the problem's range from where the markers sit.
 */

export interface Range {
  column: number;
  endColumn: number;
  endLine: number;
  line: number;
}

interface MarkedCode {
  code: string;
  ranges: Range[];
}

const openMarker = '«';
const closeMarker = '»';

/**
 * Removes every `«` and `»` from a test case's code, and gives the range each
 * pair encloses, in the order the pairs open. Columns are 1-based and the end
 * is exclusive, as in Stylelint's warnings, so `«red»` ends where `»` was.
 *
 * Throws on a marker without its pair, or a pair inside another, so a typo
 * fails the test instead of checking the wrong range.
 */
export function parseRangeMarkers(markedCode: string): MarkedCode {
  const ranges: Range[] = [];
  let code = '';
  let line = 1;
  let column = 1;
  let openPosition: Pick<Range, 'column' | 'line'> | undefined;

  for (const character of markedCode) {
    if (character === openMarker) {
      if (openPosition) {
        throw new Error(`A range opens inside another in "${markedCode}"`);
      }

      openPosition = { column, line };
      continue;
    }

    if (character === closeMarker) {
      if (!openPosition) {
        throw new Error(`A range closes before it opens in "${markedCode}"`);
      }

      ranges.push({ ...openPosition, endColumn: column, endLine: line });
      openPosition = undefined;
      continue;
    }

    code += character;

    if (character === '\n') {
      line += 1;
      column = 1;
      continue;
    }

    // Stylelint counts UTF-16 units, so an emoji such as `📞` takes two
    column += character.length;
  }

  if (openPosition) {
    throw new Error(`A range never closes in "${markedCode}"`);
  }

  return { code, ranges };
}
