import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getListedNames } from './listed-names';
import { getValueSource } from './source';

describe('getListedNames', () => {
  it.each([
    ['opacity', ['opacity']],
    ['Transform,--Size', ['Transform', '--Size']],
    ['a /* , b */ , c', ['a', 'c']],
    ['a, var(--b, c), d', ['a', 'd']],
    ['a, b c, d', ['a', 'd']],
    ['a, $b, @c, #{$d}, #{$e}-f, "g", 1px', ['a']],
    ['a,', ['a']],
    ['', []],
    ['a, var(--b', []],
  ])('reads the names of `%s`', (value, names) => {
    const decl = postcss.decl({ prop: 'will-change', value });
    const listedNames = getListedNames(decl);

    expect(listedNames.map(({ name }) => name)).toEqual(names);
    expect(
      listedNames.map(({ end, start }) =>
        getValueSource(decl).slice(start, end),
      ),
    ).toEqual(names);
  });
});
