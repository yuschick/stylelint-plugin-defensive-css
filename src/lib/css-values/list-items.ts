import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
} from '@csstools/css-parser-algorithms';
import type { CSSToken } from '@csstools/css-tokenizer';
import {
  isTokenAtKeyword,
  isTokenComma,
  isTokenDelim,
  isTokenIdent,
  isTokenURL,
} from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import type { PlacedComponentValue } from './component-values';
import { getComponentValues } from './component-values';

/** Functions whose result the plugin can't know */
const unknownFunctions = new Set(['attr', 'env', 'var']);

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

  let item = toEmptyItem();
  const items = [item];

  for (const { componentValue, containers } of parts) {
    const isTopLevel = containers.length === 0;

    if (isTopLevel && isComma(componentValue)) {
      item = toEmptyItem();
      items.push(item);
      continue;
    }

    addPart({ componentValue, isTopLevel, item });
  }

  return items;
}

function toEmptyItem(): ListItem {
  return { functions: [], isUnknown: false, keywords: [] };
}

interface AddPartOptions {
  componentValue: PlacedComponentValue['componentValue'];
  isTopLevel: boolean;
  item: ListItem;
}

function addPart({ componentValue, isTopLevel, item }: AddPartOptions): void {
  if (isFunctionNode(componentValue)) {
    const functionName = componentValue.getName().toLowerCase();

    item.functions.push(functionName);
    item.isUnknown ||= isTopLevel && unknownFunctions.has(functionName);

    return;
  }

  if (!isTopLevel) {
    if (isTokenNode(componentValue) && isTokenURL(componentValue.value)) {
      item.functions.push('url');
    }

    return;
  }

  if (isSimpleBlockNode(componentValue)) {
    // `#{…}` interpolation, which the tokenizer reads as a hash and a block
    item.isUnknown ||= componentValue.startToken[1] === '{';

    return;
  }

  // Whitespace and comments are already left out, so only tokens remain
  if (isTokenNode(componentValue) && isTokenURL(componentValue.value)) {
    item.functions.push('url');
  } else if (
    isTokenNode(componentValue) &&
    isTokenIdent(componentValue.value)
  ) {
    item.keywords.push(componentValue.value[4].value.toLowerCase());
  } else if (isTokenNode(componentValue) && isVariable(componentValue.value)) {
    item.isUnknown = true;
  }
}

// A Less `@repeat`, or an SCSS `$repeat`, which the tokenizer reads as `$`
// and a keyword
function isVariable(token: CSSToken): boolean {
  return (
    isTokenAtKeyword(token) || (isTokenDelim(token) && token[4].value === '$')
  );
}

function isComma(componentValue: ComponentValue): boolean {
  return isTokenNode(componentValue) && isTokenComma(componentValue.value);
}
