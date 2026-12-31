import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getFunctions } from './functions';
import { getValueSource } from './source';

function getDecl(value: string) {
  return postcss.decl({ prop: 'width', value });
}

// Each function as written
function getFunctionTexts(value: string): string[] {
  const decl = getDecl(value);

  return getFunctions(decl).map(({ end, start }) =>
    getValueSource(decl).slice(start, end),
  );
}

describe('getFunctions', () => {
  it('gives the name, the arguments and the position', () => {
    expect(getFunctions(getDecl('1px VAR(--A, 2px)'))).toEqual([
      { args: ['--A', '2px'], end: 17, name: 'var', start: 4 },
    ]);
  });

  it.each([
    ['var(--a) var(--b)', ['var(--a)', 'var(--b)']],
    ['var(--a, var(--b))', ['var(--a, var(--b))', 'var(--b)']],
    ['calc((1px + var(--a)) * 2)', ['calc((1px + var(--a)) * 2)', 'var(--a)']],
    ['{ a: var(--a) }', ['var(--a)']],
    ['somevar(--a)', ['somevar(--a)']],
    ['"🎉" var(--a)', ['var(--a)']],
  ])('finds each one in `%s`', (value, expected) => {
    expect(getFunctionTexts(value)).toEqual(expected);
  });

  it.each([
    'var',
    '"var(--a)"',
    'url(var.png)',
    '/* var(--a) */ auto',
    '(1px + 2px)',
    '',
    // Not closed, so it can't be parsed
    'var(--a',
  ])('finds nothing in `%s`', (value) => {
    expect(getFunctionTexts(value)).toEqual([]);
  });

  it.each([
    ['var( --a )', ['--a']],
    ['var(--a,)', ['--a', '']],
    ['var(--a, b, c)', ['--a', 'b', 'c']],
    ['var(--a, rgb(1, 2, 3))', ['--a', 'rgb(1, 2, 3)']],
    ['var(--a, ",")', ['--a', '","']],
    ['var(/* a, b */ --a/* c */, 1px)', ['--a', '1px']],
    ['translate(1px/**/2px)', ['1px 2px']],
    ['counter()', ['']],
  ])('splits the arguments of `%s`', (value, expected) => {
    expect(getFunctions(getDecl(value))[0]?.args).toEqual(expected);
  });
});
