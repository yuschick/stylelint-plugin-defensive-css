import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getValueSource } from './source';
import { findViewportFontSize } from './viewport-font-size';

interface GetTextOptions {
  prop: string;
  value: string;
}

function findText({ prop, value }: GetTextOptions): string | undefined {
  const decl = postcss.decl({ prop, value });
  const range = findViewportFontSize(decl);

  return range && getValueSource(decl).slice(range.start, range.end);
}

describe('findViewportFontSize', () => {
  it.each([
    ['5vw'],
    ['5DVMIN'],
    ['calc(5vw)'],
    ['calc(2vw + 1vh)'],
    ['calc(3vw - 1vw)'],
    ['calc((1vw + 1vh) * 2 / 3)'],
    ['calc((4 / 3) * 2vw)'],
    ['calc(2vw * pow(1.25, 2))'],
    ['min(5vw, 3rem)'],
    ['MIN(3rem, var(--max), 5vw)'],
    ['max(2vw, 2vh)'],
    ['clamp(2vw, 5vw, 3rem)'],
    ['clamp(2vw, 3rem, 5vw)'],
    ['clamp(none, 5vw, 3rem)'],
    ['min(calc(max(2vw, 1vh) * 2), 3rem)'],
  ])('finds `%s`', (value) => {
    expect(findText({ prop: 'font-size', value })).toBe(value);
  });

  it.each([
    ['another unit', '1rem'],
    ['a container unit', '5cqw'],
    ['zero', '0vw'],
    ['a sum with another unit', 'calc(1rem + 5vw)'],
    ['a difference with another unit', 'calc(5vw - 1rem)'],
    ['a larger alternative', 'max(1rem, 5vw)'],
    ['a min in another unit', 'clamp(1rem, 5vw, 3rem)'],
    ['a size and a max in other units', 'clamp(2vw, 1rem, 3rem)'],
    ['a clamp() without a max', 'clamp(2vw, 5vw)'],
    ['a clamp() with too many arguments', 'clamp(2vw, 5vw, 6vw, 7vw)'],
    ['an unknown min', 'clamp(var(--min), 5vw, 3rem)'],
    ['an unknown scale', 'calc(5vw * var(--scale))'],
    ['a length divided by it', 'calc(1rem / 5vw)'],
    ['a ratio of lengths', 'calc(5vw / 1vw * 1rem)'],
    ['a scale with a unit', 'calc(5vw * 50%)'],
    ['an unknown function', 'fluid(5vw)'],
    ['an empty function', 'min()'],
    ['another kind of block', '[5vw]'],
    ['SCSS arithmetic', '5vw * 2'],
    ['a custom property without a fallback', 'var(--size)'],
    ['a fallback with several parts', 'var(--size, 5vw 6vw)'],
    ['a fallback with a comma', 'var(--size, 5vw, 6vw)'],
    ['a value that cannot be parsed', 'calc(5vw'],
  ])('gives nothing for %s', (_description, value) => {
    expect(findText({ prop: 'font-size', value })).toBeUndefined();
  });

  it.each([
    ['5vw serif', '5vw'],
    ['italic 700 5vw/1.5 serif', '5vw'],
    ['var(--weight, 700) var(--size, min(5vw, 3rem)) serif', 'min(5vw, 3rem)'],
    ['var(--a, var(--b, 5vw)) serif', '5vw'],
    ['1rem/5vw serif', undefined],
    ['5vw * 2 serif', undefined],
  ])('reads the size of `font: %s`', (value, expected) => {
    expect(findText({ prop: 'font', value })).toBe(expected);
  });
});
