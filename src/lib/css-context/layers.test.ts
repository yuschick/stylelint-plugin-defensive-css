import type { Declaration, Root } from 'postcss';
import postcss from 'postcss';
import scss from 'postcss-scss';
import { describe, expect, expectTypeOf, it } from 'vitest';

import type { Layer } from './layers';
import { findLayer } from './layers';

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

function findDeclLayer(css: string): Layer | undefined {
  return findLayer(getOnlyDecl(postcss.parse(css)));
}

describe('findLayer', () => {
  it('is undefined outside every layer', () => {
    expect(findDeclLayer('.a { color: red }')).toBeUndefined();
    expect(
      findDeclLayer('@layer base; @media print { .a { color: red } }'),
    ).toBeUndefined();
  });

  it('is the name of the enclosing layer', () => {
    expect(findDeclLayer('@layer base { .a { color: red } }')).toEqual({
      kind: 'named',
      name: 'base',
    });
  });

  it('keeps a dotted name whole', () => {
    expect(findDeclLayer('@layer ds.components { .a { color: red } }')).toEqual(
      { kind: 'named', name: 'ds.components' },
    );
  });

  it.each([
    '@layer a { @layer b { .a { color: red } } }',
    '@layer a { .a { @layer b { color: red } } }',
    '@layer a { @media print { @LAYER b { .a { color: red } } } }',
    '@layer a.b { .a { color: red } }',
  ])('joins nested layers into one name in `%s`', (css) => {
    expect(findDeclLayer(css)).toEqual({ kind: 'named', name: 'a.b' });
  });

  it('joins dotted names at several depths', () => {
    expect(
      findDeclLayer('@layer a.b { @layer c.d { .a { color: red } } }'),
    ).toEqual({ kind: 'named', name: 'a.b.c.d' });
  });

  it('keeps the letter case, because layer names are case-sensitive', () => {
    expect(findDeclLayer('@layer Base { .a { color: red } }')).toEqual({
      kind: 'named',
      name: 'Base',
    });
  });

  it.each([
    '@layer { .a { color: red } }',
    '@layer a { @layer { .a { color: red } } }',
    '@layer { @layer b { .a { color: red } } }',
  ])('is anonymous when any layer in `%s` has no name', (css) => {
    expect(findDeclLayer(css)).toEqual({ kind: 'anonymous' });
  });

  it('is anonymous even when another name in the chain is unknown', () => {
    const root = scss.parse('@layer #{$name} { @layer { .a { color: red } } }');

    expect(findLayer(getOnlyDecl(root))).toEqual({ kind: 'anonymous' });
  });

  it.each([
    '@layer a, b { .a { color: red } }',
    '@layer a. { .a { color: red } }',
    '@layer .a { .a { color: red } }',
    '@layer a..b { .a { color: red } }',
    '@layer 1a { .a { color: red } }',
    '@layer a { @layer "b" { .a { color: red } } }',
  ])('is unknown for the invalid name in `%s`', (css) => {
    expect(findDeclLayer(css)).toEqual({ kind: 'unknown' });
  });

  it('is unknown for an interpolated SCSS name', () => {
    expect(
      findLayer(
        getOnlyDecl(scss.parse('@layer #{$name} { .a { color: red } }')),
      ),
    ).toEqual({ kind: 'unknown' });
  });

  it.each([
    '@include a { .a { color: red } }',
    '@mixin a { .a { color: red } }',
    '.a() { .a { color: red } }',
    '@layer a { @include b { .a { color: red } } }',
  ])('is unknown when a preprocessor may add a layer in `%s`', (css) => {
    expect(findDeclLayer(css)).toEqual({ kind: 'unknown' });
  });

  it('looks through `@scope`, whose layer is known', () => {
    expect(
      findDeclLayer('@scope (.card) { .a { color: red } }'),
    ).toBeUndefined();
    expect(
      findDeclLayer('@layer a { @scope (.card) { .a { color: red } } }'),
    ).toEqual({ kind: 'named', name: 'a' });
  });

  it('accepts any node, such as a rule', () => {
    const ruleNode = postcss.parse('@layer a { .a {} }').first;

    expect(ruleNode && findLayer(ruleNode)).toBeUndefined();
  });

  it('narrows the name to a named layer', () => {
    const layer = findDeclLayer('@layer a { .a { color: red } }');

    if (layer?.kind === 'named') {
      expectTypeOf(layer.name).toEqualTypeOf<string>();
    }

    expectTypeOf(layer).not.toHaveProperty('name');
  });
});
