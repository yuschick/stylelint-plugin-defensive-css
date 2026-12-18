import type { AtRule, Declaration, Root, Rule } from 'postcss';
import postcss from 'postcss';
import scss from 'postcss-scss';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { Owner } from './owner';
import { getOwner } from './owner';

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
