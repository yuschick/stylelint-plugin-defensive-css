import type { Declaration } from 'postcss';

import type { ValuePart } from '@package-lib/css-values';
import {
  findKeywords,
  getListedParts,
  getValueParts,
  getValueSource,
} from '@package-lib/css-values';
import { globalKeywords } from '@package-utils/css';
import { normalizeProperty } from '@package-utils/property';

import type { messages } from './meta';

/** The part of a value that causes motion */
export interface MotionPart {
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /**
   * Its place in the value's list, which pairs a transition's property with
   * its duration
   */
  index: number;
  kind: keyof typeof messages;
  /** What a `transition` moves, as written, for its message */
  messageArgs: string[];
  /** The start in `getValueSource()` */
  start: number;
}

/**
 * Every part of the value of `decl` that causes motion, or none when it's safe
 * or can't be read. `navigation` is judged as the `@view-transition`
 * descriptor.
 *
 * A property of a `transition` or `transition-property` moves only with a
 * duration, which another declaration may set, so it's given either way.
 */
export function getMotionParts(decl: Declaration): MotionPart[] {
  switch (normalizeProperty(decl.prop)) {
    case 'animation':
    case 'animation-duration': {
      return getAnimationParts(decl);
    }
    case 'background':
    case 'background-attachment': {
      return getKeywordParts({
        decl,
        keyword: 'fixed',
        kind: 'backgroundAttachment',
      });
    }
    case 'navigation': {
      return getKeywordParts({ decl, keyword: 'auto', kind: 'viewTransition' });
    }
    case 'scroll-behavior': {
      return getKeywordParts({
        decl,
        keyword: 'smooth',
        kind: 'scrollBehavior',
      });
    }
    case 'transition':
    case 'transition-property': {
      return getTransitionParts(decl);
    }
    case 'view-transition-name': {
      return getTransitionNameParts(decl);
    }
    default: {
      return [];
    }
  }
}

interface GetKeywordPartsOptions {
  decl: Declaration;
  keyword: string;
  kind: MotionPart['kind'];
}

function getKeywordParts({
  decl,
  keyword,
  kind,
}: GetKeywordPartsOptions): MotionPart[] {
  return getValueParts(decl)
    .filter((part) => part.kind === 'keyword' && part.keyword === keyword)
    .map(({ end, start }, index) => ({
      end,
      index,
      kind,
      messageArgs: [],
      start,
    }));
}

const unnamedKeywords = new Set(['none', ...globalKeywords]);

// Any name takes part in a view transition, `auto` and `match-element` included
function getTransitionNameParts(decl: Declaration): MotionPart[] {
  const keywords = findKeywords(decl) ?? [];

  if (keywords.some((keyword) => unnamedKeywords.has(keyword))) {
    return [];
  }

  return keywords.flatMap((keyword) =>
    getKeywordParts({ decl, keyword, kind: 'viewTransition' }),
  );
}

function getAnimationParts(decl: Declaration): MotionPart[] {
  const kind =
    normalizeProperty(decl.prop) === 'animation'
      ? 'animation'
      : 'animationDuration';

  return getListedParts(decl).flatMap((parts, index) =>
    isPerceptible(findDuration(parts))
      ? [{ ...getRange(parts), index, kind, messageArgs: [] }]
      : [],
  );
}

function getTransitionParts(decl: Declaration): MotionPart[] {
  return getListedParts(decl).flatMap((parts, index): MotionPart[] => {
    const property = parts.find(isTransitionProperty);

    if (!property) {
      // An unknown part may name the property. Without one, it's `all`
      return parts.some(isUnknown)
        ? []
        : [
            {
              ...getRange(parts),
              index,
              kind: 'transition',
              messageArgs: ['all'],
            },
          ];
    }

    const { end, start } = property;
    const prop = getValueSource(decl).slice(start, end);

    return isSafeTransitionProperty(prop)
      ? []
      : [{ end, index, kind: 'transition', messageArgs: [prop], start }];
  });
}

/** https://drafts.csswg.org/css-easing/#easing-functions */
const easingFunctions = new Set(['cubic-bezier', 'linear', 'steps']);

/** Keywords of a `transition` that aren't its property */
const transitionKeywords = new Set([
  'allow-discrete',
  'ease',
  'ease-in',
  'ease-in-out',
  'ease-out',
  'linear',
  'normal',
  'step-end',
  'step-start',
]);

function isTransitionProperty(part: ValuePart): boolean {
  return part.kind === 'keyword' && !transitionKeywords.has(part.keyword);
}

function isUnknown(part: ValuePart): boolean {
  return (
    part.kind === 'unknown' ||
    (part.kind === 'function' && !easingFunctions.has(part.name))
  );
}

function isTime(part: ValuePart): boolean {
  return part.kind === 'number' && (part.unit === 's' || part.unit === 'ms');
}

// The first time is the duration and the second is the delay, so a time after
// an unknown part, as in `transform var(--duration) 1s`, may be only a delay
// https://drafts.csswg.org/css-transitions/#transition-shorthand-property
function findDuration(parts: readonly ValuePart[]): number | undefined {
  const duration = parts.find((part) => isTime(part) || isUnknown(part));

  if (!duration) {
    return 0;
  }

  return duration.kind === 'number'
    ? duration.value * (duration.unit === 's' ? 1000 : 1)
    : undefined;
}

// Up to 1ms, resets such as `animation-duration: 0.01ms` turn motion off while
// still firing its events
function isPerceptible(milliseconds: number | undefined): boolean {
  return milliseconds !== undefined && milliseconds > 1;
}

interface HasTransitionDurationOptions {
  /** A `transition` or `transition-duration` */
  decl: Declaration;
  /** The property's place in the value of `propertyDecl` */
  index: number;
  /** The declaration that names the property */
  propertyDecl: Declaration;
}

/**
 * Whether `decl` gives a duration to one property of `propertyDecl`. The two
 * lists pair up in order, and a shorter list of durations repeats. An unknown
 * part may be several items, so the ones after it can't be paired.
 * https://drafts.csswg.org/css-transitions/#transition-duration-property
 */
export function hasTransitionDuration({
  decl,
  index,
  propertyDecl,
}: HasTransitionDurationOptions): boolean {
  const items = getListedParts(decl);
  const durations = items.map(findDuration);

  if (decl === propertyDecl || durations.length === 1) {
    return isPerceptible(durations[index % durations.length]);
  }

  const isPairable = ![...items, ...getListedParts(propertyDecl)].some(
    (parts) => parts.some(isUnknown),
  );

  return isPairable && isPerceptible(durations[index % durations.length]);
}

/**
 * Whether an `animation-name` or `animation-play-state` stops every animation
 */
export function isAnimationStop(decl: Declaration): boolean {
  const stopKeyword = {
    'animation-name': 'none',
    'animation-play-state': 'paused',
  }[normalizeProperty(decl.prop)];
  const items = getListedParts(decl);

  return (
    stopKeyword !== undefined &&
    items.length > 0 &&
    items.every((parts) =>
      parts.every(
        (part) => part.kind === 'keyword' && part.keyword === stopKeyword,
      ),
    )
  );
}

function getRange(
  parts: readonly ValuePart[],
): Pick<MotionPart, 'end' | 'start'> {
  return {
    end: Math.max(...parts.map(({ end }) => end)),
    start: Math.min(...parts.map(({ start }) => start)),
  };
}

/** A color property, such as `color` or `border-top-color`, but not `colors` */
const colorPropertyPattern = /^(?:.+-)?color$/;

/** A vendor prefix, such as in `-webkit-filter`, but not in `--webkit` */
const vendorPrefixPattern = /^-(?:moz|ms|o|webkit)-/;

/** Properties whose change moves nothing, besides colors */
const safeTransitionProperties = new Set([
  // Taken from elsewhere, so unknown
  ...globalKeywords,
  'backdrop-filter',
  // Switches at once, however long the transition
  'content-visibility',
  'display',
  'fill',
  'filter',
  'mix-blend-mode',
  'none',
  'opacity',
  'overlay',
  'stroke',
  'visibility',
]);

/**
 * Whether changing `prop` over time moves nothing. A custom property is
 * safe too, because the plugin can't tell what it drives.
 */
export function isSafeTransitionProperty(prop: string): boolean {
  const unprefixed = normalizeProperty(prop).replace(vendorPrefixPattern, '');

  return (
    prop.startsWith('--') ||
    colorPropertyPattern.test(unprefixed) ||
    safeTransitionProperties.has(unprefixed)
  );
}
