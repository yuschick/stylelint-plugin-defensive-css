import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import {
  getAtRuleCondition,
  getAtRuleName,
  getAtRuleOwnership,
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
    ['@media print {}', 'parsed'],
    ['@MEDIA print {}', 'parsed'],
    ['@supports (display: grid) {}', 'independent'],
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
