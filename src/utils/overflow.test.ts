import type { Declaration } from 'postcss';
import scss from 'postcss-scss';
import { describe, expect, it } from 'vitest';

import { findLonghandAxis, getScrollableAxes } from './overflow';

function getDecl(css: string): Declaration {
  const { first } = scss.parse(css);

  if (first?.type !== 'decl') {
    throw new TypeError('Expected the CSS to start with a declaration');
  }

  return first;
}

describe('getScrollableAxes', () => {
  it.each([
    ['overflow: auto', ['x', 'y']],
    ['overflow: overlay', ['x', 'y']],
    ['overflow: hidden auto', ['y']],
    ['overflow: scroll clip', ['x']],
    ['OVERFLOW: AUTO', ['x', 'y']],
    ['overflow: hidden', []],
    ['overflow-x: scroll', ['x']],
    ['overflow-inline: auto', ['x']],
    ['overflow-y: auto', ['y']],
    ['overflow-block: scroll', ['y']],
    ['overflow-y: visible', []],
  ])('gives `%s` the axes %j', (css, axes) => {
    expect(getScrollableAxes(getDecl(css))).toEqual(axes);
  });

  it.each([
    'overflow: auto auto auto',
    'overflow: var(--overflow)',
    'overflow: $overflow',
    'overflow-x: auto auto',
    'overflow-anchor: auto',
    'overflow-wrap: anywhere',
    'scroll-behavior: auto',
  ])('gives `%s` no axes', (css) => {
    expect(getScrollableAxes(getDecl(css))).toEqual([]);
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
