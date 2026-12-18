import type { AtRule, Declaration } from 'postcss';
import postcss from 'postcss';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { ancestors } from './ancestors';
import type { AtRuleName } from './at-rules';
import {
  getAtRuleCondition,
  getAtRuleName,
  getAtRuleOwnership,
  isAtRule,
} from './at-rules';

function toAtRule(css: string) {
  const [node] = postcss.parse(css).nodes;

  if (node?.type !== 'atrule') {
    throw new Error(`Expected an at-rule, found ${node?.type}`);
  }

  return node;
}

describe('getAtRuleName', () => {
  it('lowercases the name', () => {
    expect(getAtRuleName(toAtRule('@MEDIA print {}'))).toBe('media');
  });

  it('resolves a vendor name the alias table lists', () => {
    expect(getAtRuleName(toAtRule('@-webkit-keyframes x {}'))).toBe(
      'keyframes',
    );
    expect(getAtRuleName(toAtRule('@-MOZ-Keyframes x {}'))).toBe('keyframes');
    expect(getAtRuleName(toAtRule('@-o-keyframes x {}'))).toBe('keyframes');
  });

  it('keeps a vendor name the alias table does not list', () => {
    expect(getAtRuleName(toAtRule('@-webkit-media print {}'))).toBe(
      '-webkit-media',
    );
  });
});

describe('getAtRuleOwnership', () => {
  it.each([
    ['@container (width > 1px) {}', 'passes-through'],
    ['@layer base {}', 'passes-through'],
    ['@media print {}', 'passes-through'],
    ['@scope {}', 'passes-through'],
    ['@starting-style {}', 'passes-through'],
    ['@supports (display: grid) {}', 'passes-through'],
    ['@keyframes spin {}', 'keyframes'],
    ['@-webkit-keyframes spin {}', 'keyframes'],
    ['@font-face {}', 'descriptors'],
    ['@FONT-FACE {}', 'descriptors'],
    ['@font-palette-values --brand {}', 'descriptors'],
    ['@view-transition {}', 'descriptors'],
    ['@scope (.card) {}', 'unknown'],
    ['@mixin button {}', 'unknown'],
    ['@include button {}', 'unknown'],
    ['@apply font-bold;', 'unknown'],
  ])('classifies `%s` as %s', (css, ownership) => {
    expect(getAtRuleOwnership(toAtRule(css))).toBe(ownership);
  });
});

describe('getAtRuleCondition', () => {
  it.each([
    ['@media print {}', 'media'],
    ['@MEDIA print {}', 'media'],
    ['@supports (display: grid) {}', 'supports'],
    ['@SUPPORTS (display: grid) {}', 'supports'],
    ['@container (width > 1px) {}', 'independent'],
    ['@starting-style {}', 'independent'],
    ['@layer base {}', 'none'],
    ['@scope (.card) {}', 'none'],
    ['@keyframes spin {}', 'none'],
    ['@font-face {}', 'none'],
    ['@include hover {}', 'unknown'],
  ])('classifies `%s` as %s', (css, condition) => {
    expect(getAtRuleCondition(toAtRule(css))).toBe(condition);
  });
});

describe('isAtRule', () => {
  it('matches an at-rule by its standard name, in any letter case or vendor alias', () => {
    const isKeyframes = isAtRule('keyframes');

    expect(isKeyframes(toAtRule('@keyframes spin {}'))).toBe(true);
    expect(isKeyframes(toAtRule('@KEYFRAMES spin {}'))).toBe(true);
    expect(isKeyframes(toAtRule('@-webkit-keyframes spin {}'))).toBe(true);
    expect(isKeyframes(toAtRule('@media print {}'))).toBe(false);
  });

  it('matches any of several names', () => {
    const isCondition = isAtRule('media', 'supports');

    expect(isCondition(toAtRule('@media print {}'))).toBe(true);
    expect(isCondition(toAtRule('@supports (display: grid) {}'))).toBe(true);
    expect(isCondition(toAtRule('@container (width > 1px) {}'))).toBe(false);
  });

  it('never matches a node that is not an at-rule', () => {
    const root = postcss.parse('.a { color: red }');
    const isMedia = isAtRule('media');

    expect(isMedia(root)).toBe(false);
    expect(root.nodes.some(isMedia)).toBe(false);
  });

  it('narrows through iterator helpers without a cast', () => {
    const root = postcss.parse(
      '@supports (display: grid) { .a { color: red } }',
    );
    const decls: Declaration[] = [];

    root.walkDecls((decl) => {
      decls.push(decl);
    });

    const [decl] = decls;

    if (!decl) {
      throw new Error('Expected a declaration');
    }

    const closestSupports = ancestors(decl).find(isAtRule('supports'));

    expectTypeOf(closestSupports).toEqualTypeOf<AtRule | undefined>();
    expect(closestSupports?.params).toBe('(display: grid)');
  });

  it('accepts only names the at-rule table lists', () => {
    expectTypeOf(isAtRule).parameters.toEqualTypeOf<
      [AtRuleName, ...AtRuleName[]]
    >();
    expectTypeOf<'medai'>().not.toExtend<AtRuleName>();
    expectTypeOf<'-webkit-keyframes'>().not.toExtend<AtRuleName>();
  });
});
