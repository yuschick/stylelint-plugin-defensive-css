import type * as CssParserAlgorithms from '@csstools/css-parser-algorithms';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Condition } from './condition';
import { parseSupportsCondition } from './supports';

const DYNAMIC_VIEWPORT_UNITS: Condition = {
  capability: 'dynamic-viewport-units',
  kind: 'capability',
};
// The key is a matcher, so this isn't a `Condition` itself
const INDEPENDENT: Record<'key' | 'kind', unknown> = {
  key: expect.any(String),
  kind: 'independent',
};
const UNKNOWN: Condition = { kind: 'unknown' };

afterEach(() => {
  vi.doUnmock('@csstools/css-parser-algorithms');
  vi.resetModules();
});

describe('parseSupportsCondition', () => {
  it('reads a declaration test with a listed unit as its capability', () => {
    expect(parseSupportsCondition('(height: 100dvh)')).toEqual(
      DYNAMIC_VIEWPORT_UNITS,
    );
    expect(parseSupportsCondition(' ( HEIGHT : 100SVH ) ')).toEqual(
      DYNAMIC_VIEWPORT_UNITS,
    );
  });

  it.each([
    '(content: "" / "")',
    '(content:"a"/"b")',
    '(CONTENT: url(a.svg) / "a")',
  ])('reads `%s` as a test of alternative text', (params) => {
    expect(parseSupportsCondition(params)).toEqual({
      capability: 'content-alternative-text',
      kind: 'capability',
    });
  });

  it.each(['(content: "/")', '(content: "a")', '(grid-area: 1 / 2)'])(
    'reads `%s` as independent of alternative text',
    (params) => {
      expect(parseSupportsCondition(params)).toEqual(INDEPENDENT);
    },
  );

  it('keys an independent test by its tokens', () => {
    expect(parseSupportsCondition('( display:grid )')).toEqual({
      key: '@supports ( display : grid )',
      kind: 'independent',
    });
    expect(parseSupportsCondition('selector(.a)')).toEqual({
      key: '@supports selector( . a )',
      kind: 'independent',
    });
  });

  it('reads any other declaration test as independent', () => {
    expect(parseSupportsCondition('(display: grid)')).toEqual(INDEPENDENT);
    expect(parseSupportsCondition('(height:)')).toEqual(INDEPENDENT);
  });

  it.each([
    'selector(:has(a))',
    'font-tech(color-COLRv1)',
    'FONT-FORMAT(woff2)',
  ])('reads the feature function `%s` as independent', (params) => {
    expect(parseSupportsCondition(params)).toEqual(INDEPENDENT);
  });

  it('reads `not`, `and` and `or` in any letter case', () => {
    expect(
      parseSupportsCondition(
        'NOT ((height: 100dvh) AND (display: grid) And (gap: 0))',
      ),
    ).toEqual({
      kind: 'not',
      operand: {
        kind: 'and',
        operands: [DYNAMIC_VIEWPORT_UNITS, INDEPENDENT, INDEPENDENT],
      },
    });
    expect(parseSupportsCondition('(gap: 0) or (height: 1dvh)')).toEqual({
      kind: 'or',
      operands: [INDEPENDENT, DYNAMIC_VIEWPORT_UNITS],
    });
  });

  it('skips comments', () => {
    expect(
      parseSupportsCondition('/* a */ (height: 100dvh) /* b */ and (gap: 0)'),
    ).toEqual({
      kind: 'and',
      operands: [DYNAMIC_VIEWPORT_UNITS, INDEPENDENT],
    });
  });

  it.each([
    ['an empty prelude', ''],
    ['empty parentheses', '()'],
    ['`and` mixed with `or`', '(a: 1) and (b: 2) or (c: 3)'],
    ['a missing operand', '(a: 1) and'],
    ['an unknown keyword', '(a: 1) xor (b: 2)'],
    ['`not` without an operand', 'not'],
    ['`not` with two operands', 'not (a: 1) (b: 2)'],
    ['a bare identifier', 'grid'],
    ['a square block', '[a: 1]'],
    ['an unknown function', 'custom(a)'],
    ['SCSS interpolation', '#{$query}'],
    ['a preprocessor variable', '$query'],
    ['an unclosed block', '(display: grid'],
  ])('is unknown for %s', (_description, params) => {
    expect(parseSupportsCondition(params)).toEqual(UNKNOWN);
  });

  it('is unknown when the parser throws', async () => {
    // The setup file already loaded the module, so it's loaded again after mocking
    vi.resetModules();
    vi.doMock('@csstools/css-parser-algorithms', async (importOriginal) => ({
      ...(await importOriginal<typeof CssParserAlgorithms>()),
      parseListOfComponentValues: () => {
        throw new Error('Parser failure');
      },
    }));

    const { parseSupportsCondition: parseWithFailingParser } =
      await import('./supports');

    expect(parseWithFailingParser('(height: 100dvh)')).toEqual(UNKNOWN);
  });
});
