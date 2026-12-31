import type { Rule } from 'postcss';
import postcss from 'postcss';
import scss from 'postcss-scss';
import { describe, expect, it } from 'vitest';

import { getFlatSelectors, resolveSelector } from './resolve';
import { getSelectors, toSelectorText } from './selectors';

function getInnermostRule(css: string): Rule {
  const ruleNodes: Rule[] = [];

  postcss()
    .process(css, { from: undefined, syntax: scss })
    .root.walkRules((ruleNode) => {
      ruleNodes.push(ruleNode);
    });

  const innermost = ruleNodes.at(-1);

  if (!innermost) {
    throw new TypeError('Expected the CSS to have a rule');
  }

  return innermost;
}

// Resolves the innermost rule's selectors, with whitespace normalized
function resolveInnermost(css: string): (string[] | undefined)[] {
  const ruleNode = getInnermostRule(css);

  return getSelectors(ruleNode).map((selector) =>
    resolveSelector({ ruleNode, selector })?.map((resolved) =>
      String(resolved).replace(/\s+/g, ' ').trim(),
    ),
  );
}

describe('resolveSelector', () => {
  it.each([
    ['.a { > .b {} }', '.a > .b'],
    ['.a { + .b > .c {} }', '.a + .b > .c'],
    ['.a { > .b { ~ .c {} } }', ':is(.a > .b) ~ .c'],
    ['.a { .b {} }', '.a .b'],
  ])(
    'writes the flat selector of `%s` without extra whitespace',
    (css, flat) => {
      const ruleNode = getInnermostRule(css);
      const resolved = getSelectors(ruleNode).flatMap(
        (selector) => resolveSelector({ ruleNode, selector }) ?? [],
      );

      expect(resolved.map(String)).toEqual([flat]);
    },
  );

  it.each([
    ['.a {}', ['.a']],
    ['& .a {}', ['& .a']],
    ['@media print { .a {} }', ['.a']],
    ['@scope { .a {} }', ['.a']],
    // Explicit nesting
    ['.a { & .b {} }', ['.a .b']],
    ['.a { &.b {} }', ['.a.b']],
    ['.a { &:hover {} }', ['.a:hover']],
    ['.a { & > .b {} }', ['.a > .b']],
    ['.a { .b & {} }', ['.b .a']],
    ['.a { & + & {} }', ['.a + .a']],
    // Implicit nesting
    ['.a { .b {} }', ['.a .b']],
    ['.a { > .b {} }', ['.a > .b']],
    ['.a { :hover {} }', ['.a :hover']],
    ['.a { div {} }', ['.a div']],
    // Compounds, lists and functional pseudo-classes
    ['.a:hover { &.b {} }', ['.a.b:hover']],
    ['.a .b { &:hover {} }', [':is(.a .b):hover']],
    ['.a, .b { &:hover {} }', ['.a:hover', '.b:hover']],
    ['.a, .b { & + & {} }', ['.a + .a', '.b + .b']],
    ['.a { :not(&) {} }', [':not(.a)']],
    ['.a { .b:has(&) {} }', ['.b:has(:is(.a))']],
    // At-rules between the rules, and several depths
    ['.a { @media print { @layer x { .b {} } } }', ['.a .b']],
    [
      '@container (width > 1px) { .a { @supports (gap: 1px) { .b {} } } }',
      ['.a .b'],
    ],
    [
      '.a, .b { .c, .d { &:hover {} } }',
      [
        ':is(.a .c):hover',
        ':is(.b .c):hover',
        ':is(.a .d):hover',
        ':is(.b .d):hover',
      ],
    ],
    // Escaped characters and strings that look like preprocessor syntax
    ['.w-\\[10\\%\\] { .b {} }', ['.w-\\[10\\%\\] .b']],
    ['.a { [title="#{&x} .b()"] {} }', ['.a [title="#{&x} .b()"]']],
  ])('resolves `%s`', (css, expected) => {
    expect(resolveInnermost(css)).toEqual([expected]);
  });

  it.each([
    // In the selector itself
    '.a { &__b {} }',
    '.a { &-b {} }',
    '.a { &b {} }',
    '#{$a} .b {}',
    '%placeholder {}',
    '.mixin() {}',
    '.a when (@b = 1) {}',
    '.a:extend(.b all) {}',
    // In a parent, at any depth
    '.a { &__b { .c {} } }',
    '.a, .b-#{$c} { .d { .e {} } }',
    '.a:$(b) { .c {} }',
    '[] { .b {} }',
    // Inside an at-rule that may change the parent
    '.a { @include b { .c {} } }',
    '.a { @at-root { .b {} } }',
    '.a { @nest & .b { .c {} } }',
    '@scope (.a) { .b {} }',
    '@include a { .b { .c {} } }',
  ])('gives nothing for `%s`', (css) => {
    expect(resolveInnermost(css)).toEqual([undefined]);
  });

  it('gives nothing for Less interpolation', () => {
    const ruleNode = postcss.rule({ selector: '@{a} .b' });

    postcss.root({ nodes: [ruleNode] });

    const [selector] = getSelectors(ruleNode);

    expect(selector && resolveSelector({ ruleNode, selector })).toBeUndefined();
    expect(selector).toBeDefined();
  });

  it('resolves again when a selector at any depth changes', () => {
    const ruleNode = getInnermostRule('.a { .b { .c {} } }');

    function resolveToString() {
      return getSelectors(ruleNode).map((selector) =>
        resolveSelector({ ruleNode, selector })?.map(String),
      );
    }

    expect(resolveToString()).toEqual([[':is(.a .b) .c']]);

    ruleNode.root().walkRules('.a', (outerRule) => {
      outerRule.selector = '.x';
    });

    expect(resolveToString()).toEqual([[':is(.x .b) .c']]);
  });

  it('resolves each selector of a list on its own', () => {
    expect(resolveInnermost('.a { &__b, &:hover {} }')).toEqual([
      undefined,
      ['.a:hover'],
    ]);
  });

  it('leaves the selectors it reads unchanged', () => {
    const ruleNode = getInnermostRule('.a { &:hover {} }');
    const [selector] = getSelectors(ruleNode);

    if (!selector) {
      throw new TypeError('Expected a selector');
    }

    resolveSelector({ ruleNode, selector });

    expect(getSelectors(ruleNode).map(String)).toEqual(['&:hover']);
    expect(selector.parent?.nodes).toEqual([selector]);
    expect(resolveInnermost('.a { &:hover {} }')).toEqual([['.a:hover']]);
  });

  it('gives up on nested lists that multiply too far', () => {
    const list = Array.from({ length: 20 }, (_item, index) => `.a${index}`);

    expect(
      resolveInnermost(
        `${list.join()} { ${list.join()} { ${list.join()} { .b {} } } }`,
      ),
    ).toEqual([undefined]);
  });

  it('gives up on a selector the resolver refuses to grow', () => {
    expect(resolveInnermost(`${'.a'.repeat(3000)} { & & & & {} }`)).toEqual([
      undefined,
    ]);
  });
});

describe('getFlatSelectors', () => {
  it.each([
    ['.a, .b { &:hover {} }', ['.a:hover', '.b:hover']],
    ['.a { &:hover, .c {} }', ['.a:hover', '.a .c']],
    ['.a { &:hover, &__icon {} }', ['.a:hover', '&__icon']],
    ['.a { @include b { &:hover {} } }', ['&:hover']],
  ])('gives every flat selector of the rule in `%s`', (css, flatSelectors) => {
    const ruleNode = getInnermostRule(css);

    expect(getFlatSelectors({ ruleNode }).map(toSelectorText)).toEqual(
      flatSelectors,
    );
  });

  it('gives the flat selectors of only the selector given', () => {
    const ruleNode = getInnermostRule('.a, .b { &:hover, .c {} }');
    const [selector] = getSelectors(ruleNode);

    expect(
      getFlatSelectors({ ruleNode, selector }).map(toSelectorText),
    ).toEqual(['.a:hover', '.b:hover']);
  });

  it('gives nothing for a list that cannot be parsed', () => {
    const ruleNode = postcss.rule({ selector: '.a:not(' });

    expect(getFlatSelectors({ ruleNode })).toEqual([]);
  });
});
