import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { isContentSize } from './content-size';

function isFromContent(value: string): boolean {
  return isContentSize(postcss.decl({ prop: 'width', value }));
}

describe('isContentSize', () => {
  it.each([
    'auto',
    'AUTO',
    '/* default */ auto',
    'fit-content',
    '-moz-fit-content',
    'max-content',
    'min-content',
    'initial',
    'revert',
    'unset',
  ])('finds `%s`', (value) => {
    expect(isFromContent(value)).toBe(true);
  });

  it.each([
    '0',
    '100%',
    '20rem',
    'stretch',
    '-webkit-fill-available',
    'inherit',
    'var(--size)',
    'var(--size, auto)',
    'min(100%, 20rem)',
    '$auto',
    '',
  ])('skips `%s`', (value) => {
    expect(isFromContent(value)).toBe(false);
  });
});
