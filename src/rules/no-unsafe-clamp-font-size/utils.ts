import type { FontSizeClamp } from '@package-lib/css-values';

/** Why a `clamp()` isn't safe, with what its message needs */
export type ClampProblem =
  | { kind: 'exceeds-ratio'; max: string; min: string }
  | { kind: 'unresolvable' };

interface FindClampProblemOptions {
  clamp: FontSizeClamp;
  maxRatio: number;
}

/**
 * The problem with a `clamp()`, or `undefined` when it is safe or can't be
 * known, such as with `var(--min)`.
 */
export function findClampProblem({
  clamp: { hasViewportUnit, max, min },
  maxRatio,
}: FindClampProblemOptions): ClampProblem | undefined {
  // Without a viewport unit, the size scales with zoom
  if (!hasViewportUnit || min.kind === 'unknown' || max.kind === 'unknown') {
    return undefined;
  }

  if (
    min.kind === 'calculated' ||
    max.kind === 'calculated' ||
    min.unit !== max.unit
  ) {
    return { kind: 'unresolvable' };
  }

  // The tolerance absorbs rounding, as `2.35 / 0.94` gives a little over `2.5`
  return max.value > min.value * maxRatio * (1 + 1e-9)
    ? {
        kind: 'exceeds-ratio',
        max: `${max.value}${max.unit}`,
        min: `${min.value}${min.unit}`,
      }
    : undefined;
}
