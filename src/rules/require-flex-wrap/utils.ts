export function isFlexDisplay(value: string): boolean {
  return value.includes('flex');
}

function isColumnDirection(value: string): boolean {
  return value.includes('column');
}

function hasWrapValue(value: string): boolean {
  return /\b(no)?wrap(-reverse)?\b/.test(value);
}

interface IsWrapRequirementOptions {
  /** The property, from `normalizeProperty()` */
  prop: string;
  /** The value, in lowercase */
  value: string;
}

/**
 * Whether a declaration settles how a flex container's items wrap: any
 * `flex-wrap`, a `flex-flow` that sets wrapping, or a column direction, which
 * grows downward instead of overflowing
 */
export function isWrapRequirement({
  prop,
  value,
}: IsWrapRequirementOptions): boolean {
  switch (prop) {
    case 'flex-direction': {
      return isColumnDirection(value);
    }
    // `flex-flow` can set the direction and the wrap in one declaration
    case 'flex-flow': {
      return isColumnDirection(value) || hasWrapValue(value);
    }
    case 'flex-wrap': {
      return true;
    }
    default: {
      return false;
    }
  }
}
