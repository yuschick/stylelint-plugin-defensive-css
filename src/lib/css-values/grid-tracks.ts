import type {
  ComponentValue,
  FunctionNode,
} from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
  isWhiteSpaceOrCommentNode,
} from '@csstools/css-parser-algorithms';
import {
  isTokenNumber,
  isTokenNumeric,
  isTokenString,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getTopLevelValues } from './component-values';
import type { AreaLines } from './grid-areas';
import type { ValueRange } from './parts';
import {
  findDelimiter,
  findKeyword,
  getRange,
  isComma,
  withoutWhitespace,
} from './parts';

/**
 * Whether a track starts at a named line. It's `unknown` after something that
 * may end with a name, such as `var(--tracks)`.
 */
type StartLine = 'named' | 'unknown' | 'unnamed';

/** The size of one track, such as `1fr` or `minmax(0, 1fr)` */
interface GridTrack extends ValueRange {
  axis: 'columns' | 'rows';
  startLine: StartLine;
}

type Track = Omit<GridTrack, 'axis'>;

/**
 * Keywords that size a track. Any other, such as `none`, `subgrid` or
 * `inherit`, isn't a track.
 * https://drafts.csswg.org/css-grid/#track-sizing
 */
const trackKeywords = new Set(['auto', 'max-content', 'min-content']);

/** The keyword that makes an axis of `grid` implicit */
const autoFlowKeywords = new Set(['auto-flow']);

/** Functions that size exactly one track, whatever their arguments */
const trackFunctions = new Set([
  'calc',
  'clamp',
  'fit-content',
  'max',
  'min',
  'minmax',
]);

/** Counts that repeat a list as often as it fits */
const autoRepeatKeywords = new Set(['auto-fill', 'auto-fit']);

/** The copies of a `repeat()` that are read, far more than a layout names */
const maxCopies = 100;

/** Where a track list has been read to */
interface Position {
  line: StartLine;
  /** How many tracks came before, unless something unreadable did */
  trackIndex: number | undefined;
}

interface GetGridTracksOptions {
  /** The lines that grid areas name, from `getAreaLines()` */
  areaLines: AreaLines | 'unknown';
  decl: Declaration;
}

/**
 * Every track that `decl` sizes, in source order, for `grid-template-columns`,
 * `grid-template-rows` and the `grid` and `grid-template` shorthands.
 *
 * The tracks in `repeat()` are judged as if it were written out, so `2fr` in
 * `repeat(2, [a] 1fr 2fr)` is unnamed, and so is `1fr` in
 * `repeat(2, 1fr [a])`, because nothing names the first copy's line. Each is
 * given once. A row that follows an area string, as in `"head head" 40px`, is
 * named, because its area names the line, and so is any track whose line is in
 * `areaLines`.
 *
 * It leaves out what isn't an explicit track, such as `none`, `subgrid` and
 * the sizes beside `auto-flow`, and what it can't read, such as `var()`. A
 * shorthand without exactly one `/`, and a value that can't be parsed, give
 * nothing.
 * https://drafts.csswg.org/css-grid/#track-sizing
 *
 * @example
 * getGridTracks({ areaLines, decl }).some(
 *   ({ startLine }) => startLine === 'unnamed',
 * );
 */
export function getGridTracks({
  areaLines,
  decl,
}: GetGridTracksOptions): GridTrack[] {
  const parts = getTopLevelValues(decl);

  switch (decl.prop.toLowerCase()) {
    case 'grid-template-columns':
      return getAxisTracks({ areaLines, axis: 'columns', parts });
    case 'grid-template-rows':
      return getAxisTracks({ areaLines, axis: 'rows', parts });
    case 'grid':
    case 'grid-template':
      return getShorthandTracks({ areaLines, parts });
    default:
      return [];
  }
}

type GetShorthandTracksOptions = Omit<GetAxisTracksOptions, 'axis'>;

function getShorthandTracks({
  areaLines,
  parts,
}: GetShorthandTracksOptions): GridTrack[] {
  const slashIndex = parts.findIndex(isSlash);

  // More than one is arithmetic, such as SCSS `100% / 3`, so which one
  // separates the axes can't be known
  if (slashIndex === -1 || parts.findLastIndex(isSlash) !== slashIndex) {
    return [];
  }

  return [
    ...getAxisTracks({
      areaLines,
      axis: 'rows',
      parts: parts.slice(0, slashIndex),
    }),
    ...getAxisTracks({
      areaLines,
      axis: 'columns',
      parts: parts.slice(slashIndex + 1),
    }),
  ];
}

interface GetAxisTracksOptions {
  areaLines: AreaLines | 'unknown';
  axis: GridTrack['axis'];
  parts: ComponentValue[];
}

function getAxisTracks({
  areaLines,
  axis,
  parts,
}: GetAxisTracksOptions): GridTrack[] {
  // Sizes beside `auto-flow` are for implicit tracks, which can't have names
  if (parts.some((part) => hasKeyword({ keywords: autoFlowKeywords, part }))) {
    return [];
  }

  return readTracks({
    namedLines: areaLines === 'unknown' ? 'unknown' : areaLines[axis],
    parts,
    position: { line: 'unnamed', trackIndex: 0 },
  }).tracks.map((track) => ({ ...track, axis }));
}

interface ReadTracksOptions {
  /** The lines of this axis that grid areas name */
  namedLines: ReadonlySet<number> | 'unknown';
  parts: ComponentValue[];
  /** Where the first part is */
  position: Position;
}

interface TrackList {
  /** Where the last part ends */
  end: Position;
  tracks: Track[];
}

function readTracks({
  namedLines,
  parts,
  position,
}: ReadTracksOptions): TrackList {
  const tracks: Track[] = [];
  let end = position;
  let previousPart: ComponentValue | undefined;

  for (const part of withoutWhitespace(parts)) {
    if (isLineNames(part) || isAreaString(part)) {
      end = { ...end, line: 'named' };
    } else if (isRepeat(part)) {
      const repeated = readRepeat({
        namedLines,
        parts: part.value,
        position: end,
      });

      tracks.push(...repeated.tracks);
      ({ end } = repeated);
    } else if (
      isTrackSize(part) &&
      // Part of arithmetic, such as `*`, or of an SCSS variable, such as `$`
      findDelimiter(previousPart) === undefined
    ) {
      tracks.push({
        ...getRange(part),
        startLine: getStartLine({ namedLines, position: end }),
      });
      end = {
        line: 'unnamed',
        trackIndex:
          end.trackIndex === undefined ? undefined : end.trackIndex + 1,
      };
    } else {
      end = { line: 'unknown', trackIndex: undefined };
    }

    previousPart = part;
  }

  return { end, tracks };
}

// The line at a position, which an area may name when nothing else does
function getStartLine({
  namedLines,
  position: { line, trackIndex },
}: Omit<ReadTracksOptions, 'parts'>): StartLine {
  if (line !== 'unnamed') {
    return line;
  }

  if (namedLines === 'unknown') {
    return 'unknown';
  }

  if (trackIndex === undefined) {
    return namedLines.size > 0 ? 'unknown' : 'unnamed';
  }

  return namedLines.has(trackIndex) ? 'named' : 'unnamed';
}

function isRepeat(part: ComponentValue): part is FunctionNode {
  return isFunctionNode(part) && part.getName().toLowerCase() === 'repeat';
}

function readRepeat({
  namedLines,
  parts,
  position,
}: ReadTracksOptions): TrackList {
  const commaIndex = parts.findIndex(isComma);

  // CSS doesn't allow `repeat()` inside `repeat()`, and reading every copy of
  // every level would take 100 times longer for each one
  if (commaIndex === -1 || parts.some(isRepeat)) {
    return { end: { line: 'unknown', trackIndex: undefined }, tracks: [] };
  }

  const count = getRepeatCount(parts.slice(0, commaIndex));
  const repeatedParts = parts.slice(commaIndex + 1);
  let { end, tracks } = readTracks({
    namedLines,
    parts: repeatedParts,
    position,
  });

  // Every later copy starts at the line the one before it ends with
  for (let copy = 2; copy <= Math.min(count.copies, maxCopies); copy += 1) {
    const nextCopy = readTracks({
      namedLines,
      parts: repeatedParts,
      position: count.isExact ? end : { ...end, trackIndex: undefined },
    });

    // Each copy has the same tracks in the same order
    tracks = tracks.map((track, index) => ({
      ...track,
      startLine: getLeastNamed([
        track.startLine,
        nextCopy.tracks[index]?.startLine,
      ]),
    }));
    ({ end } = nextCopy);
  }

  return {
    end:
      count.isExact && count.copies <= maxCopies
        ? end
        : { ...end, trackIndex: undefined },
    tracks,
  };
}

// A track in `repeat()` is given once, so one unnamed copy makes it unnamed
function getLeastNamed(startLines: (StartLine | undefined)[]): StartLine {
  if (startLines.includes('unnamed')) {
    return 'unnamed';
  }

  return startLines.includes('unknown') ? 'unknown' : 'named';
}

interface RepeatCount {
  /** The copies known to exist */
  copies: number;
  /** Whether there are no more, unlike `auto-fill` or `var(--count)` */
  isExact: boolean;
}

function getRepeatCount(count: ComponentValue[]): RepeatCount {
  for (const part of count) {
    // As many as fit, which is judged as at least two
    if (hasKeyword({ keywords: autoRepeatKeywords, part })) {
      return { copies: 2, isExact: false };
    }

    if (isTokenNode(part) && isTokenNumber(part.value)) {
      return { copies: part.value[4].value, isExact: true };
    }
  }

  return { copies: 1, isExact: false };
}

// Names such as `[start]`, but not an empty `[]`, which names nothing
function isLineNames(part: ComponentValue): boolean {
  return (
    isSimpleBlockNode(part) &&
    part.startToken[1] === '[' &&
    !part.value.every(isWhiteSpaceOrCommentNode)
  );
}

function isAreaString(part: ComponentValue): boolean {
  return isTokenNode(part) && isTokenString(part.value);
}

function isTrackSize(part: ComponentValue): boolean {
  if (isFunctionNode(part)) {
    return trackFunctions.has(part.getName().toLowerCase());
  }

  return (
    hasKeyword({ keywords: trackKeywords, part }) ||
    (isTokenNode(part) && isTokenNumeric(part.value))
  );
}

function isSlash(part: ComponentValue): boolean {
  return findDelimiter(part) === '/';
}

interface HasKeywordOptions {
  keywords: ReadonlySet<string>;
  part: ComponentValue;
}

function hasKeyword({ keywords, part }: HasKeywordOptions): boolean {
  const keyword = findKeyword(part);

  return keyword !== undefined && keywords.has(keyword);
}
