import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
  isWhiteSpaceOrCommentNode,
  parseListOfComponentValues,
} from '@csstools/css-parser-algorithms';
import {
  isTokenDelim,
  isTokenDimension,
  tokenize,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getValueSource } from './source';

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
  return collectDimensions({
    componentValues: parseValue(getValueSource(decl)),
    containers: [],
  });
}

// Never throws, so a parser change can't crash Stylelint
function parseValue(source: string): ComponentValue[] {
  let parseErrorCount = 0;

  function onParseError(): void {
    parseErrorCount += 1;
  }

  try {
    const componentValues = parseListOfComponentValues(
      tokenize({ css: source }, { onParseError }),
      { onParseError },
    );

    return parseErrorCount > 0 ? [] : componentValues;
  } catch {
    return [];
  }
}

interface CollectDimensionsOptions {
  componentValues: ComponentValue[];
  containers: readonly string[];
}

function collectDimensions({
  componentValues,
  containers,
}: CollectDimensionsOptions): Dimension[] {
  const parts = componentValues.filter(
    (componentValue) => !isWhiteSpaceOrCommentNode(componentValue),
  );

  return parts.flatMap((part, index) => {
    if (isFunctionNode(part)) {
      return collectDimensions({
        componentValues: part.value,
        containers: [...containers, part.getName().toLowerCase()],
      });
    }

    if (isSimpleBlockNode(part)) {
      return collectDimensions({
        componentValues: part.value,
        containers: [...containers, part.startToken[1]],
      });
    }

    if (!isTokenNode(part) || !isTokenDimension(part.value)) {
      return [];
    }

    const [, , start, lastIndex, { unit, value }] = part.value;

    return [
      {
        containers,
        end: lastIndex + 1,
        isOperand:
          isArithmeticOperator(parts[index - 1]) ||
          isArithmeticOperator(parts[index + 1]),
        start,
        unit: unit.toLowerCase(),
        value,
      },
    ];
  });
}

function isArithmeticOperator(part: ComponentValue | undefined): boolean {
  return (
    isTokenNode(part) &&
    isTokenDelim(part.value) &&
    arithmeticOperators.has(part.value[4].value)
  );
}
