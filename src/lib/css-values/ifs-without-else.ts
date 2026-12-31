import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
} from '@csstools/css-parser-algorithms';
import { isTokenColon, isTokenSemicolon } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';
import type { ValueRange } from './parts';
import {
  findKeyword,
  getRange,
  isUnknown,
  splitAt,
  withoutWhitespace,
} from './parts';

/**
 * Every `if()` in the value of `decl` that has a condition but no `else`, at any
 * depth, in source order. An `else` counts in any position and with an empty
 * value, but only for its own `if()`, not for one inside it.
 *
 * One with a condition the plugin can't know is left out, such as `var()` or
 * Sass's `sass()`. So is the older `if($condition, 1px, 2px)` of Sass and Less.
 *
 * @example
 * for (const { end, start } of getIfsWithoutElse(decl)) {
 * }
 */
export function getIfsWithoutElse(decl: Declaration): ValueRange[] {
  return getComponentValues(decl).flatMap(({ componentValue }) => {
    if (
      !isFunctionNode(componentValue) ||
      componentValue.getName().toLowerCase() !== 'if'
    ) {
      return [];
    }

    const conditions = getConditions(componentValue.value);

    return conditions.length === 0 || conditions.some(canAlwaysMatch)
      ? []
      : [getRange(componentValue)];
  });
}

// What stands before the colon of each branch. The `if()` of Sass and Less has
// commas instead, so it has none
function getConditions(componentValues: ComponentValue[]): ComponentValue[][] {
  return splitAt({ isSeparator: isSemicolon, parts: componentValues })
    .map((branch) => splitAt({ isSeparator: isColon, parts: branch }))
    .filter((branchParts) => branchParts.length > 1)
    .map(([condition = []]) => withoutWhitespace(condition));
}

// An unknown condition may turn out to be `else`
function canAlwaysMatch(condition: ComponentValue[]): boolean {
  const [firstPart] = condition;

  return (
    (firstPart !== undefined && findKeyword(firstPart) === 'else') ||
    condition.some(isUnknownCondition)
  );
}

function isUnknownCondition(part: ComponentValue): boolean {
  if (isSimpleBlockNode(part)) {
    return part.value.some(isUnknownCondition);
  }

  return (
    isUnknown(part) ||
    // Sass resolves its own conditions, and leaves out a value without a match
    // https://sass-lang.com/documentation/breaking-changes/if-function/
    (isFunctionNode(part) && part.getName().toLowerCase() === 'sass')
  );
}

function isColon(part: ComponentValue): boolean {
  return isTokenNode(part) && isTokenColon(part.value);
}

function isSemicolon(part: ComponentValue): boolean {
  return isTokenNode(part) && isTokenSemicolon(part.value);
}
