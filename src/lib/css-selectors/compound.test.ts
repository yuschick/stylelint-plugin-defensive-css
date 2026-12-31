import parser from 'postcss-selector-parser';
import { describe, expect, it } from 'vitest';

import { getCompound, getSubject } from './compound';

function getFocusCompound(selector: string): string[] {
  const compounds: string[][] = [];

  parser()
    .astSync(selector)
    .walkPseudos((pseudo) => {
      if (pseudo.value === ':focus') {
        compounds.push(getCompound(pseudo).map((node) => String(node).trim()));
      }
    });

  return compounds.flat();
}

describe('getCompound', () => {
  it.each([
    [':focus', [':focus']],
    ['a.b:focus:hover::before', ['a', '.b', ':focus', ':hover', '::before']],
    ['.a > .b:focus + .c', ['.b', ':focus']],
    ['.a .b:focus .c', ['.b', ':focus']],
    ['.a, .b:focus, .c', ['.b', ':focus']],
    ['.a:is(.b:focus, .c):hover', ['.b', ':focus']],
    ['&:focus', ['&', ':focus']],
  ])('finds the compound of `:focus` in `%s`', (selector, compound) => {
    expect(getFocusCompound(selector)).toEqual(compound);
  });
});

describe('getSubject', () => {
  it.each([
    ['.a > .b:hover', ['.b', ':hover']],
    ['.a /* note */ .b/* note */.c', ['.b', '.c']],
    ['.a:is(.b > .c)', ['.a', ':is(.b > .c)']],
    ['&', ['&']],
  ])('gives the compound `%s` styles', (selector, expected) => {
    const subjects = parser()
      .astSync(selector)
      .nodes.map((parsed) => getSubject(parsed).map(String));

    expect(subjects).toEqual([expected]);
  });
});
