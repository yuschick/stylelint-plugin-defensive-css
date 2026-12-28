/**
 * Functions that give a color from its channels, in lowercase, and take their
 * alpha after a `/` or as a fourth argument
 * https://drafts.csswg.org/css-color-4/#color-syntax
 */
export const colorFunctions: ReadonlySet<string> = new Set([
  'color',
  'hsl',
  'hsla',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'rgb',
  'rgba',
]);
