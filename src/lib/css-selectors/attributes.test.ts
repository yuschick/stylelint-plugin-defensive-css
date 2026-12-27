import parser from 'postcss-selector-parser';
import { describe, expect, it } from 'vitest';

import { getUsedAttributes } from './attributes';

function getUsedTexts(css: string): string[] {
  return parser()
    .astSync(css)
    .nodes.flatMap((selector) =>
      getUsedAttributes({ name: 'readonly', selector }),
    )
    .map(String);
}

describe('getUsedAttributes', () => {
  it.each([
    ['.a[readonly]', '[readonly]'],
    ['.a[READONLY]', '[READONLY]'],
    ['[readonly="true"] .a', '[readonly="true"]'],
    [':is([readonly], .b)', '[readonly]'],
    [':not(:not([readonly]))', '[readonly]'],
  ])('finds the attribute in `%s`', (css, attribute) => {
    expect(getUsedTexts(css)).toEqual([attribute]);
  });

  it.each([
    '.readonly',
    '[data-readonly]',
    '[class="readonly"]',
    ':not([readonly])',
    ':#{$name}([readonly])',
  ])('finds nothing in `%s`', (css) => {
    expect(getUsedTexts(css)).toEqual([]);
  });
});
