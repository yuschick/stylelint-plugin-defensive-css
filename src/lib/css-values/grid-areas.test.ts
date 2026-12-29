import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getAreaLines, isGridAreas } from './grid-areas';

describe('getAreaLines', () => {
  it.each([
    ['"a"', [0], [0]],
    ['"a b"', [0, 1], [0]],
    ['"a a"', [0], [0]],
    ['"head head" "main side"', [0, 1], [0, 1]],
    ['"a b" "a b"', [0, 1], [0]],
    ['". a ..."', [1, 2], [0]],
    ['"a.b"', [0, 1, 2], [0]],
    ['"a" "b c"', [], []],
    ['""', [], []],
    ['none', [], []],
  ])('gives the lines at the edges of `%s`', (value, columns, rows) => {
    const decl = postcss.decl({ prop: 'Grid-Template-Areas', value });

    expect(getAreaLines([decl])).toEqual({
      columns: new Set(columns),
      rows: new Set(rows),
    });
  });

  it.each([
    ['var(--areas)'],
    ['inherit'],
    ['"a" var(--areas)'],
    ['"#{$a} b"'],
    ['"@{a} b"'],
  ])('can not read `%s`', (value) => {
    const decl = postcss.decl({ prop: 'grid-template-areas', value });

    expect(getAreaLines([decl])).toBe('unknown');
  });

  it('reads the areas of a shorthand', () => {
    const decl = postcss.decl({
      prop: 'grid',
      value: '[top] "a b" 1fr / 1fr 2fr',
    });

    expect(getAreaLines([decl])).toEqual({
      columns: new Set([0, 1]),
      rows: new Set([0]),
    });
  });
});

describe('isGridAreas', () => {
  it.each([
    ['grid-template-areas', 'none', true],
    ['GRID', '"a" / 1fr', true],
    ['grid-template', '"a"', true],
    ['grid-template', '1fr / 1fr', false],
    ['grid-area', 'a', false],
  ])('judges `%s: %s`', (prop, value, isSet) => {
    expect(isGridAreas(postcss.decl({ prop, value }))).toBe(isSet);
  });
});
