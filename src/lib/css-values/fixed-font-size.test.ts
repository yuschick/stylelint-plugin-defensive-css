import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { findFixedFontSize } from './fixed-font-size';
import { getValueSource } from './source';

interface GetTextOptions {
  prop: string;
  value: string;
}

function findText({ prop, value }: GetTextOptions): string | undefined {
  const decl = postcss.decl({ prop, value });
  const range = findFixedFontSize(decl);

  return range && getValueSource(decl).slice(range.start, range.end);
}

describe('findFixedFontSize', () => {
  it.each([
    ['16px'],
    ['12PT'],
    ['16Q'],
    ['calc((10px + 6px) * 2)'],
    ['calc(16px * pow(1.25, 2))'],
    ['clamp(14px, 1vw, 18px)'],
    ['CALC(12px + 0.5DVMIN)'],
  ])('finds `%s`', (value) => {
    expect(findText({ prop: 'font-size', value })).toBe(value);
  });

  it.each([
    ['a percentage', '100%'],
    ['a relative unit', '1rem'],
    ['a keyword', 'medium'],
    ['zero', '0px'],
    ['only a viewport unit', 'calc(1vw + 0px)'],
    ['a percentage in a calculation', 'calc(100% + 2px)'],
    ['a relative unit in a calculation', 'clamp(14px, 1rem + 1vw, 18px)'],
    ['a custom property', 'calc(var(--size) + 2px)'],
    ['a fallback', 'var(--size, 16px)'],
    ['an unknown function', 'fluid(16px)'],
    ['another kind of unit', 'calc(1px * 10deg)'],
    ['SCSS arithmetic', '16px * 2'],
    ['a string', '"16px"'],
    ['a value that cannot be parsed', 'calc(16px'],
  ])('gives nothing for %s', (_description, value) => {
    expect(findText({ prop: 'font-size', value })).toBeUndefined();
  });

  it.each([
    ['16px serif', '16px'],
    ['italic 700 16px/1.5 serif', '16px'],
    ['calc(8px * 2) / 24px serif', 'calc(8px * 2)'],
    ['16px $family', '16px'],
    ['100%/24px serif', undefined],
    ['var(--size)/24px serif', undefined],
    ['oblique 10deg 1rem serif', undefined],
    ['1rem "16px"', undefined],
    ['16px * 2 serif', undefined],
    ['2 * 16px serif', undefined],
    ['inherit', undefined],
  ])('reads the size of `font: %s`', (value, expected) => {
    expect(findText({ prop: 'FONT', value })).toBe(expected);
  });
});
