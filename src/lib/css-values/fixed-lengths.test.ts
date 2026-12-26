import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getFixedLengths } from './fixed-lengths';
import { getValueSource } from './source';

function getTexts(value: string): string[] {
  const decl = postcss.decl({ prop: 'width', value });

  return getFixedLengths(decl).map(({ end, start }) =>
    getValueSource(decl).slice(start, end),
  );
}

describe('getFixedLengths', () => {
  it.each([
    ['10px', ['10px']],
    ['1rem -10PX 0px .5px', ['-10PX', '.5px']],
    ['CALC(10px + 5px)', ['CALC(10px + 5px)']],
    ['calc((10px + 5px) * 2)', ['calc((10px + 5px) * 2)']],
    ['min(10px, max(20px, 30px))', ['min(10px, max(20px, 30px))']],
    ['10px calc(1rem + 1px)', ['10px']],
    ['repeat(2, 10px minmax(1px, 2px) 1fr)', ['10px', 'minmax(1px, 2px)']],
  ])('gives each fixed length of `%s`', (value, texts) => {
    expect(getTexts(value)).toEqual(texts);
  });

  it.each([
    ['another unit', 'calc(1rem + 10px)'],
    ['a percentage', 'min(10px, 50%)'],
    ['another unit in a nested function', 'min(10px, max(20px, 1vw))'],
    ['a flexible keyword', 'minmax(10px, AUTO)'],
    ['a custom property', 'calc(10px + var(--gap, 1px))'],
    ['an unknown function', 'min(10px, fluid(20px))'],
    ['an SCSS variable', 'calc(10px + $gap)'],
    ['a Less variable', 'calc(10px + @gap)'],
    ['interpolation', 'calc(10px + #{$gap})'],
    ['a Less escape', 'calc(10px + ~"1rem")'],
    ['no length', 'calc(0px * 2)'],
  ])('leaves out a sizing function with %s', (_description, value) => {
    expect(getTexts(value)).toEqual([]);
  });

  it.each([
    ['var(--size, 10px)'],
    ['rem-calc(10px)'],
    ['url(10px)'],
    ['"10px"'],
    ['size-10px'],
    ['var('],
  ])('leaves out `%s`', (value) => {
    expect(getTexts(value)).toEqual([]);
  });

  it('reads the params of an at-rule', () => {
    const atRule = postcss.atRule({
      name: 'container',
      params: 'card (1rem < width < 10px) and style(--size: 10px)',
    });

    expect(getFixedLengths(atRule)).toEqual([{ end: 25, start: 21 }]);
  });
});
