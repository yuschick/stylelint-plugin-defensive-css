import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { findFontFamilies } from './font-families';
import { getValueSource } from './source';

// Each family's name and the text its range covers
function getFamilies({ prop, value }: { prop: string; value: string }) {
  const decl = postcss.decl({ prop, value });

  return findFontFamilies(decl)?.map(({ end, isKeyword, name, start }) => ({
    isKeyword,
    name,
    text: getValueSource(decl).slice(start, end),
  }));
}

describe('findFontFamilies', () => {
  it('gives each family of `font-family`, with its range', () => {
    expect(
      getFamilies({
        prop: 'font-family',
        value: '"Fira Sans", Times  New Roman, serif',
      }),
    ).toEqual([
      { isKeyword: false, name: 'Fira Sans', text: '"Fira Sans"' },
      { isKeyword: false, name: 'Times New Roman', text: 'Times  New Roman' },
      { isKeyword: true, name: 'serif', text: 'serif' },
    ]);
  });

  it.each([
    ['1.2em Foo, serif'],
    ['italic bold 1.2em Foo, serif'],
    ['700 12px Foo, serif'],
    ['12px/1.5 Foo, serif'],
    ['12px/normal Foo, serif'],
    ['50% Foo, serif'],
    ['LARGER Foo, serif'],
    ['clamp(1rem, 2vw, 2rem) Foo, serif'],
  ])('gives the families after the size in `font: %s`', (value) => {
    expect(
      getFamilies({ prop: 'FONT', value })?.map(({ name }) => name),
    ).toEqual(['Foo', 'serif']);
  });

  it('gives a shorthand without a size its final quoted name', () => {
    expect(getFamilies({ prop: 'font', value: 'bold "Custom Font"' })).toEqual([
      { isKeyword: false, name: 'Custom Font', text: '"Custom Font"' },
    ]);
  });

  it.each([
    ['font-family', 'var(--font)'],
    ['font-family', 'Foo, var(--fallback)'],
    ['font-family', 'Foo, ENV(--fallback)'],
    ['font-family', 'Foo, $fallback'],
    ['font-family', 'Foo, @fallback'],
    ['font-family', '"Foo" Bar'],
    ['font-family', 'Foo, 1px'],
    ['font-family', 'Foo, [a]'],
    ['font-family', 'Foo,'],
    ['font-family', ''],
    ['font-family', '"Foo'],
    ['font', 'bold Foo'],
    ['font', '[a] Foo'],
    ['font', 'var(--size) Foo'],
  ])('gives undefined for `%s: %s`', (prop, value) => {
    expect(getFamilies({ prop, value })).toBeUndefined();
  });
});
