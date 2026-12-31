import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import type { ClampBound } from './font-size-clamps';
import { getFontSizeClamps } from './font-size-clamps';
import { getValueSource } from './source';

function readClamps(value: string) {
  return getFontSizeClamps(postcss.decl({ prop: 'font', value }));
}

function readTexts(value: string): string[] {
  const source = getValueSource(postcss.decl({ prop: 'font', value }));

  return readClamps(value).map(({ end, start }) => source.slice(start, end));
}

function toBoundText(bound: ClampBound | undefined): string | undefined {
  return bound?.kind === 'size' ? `${bound.value}${bound.unit}` : bound?.kind;
}

describe('getFontSizeClamps', () => {
  it.each([
    ['clamp(1px, 5vw, 2px)', ['clamp(1px, 5vw, 2px)']],
    ['CLAMP(1px,5vw,2px)', ['CLAMP(1px,5vw,2px)']],
    ['bold clamp(1px, 5vw, 2px) / 1.5 serif', ['clamp(1px, 5vw, 2px)']],
    ['calc(2 * (clamp(1px, 5vw, 2px)) / 3)', ['clamp(1px, 5vw, 2px)']],
    [
      'var(--a, clamp(1px, 5vw, 2px)) var(--b, clamp(1px, 5vw, 3px))',
      ['clamp(1px, 5vw, 2px)', 'clamp(1px, 5vw, 3px)'],
    ],
    [
      'clamp(clamp(1px, 2px, 3px), 5vw, 9px)',
      ['clamp(clamp(1px, 2px, 3px), 5vw, 9px)'],
    ],
  ])('reads each clamp in `%s`', (value, texts) => {
    expect(readTexts(value)).toEqual(texts);
  });

  it.each([
    '1rem',
    '1rem / clamp(1, 5vw, 2) serif',
    'calc(1rem + clamp(1px, 5vw, 2px))',
    'calc((clamp(1px, 5vw, 2px)) - 1px)',
    'max(1rem, clamp(1px, 5vw, 2px))',
    'my-clamp(1px, 5vw, 2px)',
    '"clamp(1px, 5vw, 2px)"',
    'clamp()',
    'clamp(1px, 5vw)',
    'clamp(1px, 5vw, 2px, 3px)',
    'clamp(1px, 5vw, 2px',
  ])('leaves out `%s`', (value) => {
    expect(readClamps(value)).toEqual([]);
  });

  it.each([
    ['16PX', '16px'],
    ['+1e1rem', '10rem'],
    ['50%', '50%'],
    ['/* note */ 1px', '1px'],
    ['0', 'calculated'],
    ['(1rem)', 'calculated'],
    ['1rem * 2', 'calculated'],
    ['MAX(1rem, calc(2px + (3px / 2)))', 'calculated'],
    ['calc(1rem * pow(1.25, 3))', 'calculated'],
    ['var(--a)', 'unknown'],
    ['calc(var(--a) * 2)', 'unknown'],
    ['(1rem * pi)', 'unknown'],
    ['rem(16)', 'unknown'],
    ['none', 'unknown'],
    ['$min', 'unknown'],
    ['@min', 'unknown'],
    ['', 'unknown'],
  ])('reads the bound `%s` as `%s`', (bound, expected) => {
    const [minClamp] = readClamps(`clamp(${bound}, 5vw, 1px)`);
    const [maxClamp] = readClamps(`clamp(1px, 5vw, ${bound})`);

    expect(toBoundText(minClamp?.min)).toBe(expected);
    expect(toBoundText(maxClamp?.max)).toBe(expected);
  });

  it.each([
    ['5vw', true],
    ['5DVMIN', true],
    ['1rem + 2svi', true],
    ['min(5vw, 2rem)', true],
    ['(1px + (2lvb))', true],
    ['var(--a, 5vh)', true],
    ['50%', false],
    ['5cqw', false],
    ['var(--5vw)', false],
    ['20px /* 5vw */', false],
  ])('reads whether `%s` uses a viewport unit', (preferred, isExpected) => {
    const [clamp] = readClamps(`clamp(1px, ${preferred}, 2px)`);

    expect(clamp?.hasViewportUnit).toBe(isExpected);
  });
});
