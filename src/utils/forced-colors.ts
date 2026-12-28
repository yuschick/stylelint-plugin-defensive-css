import { colorFunctions } from './color-functions';

/**
 * Functions that give a color of the author's own, which Forced Colors Mode
 * may replace even when it holds a system color
 * https://drafts.csswg.org/css-color-5/
 */
export const authorColorFunctions: ReadonlySet<string> = new Set([
  ...colorFunctions,
  'color-mix',
  'contrast-color',
]);

/**
 * The system colors, in lowercase, which Forced Colors Mode keeps. The
 * deprecated names are system colors too.
 * https://drafts.csswg.org/css-color/#css-system-colors
 */
export const systemColors: ReadonlySet<string> = new Set([
  'accentcolor',
  'accentcolortext',
  'activeborder',
  'activecaption',
  'activetext',
  'appworkspace',
  'background',
  'buttonborder',
  'buttonface',
  'buttonhighlight',
  'buttonshadow',
  'buttontext',
  'canvas',
  'canvastext',
  'captiontext',
  'field',
  'fieldtext',
  'graytext',
  'highlight',
  'highlighttext',
  'inactiveborder',
  'inactivecaption',
  'inactivecaptiontext',
  'infobackground',
  'infotext',
  'linktext',
  'mark',
  'marktext',
  'menu',
  'menutext',
  'scrollbar',
  'selecteditem',
  'selecteditemtext',
  'threeddarkshadow',
  'threedface',
  'threedhighlight',
  'threedlightshadow',
  'threedshadow',
  'visitedtext',
  'window',
  'windowframe',
  'windowtext',
]);
