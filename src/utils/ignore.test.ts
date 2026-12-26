import postcss from 'postcss';
import postcssLess from 'postcss-less';
import { describe, expect, it } from 'vitest';

import {
  isIgnorePattern,
  matchesIgnorePattern,
  matchesIgnoredSelector,
} from './ignore';

describe('matchesIgnorePattern', () => {
  it.each([
    ['.icon', '.icon'],
    ['var(--a)', 'var(--a)'],
    ['/^\\.icon-/', '.icon-close'],
    ['/^\\.ICON-/i', '.icon-close'],
    ['/close$/', '.icon-close'],
  ])('matches the pattern %s to %s', (pattern, value) => {
    expect(matchesIgnorePattern({ patterns: [pattern], value })).toBe(true);
  });

  it.each([
    ['.icon', '.icon-close', 'a plain string compares the whole value'],
    ['^\\.icon-', '.icon-close', 'a plain string is never a regex'],
    ['.ICON', '.icon', 'a plain string keeps its letter case'],
    ['/^\\.ICON-/', '.icon-close', 'a regex without `i` keeps its letter case'],
    ['/^\\.icon-/g', '.icon-close', 'Stylelint reads only the `i` flag'],
    ['/', '/a', 'a lone slash is a plain string'],
  ])('does not match the pattern %s to %s, because %s', (pattern, value) => {
    expect(matchesIgnorePattern({ patterns: [pattern], value })).toBe(false);
  });

  it('matches a string written as a regex to itself only by the regex', () => {
    expect(matchesIgnorePattern({ patterns: ['/^a$/'], value: '/^a$/' })).toBe(
      false,
    );
  });

  it('tests a RegExp as given', () => {
    expect(
      matchesIgnorePattern({ patterns: [/^\.icon-/i], value: '.ICON-a' }),
    ).toBe(true);
    expect(matchesIgnorePattern({ patterns: [/^\.icon-/], value: '.a' })).toBe(
      false,
    );
  });

  it.each([/icon/g, /icon/y])(
    'gives the same result on every call with %s',
    (pattern) => {
      const results = Array.from({ length: 3 }, () =>
        matchesIgnorePattern({ patterns: [pattern], value: 'icon' }),
      );

      expect(results).toStrictEqual([true, true, true]);
    },
  );

  it('matches when any pattern matches', () => {
    expect(
      matchesIgnorePattern({
        patterns: ['.a', /^\.b/, '/^\\.c/'],
        value: '.c1',
      }),
    ).toBe(true);
  });

  it('matches nothing without patterns', () => {
    expect(matchesIgnorePattern({ patterns: [], value: '.a' })).toBe(false);
  });
});

describe('isIgnorePattern', () => {
  it.each(['.a', '/^a/', /^a/])('accepts %s', (value) => {
    expect(isIgnorePattern(value)).toBe(true);
  });

  it.each([1, true, null, undefined, {}, ['.a']])('rejects %s', (value) => {
    expect(isIgnorePattern(value)).toBe(false);
  });
});

describe('matchesIgnoredSelector', () => {
  // Whether the first declaration in `css` is ignored
  function isIgnored({ css, patterns }: { css: string; patterns: string[] }) {
    let isMatch: boolean | undefined;

    postcss.parse(css).walkDecls((decl) => {
      isMatch ??= matchesIgnoredSelector({ decl, patterns });
    });

    return isMatch;
  }

  it.each([
    ['.card { color: red }', ['.card']],
    ['.list { .card { color: red } }', ['.list .card']],
    ['.card { @media print { color: red } }', ['.card']],
    ['.a, .b { color: red }', ['.a', '.b']],
    ['.p, .q { & .card { color: red } }', ['/\\.card$/']],
    ['.card { &__icon { color: red } }', ['&__icon']],
  ])('matches %s with %j', (css, patterns) => {
    expect(isIgnored({ css, patterns })).toBe(true);
  });

  it.each([
    ['.card { color: red }', []],
    ['.list { .card { color: red } }', ['.card']],
    ['.card { .icon { color: red } }', ['.card']],
    ['.a, .b { color: red }', ['.a']],
    ['@keyframes k { from { color: red } }', ['from']],
  ])('does not match %s with %j', (css, patterns) => {
    expect(isIgnored({ css, patterns })).toBe(false);
  });

  it('does not match a declaration in a Less mixin', () => {
    const root = postcssLess.parse('.mixin() { color: red }');
    let isMatch: boolean | undefined;

    root.walkDecls((decl) => {
      isMatch = matchesIgnoredSelector({ decl, patterns: ['/mixin/'] });
    });

    expect(isMatch).toBe(false);
  });
});
