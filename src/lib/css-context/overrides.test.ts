import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getOverrides } from './overrides';

interface GetOverrideValuesOptions {
  /** The place of the declaration in `values` */
  index: number;
  values: readonly string[];
}

function getOverrideValues({
  index,
  values,
}: GetOverrideValuesOptions): string[] {
  const decls = values.map((value) =>
    postcss.decl({
      important: value.endsWith('!'),
      prop: 'color',
      value,
    }),
  );
  const decl = decls[index];

  return decl ? getOverrides({ decl, decls }).map(({ value }) => value) : [];
}

describe('getOverrides', () => {
  it.each([
    ['a later declaration', ['a', 'b', 'c'], 1, ['c']],
    ['nothing after the last one', ['a', 'b'], 1, []],
    ['an important one before it', ['a!', 'b', 'c'], 1, ['a!', 'c']],
    ['only a later important one', ['a!', 'b!', 'c', 'd!'], 1, ['d!']],
  ])('gives %s', (_description, values, index, expected) => {
    expect(getOverrideValues({ index, values })).toEqual(expected);
  });

  it('counts from the last place of a declaration listed twice', () => {
    const [decl, other] = [
      postcss.decl({ prop: 'color', value: 'a' }),
      postcss.decl({ prop: 'color', value: 'b' }),
    ];

    expect(getOverrides({ decl, decls: [decl, other, decl] })).toEqual([]);
  });
});
