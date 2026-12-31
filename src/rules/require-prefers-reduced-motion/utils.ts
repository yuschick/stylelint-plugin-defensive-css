import type { AtRule, Declaration, Root } from 'postcss';

import {
  isAtRule,
  isStandardSyntaxDeclaration,
} from '@package-lib/css-context';
import type { ValuePart, ValueRange } from '@package-lib/css-values';
import {
  findKeywords,
  getListedParts,
  getValueParts,
  getValueSource,
} from '@package-lib/css-values';
import { globalKeywords } from '@package-utils/global-keywords';
import { normalizeProperty, toUnprefixed } from '@package-utils/property';

import type { messages } from './meta';

/** The part of a value that causes motion */
export interface MotionPart extends ValueRange {
  /**
   * Its place in the value's list, which pairs a transition's property with
   * its duration
   */
  index: number;
  kind: keyof typeof messages;
  /** What a `transition` moves, as written, for its message */
  messageArgs: string[];
}

/**
 * Every part of the value of `decl` that causes motion, or none when it's safe
 * or can't be read. `navigation` is judged as the `@view-transition`
 * descriptor.
 *
 * A property of a `transition` or `transition-property` moves only with a
 * duration, which another declaration may set, so it's given either way. So is
 * each timeline of an `animation-timeline`, which moves only with keyframes that
 * do.
 */
export function getMotionParts(decl: Declaration): MotionPart[] {
  switch (normalizeProperty(decl.prop)) {
    case 'animation':
    case 'animation-duration': {
      return getAnimationParts(decl);
    }
    case 'animation-timeline': {
      return getTimelineParts(decl);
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

// `scroll()`, `view()` or a named timeline such as `--gallery`
function getTimelineParts(decl: Declaration): MotionPart[] {
  return getListedParts(decl).flatMap((parts, index): MotionPart[] =>
    parts.some(isScrollTimeline)
      ? [
          {
            ...getRange(parts),
            index,
            kind: 'scrollAnimation',
            messageArgs: [],
          },
        ]
      : [],
  );
}

function isScrollTimeline(part: ValuePart): boolean {
  return part.kind === 'function'
    ? part.name === 'scroll' || part.name === 'view'
    : part.kind === 'keyword' && part.keyword.startsWith('--');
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

/** The `@keyframes` in a file, in source order, by their names */
export type Keyframes = ReadonlyMap<string, readonly AtRule[]>;

const isKeyframesAtRule = isAtRule('keyframes');

/** Groups every `@keyframes` in `root` by its name */
export function groupKeyframes(root: Root): Keyframes {
  const groups = new Map<string, AtRule[]>();

  root.walkAtRules((atRule) => {
    if (!isKeyframesAtRule(atRule)) {
      return;
    }

    const keyframesName = atRule.params.trim();

    groups.set(keyframesName, [...(groups.get(keyframesName) ?? []), atRule]);
  });

  return groups;
}

/**
 * Whether `keyframesAtRule` changes something that moves, rather than only a
 * color or `opacity`. A declaration only a preprocessor reads is unknown.
 */
export function isMovingKeyframes(keyframesAtRule: AtRule): boolean {
  const movingDecls: Declaration[] = [];

  keyframesAtRule.walkDecls((decl) => {
    if (isStandardSyntaxDeclaration(decl) && !isSafeKeyframeProperty(decl)) {
      movingDecls.push(decl);
    }
  });

  return movingDecls.length > 0;
}

// `animation-timing-function` sets the easing until the next keyframe
function isSafeKeyframeProperty({ prop }: Declaration): boolean {
  return /^animation-/i.test(prop) || isSafeTransitionProperty(prop);
}

interface GetScrolledAnimationsOptions {
  /** The timeline's place in the value of `timelineDecl` */
  index: number;
  keyframes: Keyframes;
  /** An `animation` or `animation-name` */
  nameDecl: Declaration;
  timelineDecl: Declaration;
}

/** An animation that a timeline plays */
export interface ScrolledAnimation {
  /** Its place in the value that names it */
  index: number;
  /** Every `@keyframes` with its name */
  keyframesAtRules: readonly AtRule[];
}

/**
 * Each animation of `nameDecl` that one timeline of `timelineDecl` plays. The
 * two lists pair up in order, and a shorter list of timelines repeats. Without
 * its keyframes in the file, an animation is unknown and left out.
 * https://drafts.csswg.org/css-animations-2/#animation-timeline
 */
export function getScrolledAnimations({
  index,
  keyframes,
  nameDecl,
  timelineDecl,
}: GetScrolledAnimationsOptions): ScrolledAnimation[] {
  const items = getListedParts(nameDecl);
  const timelines = getListedParts(timelineDecl);
  const source = getValueSource(nameDecl);
  // An unknown part may be several items, so the ones after it can't be paired
  const isPairable =
    timelines.length === 1 ||
    ![...items, ...timelines].some((parts) =>
      parts.some((part) => part.kind === 'function' && part.name === 'var'),
    );

  if (!isPairable) {
    return [];
  }

  return items.flatMap((parts, itemIndex) => {
    const keyframesAtRules = parts
      .filter((part) => part.kind === 'keyword')
      .flatMap(
        ({ end, start }) => keyframes.get(source.slice(start, end)) ?? [],
      );

    return itemIndex % timelines.length === index &&
      keyframesAtRules.length > 0 &&
      isPlayedByScrolling(parts)
      ? [{ index: itemIndex, keyframesAtRules }]
      : [];
  });
}

// Scrolling stretches any duration over the whole timeline, even `0.01ms`, and
// needs none. Only one of zero plays nothing.
function isPlayedByScrolling(parts: readonly ValuePart[]): boolean {
  const duration = findDuration(parts);

  return duration !== undefined && (duration > 0 || !parts.some(isTime));
}

/** Whether an `animation-duration` stops every animation that scrolling plays */
export function isScrollStop(decl: Declaration): boolean {
  return (
    normalizeProperty(decl.prop) === 'animation-duration' &&
    !getListedParts(decl).some(isPlayedByScrolling)
  );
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

/** The style of a line, such as `border-top-style`, which switches at once */
const lineStylePropertyPattern =
  /^(?:border(?:-.+)?|column-rule|outline|text-decoration)-style$/;

/** Properties whose change moves nothing, besides colors and line styles */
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
function isSafeTransitionProperty(prop: string): boolean {
  const unprefixed = toUnprefixed(normalizeProperty(prop));

  return (
    prop.startsWith('--') ||
    colorPropertyPattern.test(unprefixed) ||
    lineStylePropertyPattern.test(unprefixed) ||
    safeTransitionProperties.has(unprefixed)
  );
}
