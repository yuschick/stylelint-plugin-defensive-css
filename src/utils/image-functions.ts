/**
 * Functions that give an image from a file, in lowercase. An unquoted `url()`
 * is a single token to CSS, not a function.
 */
export const imageFunctions: ReadonlySet<string> = new Set([
  '-webkit-image-set',
  'image-set',
  'url',
]);

/** `linear-gradient` or `-webkit-radial-gradient`, but not `gradient-map` */
export const gradientPattern = /-gradient$/;
