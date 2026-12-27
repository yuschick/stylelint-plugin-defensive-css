import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isCommentNode, isFunctionNode } from '@csstools/css-parser-algorithms';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';
import type { ValueRange } from './parts';
import { isComma, splitAt } from './parts';

/** A function in a value, such as `var(--size, 1rem)` */
interface ValueFunction extends ValueRange {
  /**
   * The text of each argument, split at the function's own commas, without
   * comments or surrounding whitespace. `var(--a, var(--b, 1px))` gives
   * `['--a', 'var(--b, 1px)']`. An empty argument is an empty string, so the
   * empty fallback in `var(--a,)` gives `['--a', '']`.
   */
  args: readonly string[];
  /** In lowercase */
  name: string;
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

    // Faster than `getRange()`, which reads every token inside the function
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
  return splitAt({ isSeparator: isComma, parts: componentValues }).map(
    (argument) => argument.map(toArgumentText).join('').trim(),
  );
}

// A comment separates what it stands between, so it can't just be dropped
function toArgumentText(componentValue: ComponentValue): string {
  return isCommentNode(componentValue) ? ' ' : componentValue.toString();
}
