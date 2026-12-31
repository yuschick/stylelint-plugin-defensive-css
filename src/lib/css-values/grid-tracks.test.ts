import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getAreaLines } from './grid-areas';
import { getGridTracks } from './grid-tracks';
import { getValueSource } from './source';

interface ReadTracksOptions {
  areas?: string;
  prop?: string;
  value: string;
}

// Each track as `axis startLine text`, such as `columns named 1fr`
function readTracks({
  areas,
  prop = 'grid-template-columns',
  value,
}: ReadTracksOptions): string[] {
  const decl = postcss.decl({ prop, value });

  const areaLines = getAreaLines(
    areas === undefined
      ? []
      : [postcss.decl({ prop: 'grid-template-areas', value: areas })],
  );

  return getGridTracks({ areaLines, decl }).map(
    ({ axis, end, start, startLine }) =>
      `${axis} ${startLine} ${getValueSource(decl).slice(start, end)}`,
  );
}

describe('getGridTracks', () => {
  it.each([
    ['1fr', ['unnamed 1fr']],
    ['[a] 1fr 2fr', ['named 1fr', 'unnamed 2fr']],
    ['[a]1fr[b]2fr', ['named 1fr', 'named 2fr']],
    ['[a]\n\t1fr\n\t[b]\n\t2fr', ['named 1fr', 'named 2fr']],
    ['[a] [b] 1fr', ['named 1fr']],
    ['[a] /* note */ 1fr', ['named 1fr']],
    ['[auto-fill] AUTO', ['named AUTO']],
    [
      '0 50% min-content max-content',
      [
        'unnamed 0',
        'unnamed 50%',
        'unnamed min-content',
        'unnamed max-content',
      ],
    ],
    [
      'minmax(0, 1fr) FIT-CONTENT(1px) calc(1px + 1em)',
      [
        'unnamed minmax(0, 1fr)',
        'unnamed FIT-CONTENT(1px)',
        'unnamed calc(1px + 1em)',
      ],
    ],
    ['/* [a] */ 1fr', ['unnamed 1fr']],
  ])('reads the tracks of `%s`', (value, tracks) => {
    expect(readTracks({ value })).toEqual(
      tracks.map((track) => `columns ${track}`),
    );
  });

  it.each([
    ['repeat(3, 1fr)', ['unnamed 1fr']],
    ['[a] repeat(3, 1fr)', ['unnamed 1fr']],
    ['[a] repeat(auto-fill, 1fr)', ['unnamed 1fr']],
    ['[a] repeat(AUTO-FIT, 1fr)', ['unnamed 1fr']],
    ['[a] repeat(1, 1fr)', ['named 1fr']],
    ['[a] repeat(var(--count), 1fr)', ['named 1fr']],
    ['repeat(2, [a] 1fr 2fr)', ['named 1fr', 'unnamed 2fr']],
    ['repeat(2, 1fr [a])', ['unnamed 1fr']],
    ['[a] repeat(2, 1fr [b]) 2fr', ['named 1fr', 'named 2fr']],
    ['repeat(2, [a] 1fr) 2fr', ['named 1fr', 'unnamed 2fr']],
    ['repeat(1fr) 2fr', ['unknown 2fr']],
  ])('judges `%s` as if it were written out', (value, tracks) => {
    expect(readTracks({ value })).toEqual(
      tracks.map((track) => `columns ${track}`),
    );
  });

  it.each([
    [
      '1fr var(--tracks) 2fr 3fr',
      ['unnamed 1fr', 'unknown 2fr', 'unnamed 3fr'],
    ],
    ['1fr $auto 2fr', ['unnamed 1fr', 'unknown 2fr']],
    ['[a] $auto', []],
    ['[a] 100px * 2 1fr', ['named 100px', 'unknown 1fr']],
    ['[a] @size 1fr', ['unknown 1fr']],
    ['[a] tracks(2) 1fr', ['unknown 1fr']],
  ])(
    'keeps what follows an unreadable part of `%s` unknown',
    (value, tracks) => {
      expect(readTracks({ value })).toEqual(
        tracks.map((track) => `columns ${track}`),
      );
    },
  );

  it.each([
    ['none'],
    ['inherit'],
    ['masonry'],
    ['var(--columns)'],
    ['subgrid [a] repeat(2, [b])'],
    ['1fr ('],
  ])('gives nothing for `%s`', (value) => {
    expect(readTracks({ value })).toEqual([]);
  });

  it.each([
    ['1fr / [a] 2fr', ['rows unnamed 1fr', 'columns named 2fr']],
    ['none / 1fr', ['columns unnamed 1fr']],
    ['auto-flow dense 1fr 2fr / [a] 3fr', ['columns named 3fr']],
    ['[a] 1fr / dense AUTO-FLOW 2fr', ['rows named 1fr']],
    [
      '"a a" 1px [b] "c d" 2px / 1fr 2fr',
      [
        'rows named 1px',
        'rows named 2px',
        'columns unnamed 1fr',
        'columns unnamed 2fr',
      ],
    ],
    ['1fr', []],
    ['"a" 1fr', []],
    ['100% / 3 / 1fr', []],
  ])('reads each axis of the shorthand `%s`', (value, tracks) => {
    expect(readTracks({ prop: 'grid', value })).toEqual(tracks);
    expect(readTracks({ prop: 'GRID-TEMPLATE', value })).toEqual(tracks);
  });

  it.each([
    ['"a b"', '1fr 2fr 3fr', ['named 1fr', 'named 2fr', 'unnamed 3fr']],
    ['"a a"', '1fr 2fr', ['named 1fr', 'unnamed 2fr']],
    ['"a a" "b c"', '1fr 2fr', ['named 1fr', 'named 2fr']],
    ['". a"', '1fr 2fr', ['unnamed 1fr', 'named 2fr']],
    ['"a b"', 'repeat(2, 1fr)', ['named 1fr']],
    ['"a b"', 'repeat(3, 1fr)', ['unnamed 1fr']],
    ['"a b c"', 'repeat(2, 1fr) 2fr', ['named 1fr', 'named 2fr']],
    ['"a b"', 'repeat(auto-fill, 1px)', ['unknown 1px']],
    ['"a b"', 'repeat(101, 1px) 2px', ['unnamed 1px', 'unknown 2px']],
    ['"a b"', 'repeat(var(--count), 1fr) 2fr', ['named 1fr', 'unknown 2fr']],
    [
      '"a b c"',
      '1fr var(--b) 2fr 3fr',
      ['named 1fr', 'unknown 2fr', 'unknown 3fr'],
    ],
    ['var(--areas)', '1fr', ['unknown 1fr']],
    ['none', '1fr', ['unnamed 1fr']],
  ])('reads lines named by the areas `%s` in `%s`', (areas, value, tracks) => {
    expect(readTracks({ areas, value })).toEqual(
      tracks.map((track) => `columns ${track}`),
    );
  });

  // Reading every copy of every level takes 100 times longer per level
  it.each([
    ['repeat(2, repeat(2, 1fr))', []],
    ['repeat(2, 1fr repeat(2, 2fr)) 3fr', ['columns unknown 3fr']],
    [`${'repeat(100, '.repeat(8)}1fr${')'.repeat(8)}`, []],
  ])('does not read `repeat()` inside `repeat()` in `%s`', (value, tracks) => {
    expect(readTracks({ value })).toEqual(tracks);
  });

  it('reads the rows of `grid-template-rows`', () => {
    expect(readTracks({ prop: 'Grid-Template-Rows', value: '1fr' })).toEqual([
      'rows unnamed 1fr',
    ]);
  });

  it('gives nothing for another property', () => {
    expect(readTracks({ prop: 'grid-auto-columns', value: '1fr' })).toEqual([]);
  });
});
