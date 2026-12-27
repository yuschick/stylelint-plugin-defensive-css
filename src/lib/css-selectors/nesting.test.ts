import type { Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';
import { describe, expect, it } from 'vitest';

import { isOnlyParent, isSubsetOfParent } from './nesting';

// Throws unless the list has exactly one selector, so a test can't check the wrong one
function toSelector(css: string): Selector {
  const [selector, ...rest] = parser().astSync(css).nodes;

  if (!selector || rest.length > 0) {
    throw new Error(`Expected one selector in "${css}"`);
  }

  return selector;
}

describe('isOnlyParent', () => {
  it.each(['&', ' & ', '/* note */ &', '& /* note */'])(
    'accepts `%s`',
    (css) => {
      expect(isOnlyParent(toSelector(css))).toBe(true);
    },
  );

  it.each(['&.b', '&:hover', '& .b', '.b', '& &', '&-suffix', ':is(&)'])(
    'rejects `%s`',
    (css) => {
      expect(isOnlyParent(toSelector(css))).toBe(false);
    },
  );
});

describe('isSubsetOfParent', () => {
  it.each([
    '&',
    '&.b',
    '&:hover',
    '&[data-open]',
    '&#id',
    '.theme &',
    '.theme > &.b',
    'div&',
    '& + &',
    '/* note */ &.b',
    '&::before + &',
    '&:not(:first-child)',
  ])('accepts `%s`', (css) => {
    expect(isSubsetOfParent(toSelector(css))).toBe(true);
  });

  it.each([
    '.b',
    '& .b',
    '& > .b',
    '&.a .b',
    ':not(&)',
    ':is(&)',
    '&-suffix',
    '&__element',
    '&::before',
    '&:before',
    '&:AFTER',
    '&:hover::before',
    '&::part(label):hover',
    '.theme &::-webkit-scrollbar',
  ])('rejects `%s`', (css) => {
    expect(isSubsetOfParent(toSelector(css))).toBe(false);
  });
});
