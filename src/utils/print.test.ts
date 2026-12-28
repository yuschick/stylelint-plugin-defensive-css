import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getCondition } from '@package-lib/css-context';

import { isUsedOutsidePrint } from './print';

function isDeclUsedOutsidePrint(prelude: string): boolean {
  const results: boolean[] = [];

  postcss.parse(`${prelude} { a { color: red; } }`).walkDecls((decl) => {
    results.push(isUsedOutsidePrint(getCondition(decl)));
  });

  return results.every(Boolean);
}

describe('isUsedOutsidePrint', () => {
  it.each([
    '@media screen',
    '@media (min-width: 40em)',
    '@media screen, print',
  ])('is true for `%s`', (prelude) => {
    expect(isDeclUsedOutsidePrint(prelude)).toBe(true);
  });

  it.each([
    '@media print',
    '@media only print and (min-width: 40em)',
    '@media (--print)',
  ])('is false for `%s`', (prelude) => {
    expect(isDeclUsedOutsidePrint(prelude)).toBe(false);
  });
});
