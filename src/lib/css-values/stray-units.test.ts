import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getStrayUnits } from './stray-units';

function getUnits(value: string): string[][] {
  const decl = postcss.decl({ prop: 'width', value });

  return getStrayUnits(decl).map(({ end, expression, start, unit }) => [
    value.slice(start, end),
    expression,
    unit,
  ]);
}

describe('getStrayUnits', () => {
  it.each([
    ['var(--n)px', [['var(--n)px', 'var(--n)', 'px']]],
    ['VAR(--n)DVMIN', [['VAR(--n)DVMIN', 'VAR(--n)', 'DVMIN']]],
    ['var(--n) px', [['var(--n) px', 'var(--n)', 'px']]],
    ['pow(var(--n), 2)px', [['pow(var(--n), 2)px', 'pow(var(--n), 2)', 'px']]],
    ['sin(var(--n))deg', [['sin(var(--n))deg', 'sin(var(--n))', 'deg']]],
    ['var(--n)/**/px', [['var(--n)/**/px', 'var(--n)', 'px']]],
    ['1px env(--n)%', [['env(--n)%', 'env(--n)', '%']]],
    [
      'calc((var(--n) + 1) * 2)rem',
      [['calc((var(--n) + 1) * 2)rem', 'calc((var(--n) + 1) * 2)', 'rem']],
    ],
    [
      'calc(var(--n)px + var(--m)em)',
      [
        ['var(--n)px', 'var(--n)', 'px'],
        ['var(--m)em', 'var(--m)', 'em'],
      ],
    ],
  ])('reads each unit after a function in `%s`', (value, expected) => {
    expect(getUnits(value)).toEqual(expected);
  });

  it.each([
    'var(--n)in',
    'var(--n) x',
    'var(--n) cap',
    'var(--n)ex',
    'var(--n)solid',
    'var(--n)px-wide',
    'var(--n)/2',
    'calc(1 + 2)px',
    'attr(data-n)px',
    'double(var(--n))px',
    '(var(--n))px',
    '"var(--n)px"',
    'var(--n)px(',
  ])('finds nothing in `%s`', (value) => {
    expect(getUnits(value)).toEqual([]);
  });
});
