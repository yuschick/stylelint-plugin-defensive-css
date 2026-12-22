import type { AtRule, Declaration, Root, Rule } from 'postcss';
import postcss from 'postcss';
import less from 'postcss-less';
import scss from 'postcss-scss';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { OwnDeclarations, Owner } from './owner';
import { getOwnDeclarations, getOwner } from './owner';

// Throws unless exactly one declaration exists, so a test can't silently check the wrong one
function getOnlyDecl(root: Root): Declaration {
  const decls: Declaration[] = [];

  root.walkDecls((decl) => {
    decls.push(decl);
  });

  const [decl] = decls;

  if (!decl || decls.length > 1) {
    throw new Error(`Expected one declaration, found ${decls.length}`);
  }

  return decl;
}

// The owner's kind and the block it names, so each case fits in one assertion
function toLabel(owner: Owner): string {
  switch (owner.kind) {
    case 'descriptors': {
      return `descriptors @${owner.atRule.name}`;
    }
    case 'keyframe':
    case 'style-rule': {
      return `${owner.kind} ${owner.ruleNode.selector}`;
    }
    case 'unknown': {
      return 'unknown';
    }
  }
}

function getOwnerLabel(css: string): string {
  return toLabel(getOwner(getOnlyDecl(postcss.parse(css))));
}

describe('getOwner', () => {
  it('is the enclosing style rule', () => {
    expect(getOwnerLabel('.a { color: red }')).toBe('style-rule .a');
  });

  it('is the closest style rule when rules are nested', () => {
    expect(getOwnerLabel('.a { .b { color: red } }')).toBe('style-rule .b');
  });

  it.each([
    '@container (width > 1px)',
    '@layer base',
    '@media print',
    '@scope',
    '@starting-style',
    '@supports (display: grid)',
  ])('looks through `%s` to the style rule outside it', (prelude) => {
    expect(getOwnerLabel(`.a { ${prelude} { color: red } }`)).toBe(
      'style-rule .a',
    );
  });

  it('looks through several at-rules that pass through', () => {
    expect(
      getOwnerLabel(
        '.a { @media print { @supports (display: grid) { color: red } } }',
      ),
    ).toBe('style-rule .a');
  });

  it('is a keyframe inside `@keyframes`', () => {
    expect(getOwnerLabel('@keyframes spin { from { rotate: 0deg } }')).toBe(
      'keyframe from',
    );
  });

  it('resolves vendor and uppercase `@keyframes` names', () => {
    expect(
      getOwnerLabel('@-WEBKIT-KEYFRAMES spin { 50% { rotate: 0deg } }'),
    ).toBe('keyframe 50%');
  });

  it('is the style rule nested inside a Less mixin', () => {
    expect(getOwnerLabel('.mixin() { .a { color: red } }')).toBe(
      'style-rule .a',
    );
  });

  it('is a keyframe when a rule is nested deeper inside `@keyframes`', () => {
    expect(
      getOwnerLabel(
        '@keyframes spin { @media print { from { rotate: 0deg } } }',
      ),
    ).toBe('keyframe from');
  });

  it.each([
    '@font-face',
    '@FONT-FACE',
    '@font-palette-values --brand',
    '@view-transition',
  ])('is the descriptor block `%s`', (prelude) => {
    const [name = ''] = prelude.slice(1).split(' ');

    expect(getOwnerLabel(`${prelude} { font-family: Brand }`)).toBe(
      `descriptors @${name}`,
    );
  });

  it('finds a descriptor block nested inside a condition', () => {
    expect(
      getOwnerLabel('@supports (display: grid) { @font-face { src: url(a) } }'),
    ).toBe('descriptors @font-face');
  });

  it.each([
    ['at the root', 'color: red'],
    ['inside a condition at the root', '@media print { color: red }'],
    ['directly inside `@keyframes`', '@keyframes spin { color: red }'],
    ['inside `@scope` with a selector', '@scope (.card) { color: red }'],
    ['inside an at-rule it does not know', '.a { @unknown { color: red } }'],
    ['inside a Less mixin', '.mixin() { color: red }'],
    ['inside an SCSS placeholder', '%placeholder { color: red }'],
  ])('is unknown %s', (_description, css) => {
    expect(getOwnerLabel(css)).toBe('unknown');
  });

  it('is unknown for a detached declaration', () => {
    expect(
      toLabel(getOwner(postcss.decl({ prop: 'color', value: 'red' }))),
    ).toBe('unknown');
  });

  it('is unknown inside SCSS blocks it cannot read', () => {
    const root = scss.parse('.a { @include respond(md) { color: red } }');

    expect(toLabel(getOwner(getOnlyDecl(root)))).toBe('unknown');
  });

  it('looks through a condition in SCSS to the style rule', () => {
    const root = scss.parse('.a { @media print { color: red } }');

    expect(toLabel(getOwner(getOnlyDecl(root)))).toBe('style-rule .a');
  });

  it('narrows the block to the kind', () => {
    const owner = getOwner(getOnlyDecl(postcss.parse('.a { color: red }')));

    if (owner.kind === 'descriptors') {
      expectTypeOf(owner.atRule).toEqualTypeOf<AtRule>();
    }

    if (owner.kind === 'keyframe' || owner.kind === 'style-rule') {
      expectTypeOf(owner.ruleNode).toEqualTypeOf<Rule>();
    }

    expectTypeOf(owner).not.toHaveProperty('ruleNode');
  });
});

interface OwnLabels {
  decls: string[];
  unresolved: string[];
}

interface GetOwnLabelsOptions {
  css: string;
  parser?: typeof postcss.parse;
}

// The first rule's own declarations as `prop: value`, and its unresolved
// content by type and name, so each case fits in one assertion
function getOwnLabels({
  css,
  parser = postcss.parse,
}: GetOwnLabelsOptions): OwnLabels {
  const ruleNode = parser(css).first;

  if (ruleNode?.type !== 'rule') {
    throw new Error('Expected a rule first');
  }

  const { decls, unresolved } = getOwnDeclarations(ruleNode);

  return {
    decls: decls.map((decl) => `${decl.prop}: ${decl.value}`),
    unresolved: unresolved.map((node) => {
      if (node.type === 'atrule') {
        return `@${node.name}`;
      }

      return node.type === 'decl' ? node.prop : node.type;
    }),
  };
}

describe('getOwnDeclarations', () => {
  it('returns the declarations directly in the rule, in source order', () => {
    expect(
      getOwnLabels({ css: '.a { display: flex; /* note */ gap: 0 }' }),
    ).toEqual({ decls: ['display: flex', 'gap: 0'], unresolved: [] });
  });

  it.each([
    '@container (width > 1px)',
    '@layer base',
    '@media (min-width: 40em)',
    '@MEDIA print',
    '@scope',
    '@starting-style',
    '@supports (display: grid)',
  ])('includes declarations inside `%s`', (prelude) => {
    expect(
      getOwnLabels({ css: `.a { display: flex; ${prelude} { gap: 0 } }` }),
    ).toEqual({ decls: ['display: flex', 'gap: 0'], unresolved: [] });
  });

  it('includes declarations through several at-rules, in source order', () => {
    expect(
      getOwnLabels({
        css: '.a { @media print { @supports (display: grid) { gap: 0 } color: red } top: 0 }',
      }),
    ).toEqual({ decls: ['gap: 0', 'color: red', 'top: 0'], unresolved: [] });
  });

  it.each([
    ['a nested rule', '.a { display: flex; .b { flex-wrap: wrap } }'],
    ['a nested `&` rule', '.a { display: flex; &:hover { flex-wrap: wrap } }'],
    [
      'a rule inside a condition',
      '.a { display: flex; @media print { .b { flex-wrap: wrap } } }',
    ],
    ['a descriptor block', '.a { display: flex; @font-face { src: url(a) } }'],
    [
      'a nested `@keyframes`',
      '.a { display: flex; @keyframes spin { from { flex-wrap: wrap } } }',
    ],
  ])('leaves out the declarations of %s', (_description, css) => {
    expect(getOwnLabels({ css })).toEqual({
      decls: ['display: flex'],
      unresolved: [],
    });
  });

  it('ignores a layer statement, which has no block', () => {
    expect(getOwnLabels({ css: '.a { @layer base; color: red }' })).toEqual({
      decls: ['color: red'],
      unresolved: [],
    });
  });

  it.each([
    ['an at-rule it does not know', '.a { @unknown { gap: 0 } }', '@unknown'],
    ['`@scope` with a selector', '.a { @scope (.b) { gap: 0 } }', '@scope'],
    ['Tailwind `@apply`', '.a { @apply flex-wrap; }', '@apply'],
    ['legacy `@nest`', '.a { @nest .b & { gap: 0 } }', '@nest'],
  ])('marks %s as unresolved', (_description, css, label) => {
    expect(getOwnLabels({ css })).toEqual({ decls: [], unresolved: [label] });
  });

  it('marks SCSS mixins, extends and control flow as unresolved', () => {
    expect(
      getOwnLabels({
        css: '.a { @include wrap; @extend .b; @if $x { gap: 0 } color: red }',
        parser: scss.parse,
      }),
    ).toEqual({
      decls: ['color: red'],
      unresolved: ['@include', '@extend', '@if'],
    });
  });

  it('marks an interpolated SCSS property as unresolved, and skips a variable', () => {
    expect(
      getOwnLabels({
        css: '.a { $gap: 1rem; #{$prop}: wrap; gap: $gap }',
        parser: scss.parse,
      }),
    ).toEqual({ decls: ['gap: $gap'], unresolved: ['#{$prop}'] });
  });

  it('marks a Less mixin call and an interpolated property as unresolved, and skips a variable', () => {
    expect(
      getOwnLabels({
        css: '.a { @gap: 1rem; .wrap(); @{prop}: wrap; gap: @gap }',
        parser: less.parse,
      }),
    ).toEqual({ decls: ['gap: @gap'], unresolved: ['@wrap', '@{prop}'] });
  });

  it('includes a custom property, which the element has', () => {
    expect(getOwnLabels({ css: '.a { --gap: 1rem; }' })).toEqual({
      decls: ['--gap: 1rem'],
      unresolved: [],
    });
  });

  it('returns declarations and unresolved content as their own types', () => {
    expectTypeOf(getOwnDeclarations).returns.toEqualTypeOf<OwnDeclarations>();
    expectTypeOf<OwnDeclarations['decls']>().toEqualTypeOf<Declaration[]>();
  });
});
