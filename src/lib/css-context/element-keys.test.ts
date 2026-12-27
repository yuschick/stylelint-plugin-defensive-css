import type { Declaration } from 'postcss';
import postcss from 'postcss';
import scss from 'postcss-scss';
import { describe, expect, it } from 'vitest';

import { getElementKeys } from './element-keys';

function getAllKeys(css: string) {
  const decls: Declaration[] = [];

  scss.parse(css).walkDecls((decl) => {
    decls.push(decl);
  });

  return decls.map(getElementKeys);
}

describe('getElementKeys', () => {
  it.each([
    ['.a { color: red }', ['.a']],
    ['.a, .b   > .c { color: red }', ['.a', '.b > .c']],
    ['.a { .b { color: red } }', ['.a .b']],
    ['.a { & { color: red } }', ['.a']],
    ['@media print { .a { @layer x { color: red } } }', ['.a']],
    ['.a:before, .a::AFTER { color: red }', ['.a::before', '.a::after']],
    ['p { &:first-line { color: red } }', ['p::first-line']],
    ['p:First-Letter { color: red }', ['p::first-letter']],
    [
      String.raw`.hover\:before:hover { color: red }`,
      [String.raw`.hover\:before:hover`],
    ],
    ['[title=":before"] { color: red }', ['[title=":before"]']],
  ])('gives the flat selectors of `%s`', (css, keys) => {
    expect(getAllKeys(css)).toEqual([keys]);
  });

  it.each([
    ['a keyframe', '@keyframes x { from { top: 0; left: 0 } }'],
    ['a selector only SCSS can resolve', '.a { &__b { top: 0; left: 0 } }'],
    ['an SCSS mixin', '@mixin x { top: 0; left: 0 }'],
  ])('gives the same block for declarations in %s', (_description, css) => {
    const [first, second] = getAllKeys(css);

    expect(first).toHaveLength(1);
    expect(typeof first?.[0]).toBe('object');
    expect(second?.[0]).toBe(first?.[0]);
  });

  it('gives different blocks for the same keyframe in two animations', () => {
    const [first, second] = getAllKeys(
      '@keyframes x { from { top: 0 } } @keyframes y { from { top: 0 } }',
    );

    expect(first?.[0]).not.toBe(second?.[0]);
  });

  it('gives nothing for a declaration outside any tree', () => {
    expect(getElementKeys(postcss.decl({ prop: 'top', value: '0' }))).toEqual(
      [],
    );
  });
});
