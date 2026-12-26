import type { ListItem } from '@package-lib/css-values';

/** Functions that give an image with a size of its own, which can tile */
const imageFunctions = new Set(['-webkit-image-set', 'image-set', 'url']);

/** https://drafts.csswg.org/css-backgrounds/#typedef-repeat-style */
const repeatKeywords = new Set([
  'no-repeat',
  'repeat',
  'repeat-x',
  'repeat-y',
  'round',
  'space',
]);

/**
 * Whether a list item has an image that can tile: a `url()` or `image-set()`.
 * A gradient has no size of its own, so it fills the box unless sized smaller.
 */
export function hasImage({ functions }: ListItem): boolean {
  return functions.some((functionName) => imageFunctions.has(functionName));
}

function hasRepeat({ keywords }: ListItem): boolean {
  return keywords.some((keyword) => repeatKeywords.has(keyword));
}

/**
 * What a `background` or `mask` shorthand says about repeating its images,
 * from its layers.
 *
 * - `missing`: a layer with an image sets no repeat, such as the first layer
 *   of `url(a.png), url(b.png) no-repeat`
 * - `set`: no layer misses one, and some layer sets one or may, such as
 *   `url(a.png) var(--repeat)`
 * - `none`: no layer has an image or a repeat, such as `red`
 *
 * A layer the plugin can't read may hold its own repeat, but can't give one
 * to another layer.
 */
export type ShorthandRepeat = 'missing' | 'none' | 'set';

export function getShorthandRepeat(
  layers: readonly ListItem[],
): ShorthandRepeat {
  if (
    layers.some(
      (layer) => hasImage(layer) && !hasRepeat(layer) && !layer.isUnknown,
    )
  ) {
    return 'missing';
  }

  return layers.some((layer) => hasRepeat(layer) || layer.isUnknown)
    ? 'set'
    : 'none';
}
