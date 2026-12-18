import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isCommentNode,
  isFunctionNode,
  isTokenNode,
} from '@csstools/css-parser-algorithms';
import { isTokenComma } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';

/** A function in a value, such as `var(--size, 1rem)` */
export interface ValueFunction {
  /**
   * The text of each argument, split at the function's own commas, without
   * comments or surrounding whitespace. `var(--a, var(--b, 1px))` gives
   * `['--a', 'var(--b, 1px)']`. An empty argument is an empty string, so the
   * empty fallback in `var(--a,)` gives `['--a', '']`.
   */
  args: readonly string[];
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /** In lowercase */
  name: string;
  /** The start in `getValueSource()` */
  start: number;
}

/**
 * Every function in the value of `decl`, at any depth, in source order, so an
 * outer function comes before those in its arguments. Text that only looks
 * like one, in a string, a URL or a comment, is left out.
 *
 * A value that can't be parsed gives nothing, so it is never reported.
 *
 * @example
 * getFunctions(decl).filter(({ name }) => name === 'var');
 */
export function getFunctions(decl: Declaration): ValueFunction[] {
  return getComponentValues(decl).flatMap(({ componentValue }) => {
    if (!isFunctionNode(componentValue)) {
      return [];
    }

    const [, , start] = componentValue.name;
    const [, , , lastIndex] = componentValue.endToken;

    return [
      {
        args: getArguments(componentValue.value),
        end: lastIndex + 1,
        name: componentValue.getName().toLowerCase(),
        start,
      },
    ];
  });
}

function getArguments(componentValues: ComponentValue[]): string[] {
  const args: string[] = [];
  let arg = '';

  for (const componentValue of componentValues) {
    if (isTokenNode(componentValue) && isTokenComma(componentValue.value)) {
      args.push(arg.trim());
      arg = '';
      continue;
    }

    // A comment separates what it stands between, so it can't just be dropped
    arg += isCommentNode(componentValue) ? ' ' : componentValue.toString();
  }

  return [...args, arg.trim()];
}
