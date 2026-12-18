import type { Declaration } from 'postcss';

import { getFunctions } from '@package-lib/css-values';

/**
 * A complete custom property name, such as `--size`, but not one that a
 * preprocessor finishes, such as `--#{$prefix}-size` or `--@{name}`
 */
const customPropertyNamePattern = /^--(?:[\w-]|\P{ASCII}|\\.)+$/u;

interface MissingFallback {
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /** The `var()` in its plain form, such as `var(--a)` for `VAR( --a )` */
  expression: string;
  /** The start in `getValueSource()` */
  start: number;
}

/** Each `var()` in the value of `decl` that has no fallback */
export function getMissingFallbacks(decl: Declaration): MissingFallback[] {
  return getFunctions(decl).flatMap(({ args, end, name, start }) => {
    const [customProperty = '', ...fallback] = args;

    // An interpolated name is unknown, because it may bring its own fallback
    if (
      name !== 'var' ||
      fallback.length > 0 ||
      !customPropertyNamePattern.test(customProperty)
    ) {
      return [];
    }

    return [{ end, expression: `var(${customProperty})`, start }];
  });
}
