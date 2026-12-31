import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { describe, expect, it } from 'vitest';

import {
  findDelimiter,
  findKeyword,
  getRange,
  isComma,
  isUnknown,
  isVariable,
  parseComponentValues,
  splitAt,
  withoutWhitespace,
} from './parts';

function getFirst(css: string): ComponentValue {
  const [first] = parseComponentValues(css);

  if (!first) {
    throw new TypeError('Expected the value to have a part');
  }

  return first;
}

describe('parseComponentValues', () => {
  it.each(['f(a', '"a\nb"', ''])('gives nothing for `%s`', (source) => {
    expect(parseComponentValues(source)).toEqual([]);
  });
});

describe('withoutWhitespace', () => {
  it('leaves out whitespace and comments', () => {
    expect(
      withoutWhitespace(parseComponentValues(' a /* b */ c ')).map(String),
    ).toEqual(['a', 'c']);
  });
});

describe('splitAt', () => {
  it.each([
    ['', [[]]],
    ['a b', [['a', 'b']]],
    ['a, b c', [['a'], ['b', 'c']]],
    ['a,, b,', [['a'], [], ['b'], []]],
    ['f(a, b), c', [['f(a, b)'], ['c']]],
  ])('splits `%s` at its own commas', (css, items) => {
    expect(
      splitAt({
        isSeparator: isComma,
        parts: withoutWhitespace(parseComponentValues(css)),
      }).map((item) => item.map(String)),
    ).toEqual(items);
  });
});

describe('findKeyword', () => {
  it.each([
    ['NONE', 'none'],
    ['"none"', undefined],
    ['none()', undefined],
    ['1px', undefined],
  ])('gives `%s` the keyword %s', (css, keyword) => {
    expect(findKeyword(getFirst(css))).toBe(keyword);
  });
});

describe('findDelimiter', () => {
  it.each([
    ['/', '/'],
    ['$size', '$'],
    [',', undefined],
    ['a', undefined],
  ])('gives `%s` the delimiter %s', (css, delimiter) => {
    expect(findDelimiter(getFirst(css))).toBe(delimiter);
  });

  it('gives nothing without a part', () => {
    expect(findDelimiter(undefined)).toBeUndefined();
  });
});

describe('isVariable', () => {
  it.each([
    ['$size', true],
    ['@size', true],
    ['var(--size)', false],
    ['*', false],
    ['size', false],
  ])('is right about `%s`: %s', (css, isExpected) => {
    expect(isVariable(getFirst(css))).toBe(isExpected);
  });
});

describe('isUnknown', () => {
  it.each([
    ['VAR(--size)', true],
    ['env(size)', true],
    ['attr(size)', true],
    ['$size', true],
    ['@size', true],
    ['calc(1px)', false],
    ['{$size}', false],
    ['size', false],
  ])('is right about `%s`: %s', (css, isExpected) => {
    expect(isUnknown(getFirst(css))).toBe(isExpected);
  });
});

describe('getRange', () => {
  it.each(['size', 'calc(1px + 2px)', '[a b]'])(
    'gives the start and exclusive end of `%s`',
    (css) => {
      expect(getRange(getFirst(`${css} after`))).toEqual({
        end: css.length,
        start: 0,
      });
    },
  );
});
