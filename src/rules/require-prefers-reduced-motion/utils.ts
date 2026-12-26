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
    case 'transition': {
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
    .map(({ end, start }) => ({ end, kind, messageArgs: [], start }));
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

  return getListedParts(decl)
    .filter(hasDuration)
    .map((parts) => ({ ...getRange(parts), kind, messageArgs: [] }));
}

function getTransitionParts(decl: Declaration): MotionPart[] {
  return getListedParts(decl)
    .filter(hasDuration)
    .flatMap((parts) => {
      const property = parts.find(isTransitionProperty);

      if (!property) {
        // An unknown part may name the property. Without one, it's `all`
        return parts.some(isUnknown)
          ? []
          : [
              {
                ...getRange(parts),
                kind: 'transition',
                messageArgs: ['all'],
              },
            ];
      }

      const { end, start } = property;
      const prop = getValueSource(decl).slice(start, end);

      return isSafeTransitionProperty(prop)
        ? []
        : [{ end, kind: 'transition', messageArgs: [prop], start }];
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
function hasDuration(parts: readonly ValuePart[]): boolean {
  const duration = parts.find((part) => isTime(part) || isUnknown(part));

  return duration?.kind === 'number' && duration.value > 0;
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
