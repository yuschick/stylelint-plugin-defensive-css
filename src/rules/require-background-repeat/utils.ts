export function hasUrlValue(value: string) {
  return value.includes('url(');
}

export function findShorthandRepeat(value: string) {
  // Check if shorthand includes repeat value (no-repeat, repeat, repeat-x, repeat-y, space, round)
  return /(^|\s)(no-repeat|repeat(-[xy])?|space|round)(\s|$)/i.test(value);
}
