import { describe, expect, it } from 'vitest';

import { toUppercaseVariant } from './case-variants';

describe('toUppercaseVariant', () => {
  it.each([
    [
      '.a { display: flex; }',
      '.a { DISPLAY: FLEX; }',
      'a property and keyword',
    ],
    [
      '.a { flex-flow: row wrap; }',
      '.a { FLEX-FLOW: ROW WRAP; }',
      'every keyword',
    ],
    [
      '.Btn:hover { color: red; }',
      '.Btn:hover { COLOR: RED; }',
      'not the selector',
    ],
    [
      '.a { width: calc(100% - 1rem); }',
      '.a { WIDTH: calc(100% - 1rem); }',
      'not functions or units',
    ],
    [
      '.a { content: "a"; background: url(a.png) #fff; }',
      '.a { CONTENT: "a"; BACKGROUND: url(a.png) #fff; }',
      'not strings, URLs or hashes',
    ],
    [
      '.a { color: var(--brand, red); }',
      '.a { COLOR: var(--brand, RED); }',
      'not a custom property reference',
    ],
    ['.a { --gap: small; }', '.a { --gap: small; }', 'not a custom property'],
    [
      '.a { color: red /* keep */; }',
      '.a { COLOR: RED /* keep */; }',
      'not a comment',
    ],
    [
      '@media (hover: hover) { .a { color: red; } }',
      '@media (hover: hover) { .a { COLOR: RED; } }',
      'not at-rule params',
    ],
    [
      '.a { font-family: Straße; }',
      '.a { FONT-FAMILY: STRAßE; }',
      'only ASCII letters, so ranges stay put',
    ],
  ])('uppercases `%s` as `%s`: %s', (code, expected) => {
    expect(toUppercaseVariant(code)).toBe(expected);
  });
});
