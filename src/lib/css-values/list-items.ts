import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
} from '@csstools/css-parser-algorithms';
import { isTokenURL } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import type { PlacedComponentValue } from './component-values';
import { getComponentValues } from './component-values';
import { findKeyword, isComma, isUnknown, splitAt } from './parts';

/** One item of a comma-separated value, such as one layer of `background` */
export interface ListItem {
  /**
   * The name of every function in the item, at any depth, in lowercase. An
   * unquoted `url(a.png)`, which CSS reads as a single token, gives `url` too.
   */
  functions: string[];
  /**
   * Whether the item holds something whose value the plugin can't know at its
   * top level: `var()`, `env()` or `attr()`, a preprocessor variable such as
   * SCSS `$repeat` or Less `@repeat`, or interpolation such as `#{$repeat}`
   */
  isUnknown: boolean;
  /** Its top-level keywords, in lowercase and source order */
  keywords: string[];
}

/**
 * Each item of the value of `decl`, split at its top-level commas, so
 * `url(a.png) no-repeat, linear-gradient(red, blue)` gives two items. A comma
 * inside a function, such as in `rgb(0, 0, 0)`, doesn't split. A value
 * without commas is one item.
 *
 * A value that can't be parsed gives nothing, so it is never reported.
 *
 * @example
 * getListItems(decl).some(({ functions }) => functions.includes('url'));
 */
export function getListItems(decl: Declaration): ListItem[] {
  const parts = getComponentValues(decl);

  if (parts.length === 0) {
    return [];
  }

  return splitAt({
    isSeparator: ({ componentValue, containers }) =>
      containers.length === 0 && isComma(componentValue),
    parts,
  }).map(toListItem);
}

function toListItem(parts: PlacedComponentValue[]): ListItem {
  const topLevelValues = parts
    .filter(({ containers }) => containers.length === 0)
    .map(({ componentValue }) => componentValue);

  return {
    functions: parts.flatMap(
      ({ componentValue }) => findFunctionName(componentValue) ?? [],
    ),
    isUnknown: topLevelValues.some(
      (part) => isUnknown(part) || isInterpolation(part),
    ),
    keywords: topLevelValues.flatMap((part) => findKeyword(part) ?? []),
  };
}

function findFunctionName(part: ComponentValue): string | undefined {
  if (isFunctionNode(part)) {
    return part.getName().toLowerCase();
  }

  return isTokenNode(part) && isTokenURL(part.value) ? 'url' : undefined;
}

// `#{…}`, which the tokenizer reads as a hash and a block
function isInterpolation(part: ComponentValue): boolean {
  return isSimpleBlockNode(part) && part.startToken[1] === '{';
}
