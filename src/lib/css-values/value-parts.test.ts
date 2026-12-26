import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import type { ValuePart } from './value-parts';
import { getValueParts } from './value-parts';

const unknown: ValuePart = { kind: 'unknown' };

function getParts(value: string): ValuePart[] {
  return getValueParts(postcss.decl({ prop: 'outline', value }));
}

describe('getValueParts', () => {
  it('gives keywords, lengths and hashes in source order', () => {
    expect(getParts('2PX Solid /* thin */ #00F 0')).toEqual([
      { kind: 'length', value: 2 },
      { keyword: 'solid', kind: 'keyword' },
      { kind: 'hash' },
      { kind: 'length', value: 0 },
    ]);
  });

  it('gives a function by its name, without its contents', () => {
    expect(getParts('0 VAR(--style, none)')).toEqual([
      { kind: 'length', value: 0 },
      { kind: 'function', name: 'var' },
    ]);
  });

  it.each([['"none"'], ['url(none)'], ['@none'], ['10%'], ['[none]']])(
    'gives `%s` as unknown',
    (value) => {
      expect(getParts(value)).toEqual([unknown]);
    },
  );

  it('gives an SCSS variable as unknown, but not the part before it', () => {
    expect(getParts('0 $none')).toEqual([
      { kind: 'length', value: 0 },
      unknown,
      unknown,
    ]);
  });

  it.each([['0 + 1px'], ['0 * @width']])(
    'gives the operands of `%s` as unknown',
    (value) => {
      expect(getParts(value)).toEqual([unknown, unknown, unknown]);
    },
  );

  it('gives nothing for a value that can’t be parsed', () => {
    expect(getParts('var(')).toEqual([]);
  });
});
