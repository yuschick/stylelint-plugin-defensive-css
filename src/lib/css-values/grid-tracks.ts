import type {
  ComponentValue,
  FunctionNode,
} from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
  isWhiteSpaceOrCommentNode,
  sourceIndices,
} from '@csstools/css-parser-algorithms';
import {
  isTokenComma,
  isTokenDelim,
  isTokenIdent,
  isTokenNumber,
  isTokenNumeric,
  isTokenString,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';

/**
 * Whether a track starts at a named line. It's `unknown` after something that
 * may end with a name, such as `var(--tracks)`.
 */
export type StartLine = 'named' | 'unknown' | 'unnamed';

/** The size of one track, such as `1fr` or `minmax(0, 1fr)` */
export interface GridTrack {
  axis: 'columns' | 'rows';
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /** The start in `getValueSource()` */
  start: number;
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

/**
 * Every track that `decl` sizes, in source order, for `grid-template-columns`,
 * `grid-template-rows` and the `grid` and `grid-template` shorthands.
 *
 * The tracks in `repeat()` are judged as if it were written out, so `2fr` in
 * `repeat(2, [a] 1fr 2fr)` is unnamed, and so is `1fr` in
 * `repeat(2, 1fr [a])`, because nothing names the first copy's line. Each is
 * given once. A row that follows an area string, as in `"head head" 40px`, is
 * named, because its area names the line.
 *
 * It leaves out what isn't an explicit track, such as `none`, `subgrid` and
 * the sizes beside `auto-flow`, and what it can't read, such as `var()`. A
 * shorthand without exactly one `/`, and a value that can't be parsed, give
 * nothing.
 * https://drafts.csswg.org/css-grid/#track-sizing
 *
 * @example
 * getGridTracks(decl).some(({ startLine }) => startLine === 'unnamed');
 */
export function getGridTracks(decl: Declaration): GridTrack[] {
  const parts = getComponentValues(decl)
    .filter(({ containers }) => containers.length === 0)
    .map(({ componentValue }) => componentValue);

  switch (decl.prop.toLowerCase()) {
    case 'grid-template-columns':
      return getAxisTracks({ axis: 'columns', parts });
    case 'grid-template-rows':
      return getAxisTracks({ axis: 'rows', parts });
    case 'grid':
    case 'grid-template':
      return getShorthandTracks(parts);
    default:
      return [];
  }
}

function getShorthandTracks(parts: ComponentValue[]): GridTrack[] {
  const slashIndex = parts.findIndex(isSlash);

  // More than one is arithmetic, such as SCSS `100% / 3`, so which one
  // separates the axes can't be known
  if (slashIndex === -1 || parts.findLastIndex(isSlash) !== slashIndex) {
    return [];
  }

  return [
    ...getAxisTracks({ axis: 'rows', parts: parts.slice(0, slashIndex) }),
    ...getAxisTracks({ axis: 'columns', parts: parts.slice(slashIndex + 1) }),
  ];
}

interface GetAxisTracksOptions {
  axis: GridTrack['axis'];
  parts: ComponentValue[];
}

function getAxisTracks({ axis, parts }: GetAxisTracksOptions): GridTrack[] {
  // Sizes beside `auto-flow` are for implicit tracks, which can't have names
  if (parts.some((part) => hasKeyword({ keywords: autoFlowKeywords, part }))) {
    return [];
  }

  return readTracks({ parts, startLine: 'unnamed' }).tracks.map((track) => ({
    ...track,
    axis,
  }));
}

interface ReadTracksOptions {
  parts: ComponentValue[];
  /** The line before the first part */
  startLine: StartLine;
}

interface TrackList {
  /** The line after the last part */
  endLine: StartLine;
  tracks: Track[];
}

function readTracks({ parts, startLine }: ReadTracksOptions): TrackList {
  const tracks: Track[] = [];
  let endLine = startLine;
  let previousPart: ComponentValue | undefined;

  for (const part of parts) {
    if (isWhiteSpaceOrCommentNode(part)) {
      continue;
    }

    if (isLineNames(part) || isAreaString(part)) {
      endLine = 'named';
    } else if (isRepeat(part)) {
      const repeated = readRepeat({ parts: part.value, startLine: endLine });

      tracks.push(...repeated.tracks);
      ({ endLine } = repeated);
    } else if (isTrackSize(part) && !isDelimiter(previousPart)) {
      const [start, lastIndex] = sourceIndices(part);

      tracks.push({ end: lastIndex + 1, start, startLine: endLine });
      endLine = 'unnamed';
    } else {
      endLine = 'unknown';
    }

    previousPart = part;
  }

  return { endLine, tracks };
}

function isRepeat(part: ComponentValue): part is FunctionNode {
  return isFunctionNode(part) && part.getName().toLowerCase() === 'repeat';
}

function readRepeat({ parts, startLine }: ReadTracksOptions): TrackList {
  const commaIndex = parts.findIndex(
    (part) => isTokenNode(part) && isTokenComma(part.value),
  );

  if (commaIndex === -1) {
    return { endLine: 'unknown', tracks: [] };
  }

  const repeatedParts = parts.slice(commaIndex + 1);
  const firstCopy = readTracks({ parts: repeatedParts, startLine });

  // Every later copy starts at the line the one before it ends with, so an
  // unnamed one there leaves the first track unnamed in those copies
  if (
    firstCopy.endLine === 'unnamed' &&
    isRepeated(parts.slice(0, commaIndex))
  ) {
    return readTracks({ parts: repeatedParts, startLine: 'unnamed' });
  }

  return firstCopy;
}

// Whether a count is known to repeat, unlike `1` or `var(--count)`
function isRepeated(count: ComponentValue[]): boolean {
  return count.some(
    (part) =>
      hasKeyword({ keywords: autoRepeatKeywords, part }) ||
      (isTokenNode(part) &&
        isTokenNumber(part.value) &&
        part.value[4].value > 1),
  );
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

// Part of arithmetic, such as `*`, or of an SCSS variable, such as `$`
function isDelimiter(part: ComponentValue | undefined): boolean {
  return isTokenNode(part) && isTokenDelim(part.value);
}

function isSlash(part: ComponentValue): boolean {
  return (
    isTokenNode(part) && isTokenDelim(part.value) && part.value[4].value === '/'
  );
}

interface HasKeywordOptions {
  keywords: ReadonlySet<string>;
  part: ComponentValue;
}

function hasKeyword({ keywords, part }: HasKeywordOptions): boolean {
  return (
    isTokenNode(part) &&
    isTokenIdent(part.value) &&
    keywords.has(part.value[4].value.toLowerCase())
  );
}
