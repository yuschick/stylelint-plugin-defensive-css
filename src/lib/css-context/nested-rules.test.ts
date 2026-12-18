import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getNestedRules } from './nested-rules';

function getNestedSelectors(css: string): string[] {
  const { first } = postcss.parse(css);

  if (first?.type !== 'rule') {
    throw new TypeError('Expected the CSS to start with a rule');
  }

  return getNestedRules(first).map(({ selector }) => selector);
}

describe('getNestedRules', () => {
  it('gives the rules directly inside, in source order', () => {
    expect(
      getNestedSelectors('.a { color: red; .b { .c {} } &:hover {} } .d {}'),
    ).toEqual(['.b', '&:hover']);
  });

  it.each([
    '@media print',
    '@supports (gap: 1px)',
    '@container (width > 1px)',
    '@layer base',
    '@starting-style',
    '@scope',
  ])('looks through `%s`', (prelude) => {
    expect(getNestedSelectors(`.a { ${prelude} { .b {} } }`)).toEqual(['.b']);
    expect(
      getNestedSelectors(`.a { @media print { ${prelude} { .b {} } } }`),
    ).toEqual(['.b']);
  });

  it.each([
    '@include mobile',
    '@at-root',
    '@nest .x &',
    '@scope (.card)',
    '@keyframes spin',
  ])('leaves out the rules in `%s`', (prelude) => {
    expect(getNestedSelectors(`.a { ${prelude} { .b {} } }`)).toEqual([]);
  });

  it('gives nothing for an at-rule without a block', () => {
    expect(getNestedSelectors('.a { @layer base; }')).toEqual([]);
  });
});
