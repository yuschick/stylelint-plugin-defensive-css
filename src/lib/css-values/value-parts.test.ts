import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getValueSource } from './source';
import { getListedParts, getValueParts } from './value-parts';

function toDecl(value: string) {
  return postcss.decl({ prop: 'outline', value });
}

// Each part without its range, which has its own test
function getContents(value: string) {
  return getValueParts(toDecl(value)).map(
    ({ end: _end, start: _start, ...content }) => content,
  );
}

const unknown = { kind: 'unknown' };

describe('getValueParts', () => {
  it('gives keywords, numbers and hashes in source order', () => {
    expect(getContents('2PX Solid /* thin */ #00F 0')).toEqual([
      { kind: 'number', unit: 'px', value: 2 },
      { keyword: 'solid', kind: 'keyword' },
      { kind: 'hash' },
      { kind: 'number', unit: '', value: 0 },
    ]);
  });

  it('gives the range of each part, functions included', () => {
    const decl = toDecl('2px /* thin */ rgb(0 0 0) solid');

    expect(
      getValueParts(decl).map(({ end, start }) =>
        getValueSource(decl).slice(start, end),
      ),
    ).toEqual(['2px', 'rgb(0 0 0)', 'solid']);
  });

  it('gives a function by its name, without its contents', () => {
    expect(getContents('0 VAR(--style, none)')).toEqual([
      { kind: 'number', unit: '', value: 0 },
      { kind: 'function', name: 'var' },
    ]);
  });

  it.each([['"none"'], ['url(none)'], ['@none'], ['10%'], ['[none]']])(
    'gives `%s` as unknown',
    (value) => {
      expect(getContents(value)).toEqual([unknown]);
    },
  );

  it('gives an SCSS variable as unknown, but not the part before it', () => {
    expect(getContents('0 $none')).toEqual([
      { kind: 'number', unit: '', value: 0 },
      unknown,
      unknown,
    ]);
  });

  it.each([['0 + 1px'], ['0 * @width']])(
    'gives the operands of `%s` as unknown',
    (value) => {
      expect(getContents(value)).toEqual([unknown, unknown, unknown]);
    },
  );

  it('gives nothing for a value that can’t be parsed', () => {
    expect(getContents('var(')).toEqual([]);
  });
});

describe('getListedParts', () => {
  it.each([
    ['opacity 1s', [2]],
    ['opacity 1s, color 2s ease', [2, 3]],
    ['opacity 1s cubic-bezier(0, 0, 1, 1), color', [3, 1]],
    ['opacity,', [1]],
    ['var(', []],
  ])('gives the parts of each item of `%s`', (value, partCounts) => {
    expect(getListedParts(toDecl(value)).map(({ length }) => length)).toEqual(
      partCounts,
    );
  });
});
