import { describe, expect, it } from 'vitest';

import { normalizeProperty, toUnprefixed } from './property';

describe('normalizeProperty', () => {
  it.each([
    ['display', 'display'],
    ['DISPLAY', 'display'],
    ['Flex-Wrap', 'flex-wrap'],
    ['-WebKit-User-Select', '-webkit-user-select'],
  ])('lowercases the standard property %s', (prop, expected) => {
    expect(normalizeProperty(prop)).toBe(expected);
  });

  it.each(['--size', '--Size', '--DISPLAY'])(
    'keeps the letter case of the custom property %s',
    (prop) => {
      expect(normalizeProperty(prop)).toBe(prop);
    },
  );
});

describe('toUnprefixed', () => {
  it.each([
    ['-webkit-filter', 'filter'],
    ['-moz-user-select', 'user-select'],
    ['filter', 'filter'],
    ['--moz-a', '--moz-a'],
    ['-custom-filter', '-custom-filter'],
  ])('gives %s as %s', (prop, unprefixed) => {
    expect(toUnprefixed(prop)).toBe(unprefixed);
  });
});
