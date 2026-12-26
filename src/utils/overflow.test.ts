import { describe, expect, it } from 'vitest';

import { findLonghandAxis, getScrollableAxes } from './overflow';

describe('getScrollableAxes', () => {
  it.each([
    ['overflow', ['auto'], ['x', 'y']],
    ['overflow', ['overlay'], ['x', 'y']],
    ['overflow', ['hidden', 'auto'], ['y']],
    ['overflow', ['scroll', 'clip'], ['x']],
    ['overflow', ['hidden'], []],
    ['overflow-x', ['scroll'], ['x']],
    ['overflow-inline', ['auto'], ['x']],
    ['overflow-y', ['auto'], ['y']],
    ['overflow-block', ['scroll'], ['y']],
    ['overflow-y', ['visible'], []],
  ])('gives `%s: %s` the axes %j', (prop, keywords, axes) => {
    expect(getScrollableAxes({ keywords, prop })).toEqual(axes);
  });

  it.each([
    ['overflow', []],
    ['overflow', ['auto', 'auto', 'auto']],
    ['overflow-x', ['auto', 'auto']],
    ['overflow-anchor', ['auto']],
    ['overflow-wrap', ['anywhere']],
  ])('gives `%s: %s` no axes', (prop, keywords) => {
    expect(getScrollableAxes({ keywords, prop })).toEqual([]);
  });
});

describe('findLonghandAxis', () => {
  it.each([
    ['overscroll-behavior-x', 'x'],
    ['overscroll-behavior-inline', 'x'],
    ['overscroll-behavior-y', 'y'],
    ['overscroll-behavior-block', 'y'],
  ])('gives `%s` the axis %s', (prop, axis) => {
    expect(findLonghandAxis({ prefix: 'overscroll-behavior', prop })).toBe(
      axis,
    );
  });

  it.each(['overscroll-behavior', 'overflow-x', 'overscroll-behavior-z'])(
    'gives `%s` no axis',
    (prop) => {
      expect(
        findLonghandAxis({ prefix: 'overscroll-behavior', prop }),
      ).toBeUndefined();
    },
  );
});
