import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { findKeywords } from './keywords';

function getDecl(value: string) {
  return postcss.decl({ prop: 'display', value });
}

describe('findKeywords', () => {
  it.each([
    ['flex', ['flex']],
    ['Block FLEX', ['block', 'flex']],
    ['row /* note */ wrap', ['row', 'wrap']],
    ['-webkit-flex', ['-webkit-flex']],
  ])('gives the keywords of `%s`', (value, expected) => {
    expect(findKeywords(getDecl(value))).toEqual(expected);
  });

  it.each([
    'var(--display)',
    'row var(--wrap)',
    'flex 1',
    '"flex"',
    'url(flex.png)',
    '1px',
    '',
    '/* flex */',
    'flex)',
  ])('gives undefined for `%s`', (value) => {
    expect(findKeywords(getDecl(value))).toBeUndefined();
  });
});
