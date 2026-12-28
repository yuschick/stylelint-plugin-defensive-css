import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getAnchorSides } from './anchor-sides';

function getSides(value: string): string[][] {
  return getAnchorSides(postcss.decl({ prop: 'inset', value }));
}

describe('getAnchorSides', () => {
  it.each<[string, string[][]]>([
    ['anchor(bottom)', [['bottom']]],
    ['ANCHOR(Bottom)', [['bottom']]],
    ['anchor(--tip bottom)', [['bottom']]],
    ['anchor(bottom --tip)', [['bottom']]],
    ['anchor(var(--name) bottom)', [['bottom']]],
    ['anchor(/* below */ bottom)', [['bottom']]],
    ['anchor(100%)', [['100%']]],
    ['anchor(100.0%)', [['100%']]],
    ['anchor(bottom, anchor(top))', [['bottom']]],
    ['calc(anchor(bottom) + 8px)', [['bottom']]],
    ['calc((anchor(bottom) + var(--gap)) * 1)', [['bottom']]],
    ['max(anchor(--one bottom), anchor(--two top))', [['bottom', 'top']]],
    ['anchor(bottom) auto 0 anchor(left)', [['bottom'], [], [], ['left']]],
  ])('reads `%s`', (value, sides) => {
    expect(getSides(value)).toEqual(sides);
  });

  it.each([
    'auto',
    '100%',
    'anchor()',
    'anchor(--tip)',
    'anchor(var(--side))',
    'anchor(calc(50% + 50%))',
    'anchor($top)',
    'anchor(@top)',
    'anchor-size(width)',
    '--place(anchor(bottom))',
    'if(style(--x: 1): anchor(bottom))',
    '"anchor(bottom)"',
  ])('finds no side in `%s`', (value) => {
    expect(getSides(value)).toEqual([[]]);
  });

  it.each([
    'var(--inset)',
    'var(--top, anchor(bottom))',
    'var(--top) anchor(left)',
    '$top anchor(left)',
    '@top anchor(left)',
    '#{$top} anchor(left)',
    'anchor(bottom',
  ])('gives nothing for `%s`, whose parts are unknown', (value) => {
    expect(getSides(value)).toEqual([]);
  });
});
