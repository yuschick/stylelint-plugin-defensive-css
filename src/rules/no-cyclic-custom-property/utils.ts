import type { Declaration } from 'postcss';

import { getFunctions } from '@package-lib/css-values';
import type { ValueRange } from '@package-lib/css-values';

/** A custom property's name, such as `--size`, but not SCSS `--#{$name}` */
const customPropertyNamePattern = /^--[^\s{}]+$/;

/** Functions that may leave an argument unused, such as a fallback */
const conditionalFunctions: ReadonlySet<string> = new Set([
  'attr',
  'env',
  'if',
  'inherit',
  'var',
]);

/** A `var()` in a value */
export interface Reference extends ValueRange {
  /** Whether it's used only sometimes, such as in a fallback */
  isConditional: boolean;
  /** The property it refers to */
  name: string;
}

/**
 * Each property `decl` refers to with `var()`, once each, in source order. When
 * it refers to one several times, the first that is always used is given, or
 * without one, the first.
 */
export function getReferences(decl: Declaration): Reference[] {
  // Most values have no `var()`, so skip them before parsing
  if (!/var\(/i.test(decl.value)) {
    return [];
  }

  const functions = getFunctions(decl);
  const references = new Map<string, Reference>();

  for (const { args, end, name: functionName, start } of functions) {
    const [name = ''] = args;

    if (functionName !== 'var' || !customPropertyNamePattern.test(name)) {
      continue;
    }

    const isConditional = functions.some(
      (outer) =>
        conditionalFunctions.has(outer.name) &&
        outer.start < start &&
        outer.end > end,
    );
    const known = references.get(name);

    if (!known || (known.isConditional && !isConditional)) {
      references.set(name, { end, isConditional, name, start });
    }
  }

  return [...references.values()];
}
