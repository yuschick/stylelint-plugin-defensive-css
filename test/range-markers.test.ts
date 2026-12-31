import { describe, expect, it } from 'vitest';

import { parseRangeMarkers } from './range-markers';

describe('parseRangeMarkers', () => {
  it('leaves code without markers unchanged', () => {
    expect(parseRangeMarkers('a { color: red; }')).toEqual({
      code: 'a { color: red; }',
      ranges: [],
    });
  });

  it('gives an exclusive end column, as Stylelint does', () => {
    expect(parseRangeMarkers('a { color: «red»; }')).toEqual({
      code: 'a { color: red; }',
      ranges: [{ column: 12, endColumn: 15, endLine: 1, line: 1 }],
    });
  });

  it('gives each pair in the order it opens', () => {
    expect(parseRangeMarkers('a { margin: «1px» «2px»; }').ranges).toEqual([
      { column: 13, endColumn: 16, endLine: 1, line: 1 },
      { column: 17, endColumn: 20, endLine: 1, line: 1 },
    ]);
  });

  it('counts an emoji as two columns, as Stylelint does', () => {
    expect(parseRangeMarkers('a { content: "«📞»"; }').ranges).toEqual([
      { column: 15, endColumn: 17, endLine: 1, line: 1 },
    ]);
  });

  it('counts lines, and a range that spans them', () => {
    expect(parseRangeMarkers('a {\n  «color:\n    red»;\n}')).toEqual({
      code: 'a {\n  color:\n    red;\n}',
      ranges: [{ column: 3, endColumn: 8, endLine: 3, line: 2 }],
    });
  });

  it.each([
    ['a { «color: red; }', 'never closes'],
    ['a { color»: red; }', 'closes before it opens'],
    ['a { ««color»»: red; }', 'opens inside another'],
  ])('throws when `%s` %s', (markedCode, problem) => {
    expect(() => parseRangeMarkers(markedCode)).toThrow(problem);
  });
});
