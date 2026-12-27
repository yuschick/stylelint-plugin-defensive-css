import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isTokenNode } from '@csstools/css-parser-algorithms';
import { isTokenDimension } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';
import { findDelimiter } from './parts';

/** A number with a unit, such as `1fr` or `100px` */
export interface Dimension {
  /**
   * What encloses it, from the outside in: a function's name in lowercase, or
   * the opening bracket of a block. `repeat(2, var(--size, 1fr))` gives
   * `['repeat', 'var']` for `1fr`, so a `var()` fallback is recognized by its
   * last container. SCSS `#{1fr}` gives `['{']`.
   */
  containers: readonly string[];
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /**
   * Whether an arithmetic operator is beside it, as in `calc(1px + 1em)` or
   * SCSS `1fr * $count`, so the value it contributes is something else
   */
  isOperand: boolean;
  /** The start in `getValueSource()` */
  start: number;
  /** In lowercase */
  unit: string;
  value: number;
}

const arithmeticOperators: ReadonlySet<string> = new Set([
  '%',
  '*',
  '+',
  '-',
  '/',
]);

/**
 * Every dimension in the value of `decl`, at any depth, in source order. Text
 * that only looks like one, in a string, a URL, a comment or a longer name
 * such as `--col-1fr`, is left out.
 *
 * A value that can't be parsed gives nothing, so it is never reported.
 *
 * @example
 * getDimensions(decl).some(({ unit }) => unit === 'px');
 */
export function getDimensions(decl: Declaration): Dimension[] {
  return getComponentValues(decl).flatMap(
    ({ componentValue, containers, next, previous }) => {
      if (
        !isTokenNode(componentValue) ||
        !isTokenDimension(componentValue.value)
      ) {
        return [];
      }

      const [, , start, lastIndex, { unit, value }] = componentValue.value;

      return [
        {
          containers,
          end: lastIndex + 1,
          isOperand:
            isArithmeticOperator(previous) || isArithmeticOperator(next),
          start,
          unit: unit.toLowerCase(),
          value,
        },
      ];
    },
  );
}

function isArithmeticOperator(part: ComponentValue | undefined): boolean {
  const delimiter = findDelimiter(part);

  return delimiter !== undefined && arithmeticOperators.has(delimiter);
}
