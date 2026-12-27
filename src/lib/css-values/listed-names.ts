import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isTokenNode } from '@csstools/css-parser-algorithms';
import { isTokenIdent } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getTopLevelParts } from './component-values';
import { isComma } from './parts';

/** A name in a comma-separated value, such as `opacity` in `will-change` */
interface ListedName {
  /** The end in `getValueSource()`, exclusive */
  end: number;
  /** As written, because the name of a custom property keeps its letter case */
  name: string;
  /** The start in `getValueSource()` */
  start: number;
}

/**
 * Each item of the value of `decl` that is a single name, split at its
 * top-level commas, so `transform, opacity` gives two. An item that is
 * anything else, such as `var(--name)`, SCSS `$name` or two names without a
 * comma, is left out, so more names may apply than are given.
 *
 * A value that can't be parsed gives nothing, so it is never reported.
 *
 * @example
 * getListedNames(decl).map(({ name }) => name);
 */
export function getListedNames(decl: Declaration): ListedName[] {
  return getTopLevelParts(decl).flatMap(
    ({ componentValue, next, previous }) => {
      if (
        !isTokenNode(componentValue) ||
        !isTokenIdent(componentValue.value) ||
        !isItemEdge(previous) ||
        !isItemEdge(next)
      ) {
        return [];
      }

      const [, name, start, lastIndex] = componentValue.value;

      return [{ end: lastIndex + 1, name, start }];
    },
  );
}

function isItemEdge(part: ComponentValue | undefined): boolean {
  return !part || isComma(part);
}
