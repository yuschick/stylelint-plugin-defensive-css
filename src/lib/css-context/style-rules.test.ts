import type { Rule } from 'postcss';
import postcss from 'postcss';
import less from 'postcss-less';
import scss from 'postcss-scss';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { isStyleRule, styleRules } from './style-rules';

function getSelectors(css: string): string[] {
  return styleRules(postcss.parse(css))
    .map((ruleNode) => ruleNode.selector)
    .toArray();
}

describe('styleRules', () => {
  it('yields every rule, nested ones included, in source order', () => {
    expect(
      getSelectors('.a { .b { color: red } } @media print { .c {} } .d {}'),
    ).toEqual(['.a', '.b', '.c', '.d']);
  });

  it.each([
    '@keyframes spin',
    '@KEYFRAMES spin',
    '@-webkit-keyframes spin',
    '@-moz-keyframes spin',
    '@-o-keyframes spin',
  ])('leaves out the keyframes in `%s`', (prelude) => {
    expect(
      getSelectors(`.a {} ${prelude} { from {} 50% {} to {} } .b {}`),
    ).toEqual(['.a', '.b']);
  });

  it('leaves out a rule nested deeper inside `@keyframes`', () => {
    expect(
      getSelectors('@keyframes spin { @media print { from { .x {} } } }'),
    ).toEqual([]);
  });

  it.each([
    ['scss', '%placeholder', scss.parse],
    ['less', '.mixin()', less.parse],
    ['less', '.mixin(@size: 1rem)', less.parse],
    ['less', '.m() when (@mode = dark)', less.parse],
    ['less', '.@{name}', less.parse],
  ])(
    'leaves out the %s rule `%s`, but keeps a rule nested in it',
    (_syntax, selector, parse) => {
      const selectors = styleRules(parse(`${selector} { .b {} } .c {}`))
        .map((ruleNode) => ruleNode.selector)
        .toArray();

      expect(selectors).toEqual(['.b', '.c']);
    },
  );

  it('keeps rules inside an at-rule it does not know', () => {
    expect(getSelectors('@include mobile { .a {} }')).toEqual(['.a']);
  });

  it('visits every rule even when a caller removes them as it goes', () => {
    const root = postcss.parse('.a {} .b {} .c {}');
    const selectors: string[] = [];

    for (const ruleNode of styleRules(root)) {
      selectors.push(ruleNode.selector);
      ruleNode.remove();
    }

    expect(selectors).toEqual(['.a', '.b', '.c']);
  });

  it('yields rules', () => {
    expectTypeOf(styleRules(postcss.parse('.a {}')).toArray()).toEqualTypeOf<
      Rule[]
    >();
  });
});

describe('isStyleRule', () => {
  function getRules(css: string): Rule[] {
    const ruleNodes: Rule[] = [];

    postcss.parse(css).walkRules((ruleNode) => {
      ruleNodes.push(ruleNode);
    });

    return ruleNodes;
  }

  it('is true for a rule that selects elements', () => {
    expect(getRules('.a { & .b {} }').map(isStyleRule)).toEqual([true, true]);
  });

  it('is false for a keyframe selector', () => {
    expect(
      getRules('@-WEBKIT-KEYFRAMES spin { from {} to {} }').map(isStyleRule),
    ).toEqual([false, false]);
  });
});
