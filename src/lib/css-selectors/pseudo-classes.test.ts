import parser from 'postcss-selector-parser';
import { describe, expect, it } from 'vitest';

import {
  getUsedPseudoClasses,
  isMatchesAny,
  shouldMatchParent,
} from './pseudo-classes';

function getUsedIndexes(css: string): number[] {
  return parser()
    .astSync(css)
    .nodes.flatMap((selector) =>
      getUsedPseudoClasses({ name: ':focus', selector }),
    )
    .map(({ sourceIndex }) => sourceIndex);
}

describe('getUsedPseudoClasses', () => {
  it.each([
    '.a:focus',
    '.a:FOCUS',
    ':is(:focus)',
    ':where(.a:focus, .b)',
    ':has(:focus)',
    ':not(:not(:focus))',
    ':NOT(:is(:not(:focus)))',
    ':not(.a:not(:focus))',
    ':nth-child(2n + 1 of :focus)',
    ':global(.a:focus)',
    '::slotted(:focus)',
    // Interpolation beside the pseudo-class can't change what it means
    '#{$root}:focus',
    '@{root}:focus',
    '&__element:focus',
  ])('finds `:focus` in `%s`', (css) => {
    expect(getUsedIndexes(css)).toEqual([css.toLowerCase().indexOf(':focus')]);
  });

  it.each([
    '.a:hover',
    '.a:focus-visible',
    '.a:focus-within',
    '.focus',
    '[title=":focus"]',
    ':not(:focus)',
    ':NOT(:focus)',
    ':not(:is(.a, :focus))',
    ':is(:not(:focus))',
    ':not(:not(:not(:focus)))',
  ])('finds nothing in `%s`', (css) => {
    expect(getUsedIndexes(css)).toEqual([]);
  });

  it.each([
    '.a:focus#{$suffix}',
    '.a:focus-@{suffix}',
    ':#{$name}(:focus)',
    ':@{name}(:focus)',
    ':is-${name}(:focus)',
    '&:extend(.a:focus)',
  ])('leaves out what it cannot read in `%s`', (css) => {
    expect(getUsedIndexes(css)).toEqual([]);
  });

  it('finds every use', () => {
    expect(getUsedIndexes('.a:focus .b:not(:focus):focus')).toEqual([2, 23]);
  });
});

describe('shouldMatchParent', () => {
  it.each([
    ['.b', true],
    ['> .b', true],
    ['.b:not(.c)', true],
    ['& .b', true],
    ['.b &', true],
    ['&__b', true],
    [':is(&, .b)', true],
    [':not(:not(&))', true],
    ['&:not(&)', true],
    [':not(&)', false],
    ['.b:not(:is(&))', false],
    [':#{$name}(&)', false],
  ])('for `%s` is %s', (css, isExpected) => {
    expect(parser().astSync(css).nodes.map(shouldMatchParent)).toEqual([
      isExpected,
    ]);
  });
});

describe('isMatchesAny', () => {
  it.each([
    [':is', true],
    [':WHERE', true],
    [':not', false],
    [':has', false],
    [':-webkit-any', false],
    ['::is', false],
  ])('is right about `%s()`: %s', (value, isExpected) => {
    expect(isMatchesAny(parser.pseudo({ value }))).toBe(isExpected);
  });
});
