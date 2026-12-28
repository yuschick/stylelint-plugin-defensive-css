import type { Declaration } from 'postcss';

import type { ValuePart } from '@package-lib/css-values';
import {
  findKeywords,
  findTransparentColor,
  getFunctions,
  getListItems,
  getValueParts,
} from '@package-lib/css-values';
import {
  authorColorFunctions,
  systemColors,
} from '@package-utils/forced-colors';
import { globalKeywords } from '@package-utils/global-keywords';
import { normalizeProperty, toUnprefixed } from '@package-utils/property';

/** What a background is painted with. An image is drawn over the color. */
export type BackgroundLayer = 'color' | 'image';

/** The layers each property sets, so a later one replaces them */
const backgroundLayers: ReadonlyMap<string, readonly BackgroundLayer[]> =
  new Map([
    ['background', ['color', 'image']],
    ['background-color', ['color']],
    ['background-image', ['image']],
  ]);

/** Keywords of the `background` shorthand that aren't a color, or are none */
const colorlessKeywords: ReadonlySet<string> = new Set([
  'auto',
  'border-area',
  'border-box',
  'bottom',
  'center',
  'contain',
  'content-box',
  'cover',
  'fixed',
  'left',
  'local',
  'no-repeat',
  'none',
  'padding-box',
  'repeat',
  'repeat-x',
  'repeat-y',
  'right',
  'round',
  'scroll',
  'space',
  'text',
  'top',
  'transparent',
]);

const urlFunctions: ReadonlySet<string> = new Set([
  '-webkit-image-set',
  'image-set',
  'url',
]);

const unknownFunctions: ReadonlySet<string> = new Set(['attr', 'env', 'var']);

/** `linear-gradient` or `-webkit-radial-gradient`, but not `gradient-map` */
const gradientPattern = /-gradient$/;

/** A variable or interpolation, such as `$color` or `#{$color}`, but not `#00f` */
const preprocessorPattern = /[$@]|#\{/;

/** What separates the words of a function's arguments, but not `-` */
const separatorPattern = /[\s,()/]+/;

/** The layers `decl` sets, or none when it isn't a background */
export function getSetLayers(decl: Declaration): readonly BackgroundLayer[] {
  return backgroundLayers.get(normalizeProperty(decl.prop)) ?? [];
}

interface Paint {
  isKept: boolean;
  layer: BackgroundLayer;
}

/**
 * The layers of `decl` that Forced Colors Mode replaces, or none when any part
 * of it stays visible, or may.
 * https://drafts.csswg.org/css-color-adjust/#forced-colors-properties
 */
export function getReplacedLayers(decl: Declaration): BackgroundLayer[] {
  const paints = getPaints(decl);

  return paints.some(({ isKept }) => isKept)
    ? []
    : paints.map(({ layer }) => layer);
}

/** Whether `decl` paints a background that Forced Colors Mode keeps, or may */
export function isKeptBackground(decl: Declaration): boolean {
  return getPaints(decl).some(({ isKept }) => isKept);
}

function getPaints(decl: Declaration): Paint[] {
  if (getSetLayers(decl).length === 0) {
    return [];
  }

  const items = getListItems(decl);

  if (
    items.length === 0 ||
    items.some(({ isUnknown }) => isUnknown) ||
    hasUnknownArgument(decl)
  ) {
    return [{ isKept: true, layer: 'color' }];
  }

  // An unquoted `url()` isn't a function, so its part doesn't say what it is
  if (items.some(({ functions }) => functions.includes('url'))) {
    return [{ isKept: true, layer: 'image' }];
  }

  const transparentColor = findTransparentColor(decl);

  return getValueParts(decl)
    .filter(({ start }) => start !== transparentColor?.start)
    .flatMap((part) => findPaint({ decl, part }) ?? []);
}

function hasUnknownArgument(decl: Declaration): boolean {
  return getFunctions(decl).some(
    ({ args, name }) =>
      unknownFunctions.has(name) ||
      (!urlFunctions.has(name) &&
        args.some((argument) => preprocessorPattern.test(argument))),
  );
}

interface FindPaintOptions {
  decl: Declaration;
  part: ValuePart;
}

function findPaint({ decl, part }: FindPaintOptions): Paint | undefined {
  if (part.kind === 'hash') {
    return { isKept: false, layer: 'color' };
  }

  if (part.kind === 'keyword') {
    return colorlessKeywords.has(part.keyword)
      ? undefined
      : {
          isKept:
            systemColors.has(part.keyword) || globalKeywords.has(part.keyword),
          layer: 'color',
        };
  }

  if (part.kind !== 'function') {
    return undefined;
  }

  if (gradientPattern.test(part.name)) {
    return { isKept: false, layer: 'image' };
  }

  // A system color for either color scheme is taken as deliberate
  if (part.name === 'light-dark') {
    return {
      isKept: getArgumentWords(decl).some((word) => systemColors.has(word)),
      layer: 'color',
    };
  }

  // Chromium replaces a mix even when it holds a system color
  return { isKept: !authorColorFunctions.has(part.name), layer: 'color' };
}

function getArgumentWords(decl: Declaration): string[] {
  return getFunctions(decl).flatMap(({ args }) =>
    args.flatMap((argument) => argument.toLowerCase().split(separatorPattern)),
  );
}

/**
 * Whether `decl` is a color made from `currentColor` or a system color, and no
 * gradient. Firefox keeps one in Forced Colors Mode, and Chromium does with
 * `forced-color-adjust: preserve-parent-color`.
 */
function isAdaptiveColor(decl: Declaration): boolean {
  const keywords = getValueParts(decl).flatMap((part) =>
    part.kind === 'keyword' ? part.keyword : [],
  );

  return (
    getReplacedLayers(decl).every((layer) => layer === 'color') &&
    [...keywords, ...getArgumentWords(decl)].some(
      (word) => word === 'currentcolor' || systemColors.has(word),
    )
  );
}

/** Whether `decl` sets the image of a mask, prefixed or not */
export function isMask(decl: Declaration): boolean {
  return ['mask', 'mask-image'].includes(
    toUnprefixed(normalizeProperty(decl.prop)),
  );
}

/** Whether `decl` is a mask in the shape of an image, not only of a gradient */
export function isImageMask(decl: Declaration): boolean {
  const items = isMask(decl) ? getListItems(decl) : [];

  return (
    items.some(({ functions }) =>
      functions.some((name) => urlFunctions.has(name)),
    ) &&
    !items.some(
      ({ functions, isUnknown }) =>
        isUnknown || functions.some((name) => unknownFunctions.has(name)),
    )
  );
}

export function isColorAdjust(decl: Declaration): boolean {
  return normalizeProperty(decl.prop) === 'forced-color-adjust';
}

interface IsColorAdjustOptOutOptions {
  /** A `forced-color-adjust` */
  decl: Declaration;
  /** The background it has to keep */
  trigger: Declaration;
}

/**
 * Whether `decl` keeps the colors of `trigger` in every browser, or may. With
 * `preserve-parent-color`, Firefox still replaces a color such as `blue`.
 * https://drafts.csswg.org/css-color-adjust/#forced-color-adjust-prop
 */
export function isColorAdjustOptOut({
  decl,
  trigger,
}: IsColorAdjustOptOutOptions): boolean {
  const [keyword] = findKeywords(decl) ?? [];

  if (keyword === 'preserve-parent-color') {
    return isAdaptiveColor(trigger);
  }

  return keyword !== 'auto' && keyword !== 'initial';
}
