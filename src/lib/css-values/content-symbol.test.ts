import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { findContentSymbol } from './content-symbol';

function findSymbol(value: string): string[] | undefined {
  const contentSymbol = findContentSymbol(
    postcss.decl({ prop: 'content', value }),
  );

  return (
    contentSymbol && [
      contentSymbol.symbol,
      value.slice(contentSymbol.start, contentSymbol.end),
    ]
  );
}

describe('findContentSymbol', () => {
  it.each([
    '→',
    '×',
    '−',
    '✔',
    '★',
    '▪',
    'ℹ',
    '📞',
    '1️⃣',
    '👨‍👩‍👧',
    '🇫🇮',
    '☎️',
    '✔︎',
  ])('finds `%s` as a whole', (symbol) => {
    expect(findSymbol(`"a ${symbol} b"`)).toEqual([symbol, symbol]);
  });

  it.each([
    ['"\\2197"', '↗', '\\2197'],
    ['"\\2197 b"', '↗', '\\2197 '],
    ['"\\002197b"', '↗', '\\002197'],
    ['"\\1F4DE"', '📞', '\\1F4DE'],
    ['"\\260e\\fe0f"', '☎️', '\\260e\\fe0f'],
    ['"\\→"', '→', '\\→'],
    ['"a\\\n→"', '→', '→'],
    // CSS reads an escape that isn't a character as U+FFFD
    ['"\\0"', '\uFFFD', '\\0'],
    ['"\\d83d"', '\uFFFD', '\\d83d'],
    ["'\\'→'", '→', '→'],
    ['"📞"', '📞', '📞'],
  ])('reads the characters of %j as written', (value, symbol, source) => {
    expect(findSymbol(value)).toEqual([symbol, source]);
  });

  it.each([
    '"→" "★"',
    'open-quote "→"',
    'attr(href) "→"',
    'url("a.svg") "→"',
    'url(a.svg) "→"',
    'counter(item) "→"',
    'linear-gradient(red, blue) "→"',
    '/* / */ "→"',
  ])('finds the first symbol in `%s`', (value) => {
    expect(findSymbol(value)).toEqual(['→', '→']);
  });

  it.each([
    '""',
    '"Error: "',
    '"/"',
    '"+ | > < = ~ ^ ` $"',
    '"€ £"',
    '"• · › » — … *"',
    '"© ® ™ ° ©️"',
    '"é 中 1"',
    '"\\e900"',
    '"\\\\2197"',
    'none',
  ])('gives nothing for `%s`, which has no symbol', (value) => {
    expect(findSymbol(value)).toBeUndefined();
  });

  it.each([
    '"→" / ""',
    '"→"/"Next"',
    '"→" / "→"',
    '"→" / var(--label)',
    'url(a.svg) "→" / attr(data-label)',
  ])('gives nothing for `%s`, which has alternative text', (value) => {
    expect(findSymbol(value)).toBeUndefined();
  });

  it.each([
    'var(--icon)',
    'var(--icon, "→")',
    '"→" var(--alt)',
    '"→" attr(data-alt type(*))',
    'if(style(--open: true): "→"; else: "")',
    'icon("→")',
    '$icon',
    '@icon',
    '"→" + $label',
    '"→" #{$alt}',
    '~"→"',
    'url("→.svg")',
    'attr(data-icon, "→")',
    '"→',
  ])('gives nothing for `%s`, which it cannot read', (value) => {
    expect(findSymbol(value)).toBeUndefined();
  });
});
