export function isFlexDisplay(value: string): boolean {
  return value.includes('flex');
}

export function isColumnDirection(value: string): boolean {
  return value.includes('column');
}

export function hasWrapValue(value: string): boolean {
  return /\b(no)?wrap(-reverse)?\b/.test(value);
}
