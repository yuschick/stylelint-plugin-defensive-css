import type * as CssParserAlgorithms from '@csstools/css-parser-algorithms';
import postcss from 'postcss';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getDimensions } from './dimensions';
import { getValueSource } from './source';

function getDecl(value: string) {
  return postcss.decl({ prop: 'width', value });
}

// Each dimension as written, with what encloses it
function describeDimensions(value: string): string[] {
  const decl = getDecl(value);

  return getDimensions(decl).map(({ containers, end, start }) =>
    [...containers, getValueSource(decl).slice(start, end)].join(' > '),
  );
}

afterEach(() => {
  vi.doUnmock('@csstools/css-parser-algorithms');
  vi.resetModules();
});

describe('getDimensions', () => {
  it('gives the value and the unit', () => {
    expect(getDimensions(getDecl('1.50PX'))).toEqual([
      {
        containers: [],
        end: 6,
        isOperand: false,
        start: 0,
        unit: 'px',
        value: 1.5,
      },
    ]);
  });

  it.each([
    ['1fr 2fr', ['1fr', '2fr']],
    ['11fr .1fr +1fr -1fr', ['11fr', '.1fr', '+1fr', '-1fr']],
    ['repeat(2, 1fr) 2px', ['repeat > 1fr', '2px']],
    ['REPEAT(2,1fr)', ['repeat > 1fr']],
    ['repeat(2, var(--size, 1fr))', ['repeat > var > 1fr']],
    ['var(--a, var(--b, 1px))', ['var > var > 1px']],
    ['[start] 1fr [end]', ['1fr']],
    ['calc((1px + 2px) * 2)', ['calc > ( > 1px', 'calc > ( > 2px']],
    ['#{$a + 1fr} 2fr', ['{ > 1fr', '2fr']],
    ['1px /* 2px */ 3px', ['1px', '3px']],
    ['"🎉" 1px', ['1px']],
  ])('finds each one in `%s`', (value, expected) => {
    expect(describeDimensions(value)).toEqual(expected);
  });

  it.each([
    'var(--col-1fr)',
    '"1fr"',
    'url(1fr.png)',
    'url("1fr.png")',
    '/* 1fr */ auto',
    'a1fr',
    '1 50%',
    '',
    // Not closed, so it can't be parsed
    'repeat(2, 1fr',
    '"1fr',
  ])('finds nothing in `%s`', (value) => {
    expect(describeDimensions(value)).toEqual([]);
  });

  it.each([
    ['1fr 2fr', [false, false]],
    ['1fr * 2', [true]],
    ['$count * 1fr', [true]],
    ['1fr/* a *// 2', [true]],
    ['calc(1px + 1em) 1fr', [true, true, false]],
    ['1px, 2px', [false, false]],
  ])('tells which are operands in `%s`', (value, expected) => {
    expect(
      getDimensions(getDecl(value)).map(({ isOperand }) => isOperand),
    ).toEqual(expected);
  });

  it('finds nothing when the parser throws', async () => {
    // The setup file already loaded the module, so it's loaded again after mocking
    vi.resetModules();
    vi.doMock('@csstools/css-parser-algorithms', async (importOriginal) => ({
      ...(await importOriginal<typeof CssParserAlgorithms>()),
      parseListOfComponentValues: () => {
        throw new Error('Parser failure');
      },
    }));

    const { getDimensions: getWithFailingParser } =
      await import('./dimensions');

    expect(getWithFailingParser(getDecl('1px'))).toEqual([]);
  });
});
