import type { FontFamily } from '@package-lib/css-values';

/**
 * Fonts installed on almost every system, in lowercase, since browsers match
 * family names in any letter case
 */
const webSafeFonts = new Set([
  'arial',
  'brush script mt',
  'courier new',
  'garamond',
  'georgia',
  'helvetica',
  'tahoma',
  'times new roman',
  'trebuchet ms',
  'verdana',
]);

/** https://drafts.csswg.org/css-fonts/#generic-font-families */
const genericFamilies = new Set([
  'cursive',
  'emoji',
  'fangsong',
  'fantasy',
  'math',
  'monospace',
  'sans-serif',
  'serif',
  'system-ui',
  'ui-monospace',
  'ui-rounded',
  'ui-sans-serif',
  'ui-serif',
]);

/**
 * Keywords that make the whole `font` shorthand a system font, such as `font:
 * caption`, so it has no family list. `-moz-` ones are Firefox's own.
 * https://drafts.csswg.org/css-fonts/#valdef-font-caption
 */
export const systemFontKeywords = new Set([
  '-moz-button',
  '-moz-desktop',
  '-moz-dialog',
  '-moz-document',
  '-moz-field',
  '-moz-info',
  '-moz-list',
  '-moz-pull-down-menu',
  '-moz-window',
  'caption',
  'icon',
  'menu',
  'message-box',
  'small-caption',
  'status-bar',
]);

/**
 * Whether a family renders when the others don't load: an unquoted generic
 * family, such as `sans-serif`, or a web-safe font, such as Arial, quoted or
 * not
 */
export function isFallback({ isKeyword, name }: FontFamily): boolean {
  const lowerName = name.toLowerCase();

  return (
    (isKeyword && genericFamilies.has(lowerName)) || webSafeFonts.has(lowerName)
  );
}
