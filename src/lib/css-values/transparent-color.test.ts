import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getValueSource } from './source';
import { findTransparentColor } from './transparent-color';

// The text the color's range covers
function findColor(value: string): string | undefined {
  const decl = postcss.decl({ prop: 'caret', value });
  const color = findTransparentColor(decl);

  return color && getValueSource(decl).slice(color.start, color.end);
}

describe('findTransparentColor', () => {
  it.each([
    'transparent',
    'TRANSPARENT',
    '#0000',
    '#FFF0',
    '#ff000000',
    'rgb(0 0 0 / 0)',
    'rgb(0 0 0/0%)',
    'rgb(0 0 0 / /* none */ 0.0)',
    'rgb(0 0 0 / none)',
    'rgb(0 0 0 / -1)',
    'rgb(var(--rgb) / 0)',
    'rgb(from red r g b / 0)',
    'rgba(0, 0, 0, 0)',
    'HSLA(0, 0%, 0%, 0%)',
    'hwb(0 0% 0% / 0)',
    'oklch(0.5 0.1 20 / 0)',
    'color(display-p3 1 0 0 / 0)',
  ])('gives `%s`', (value) => {
    expect(findColor(value)).toBe(value);
  });

  it.each([
    ['transparent block', 'transparent'],
    ['block #0000 manual', '#0000'],
  ])('gives only the color of `%s`', (value, color) => {
    expect(findColor(value)).toBe(color);
  });

  it.each([
    'auto',
    'currentColor',
    '#000',
    '#fff',
    '#100',
    '#000f',
    '#ff0000',
    '#00000001',
    'rgb(0 0 0)',
    'rgb(0, 0, 0)',
    'rgb(0 0 0 / 0.01)',
    'rgb(0 0 0 / 1%)',
    'rgba(0, 0, 0, 0.5)',
    'rgb(0 0 0 / var(--alpha))',
    'rgb(0 0 0 / calc(0))',
    'rgb(0 0 0 / 0 0)',
    'rgba(var(--rgb), 0)',
    'var(--color)',
    'var(--color, transparent)',
    'light-dark(transparent, black)',
    'color-mix(in srgb, red 0%, transparent)',
    'fade(0, 0, 0, 0)',
    '"transparent"',
    'url(transparent)',
    '$transparent',
    '@transparent',
    'var(--shape) transparent',
    '(',
  ])('gives nothing for `%s`', (value) => {
    expect(findColor(value)).toBeUndefined();
  });
});
