import type { ComponentValue } from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  parseListOfComponentValues,
} from '@csstools/css-parser-algorithms';
import { tokenize } from '@csstools/css-tokenizer';
import type { AtRule, Declaration } from 'postcss';

import { withoutWhitespace } from './parts';
import { getValueSource } from './source';

/** A part of a value, with what surrounds it */
export interface PlacedComponentValue {
  componentValue: ComponentValue;
  /**
   * What encloses it, from the outside in: a function's name in lowercase, or
   * the opening bracket of a block
   */
  containers: readonly string[];
  /** The part after it in the same container */
  next?: ComponentValue;
  /** The part before it in the same container */
  previous?: ComponentValue;
}

/**
 * Every part of the value of a declaration, or of the params of an at-rule, at
 * any depth, in source order, without whitespace and comments. A function or
 * block comes before its contents.
 *
 * A value that can't be parsed gives nothing, so it is never reported.
 */
export function getComponentValues(
  node: AtRule | Declaration,
): PlacedComponentValue[] {
  return placeComponentValues({
    componentValues: parseValue(getValueSource(node)),
    containers: [],
  });
}

/**
 * The parts from `getComponentValues()` that aren't inside a function or a
 * block, for a caller that also reads the parts beside each.
 */
export function getTopLevelParts(
  node: AtRule | Declaration,
): PlacedComponentValue[] {
  return getComponentValues(node).filter(
    ({ containers }) => containers.length === 0,
  );
}

/**
 * The parts of a value that aren't inside a function or a block, in source
 * order, without whitespace and comments.
 */
export function getTopLevelValues(
  node: AtRule | Declaration,
): ComponentValue[] {
  return getTopLevelParts(node).map(({ componentValue }) => componentValue);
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

interface PlaceComponentValuesOptions {
  componentValues: ComponentValue[];
  containers: readonly string[];
}

function placeComponentValues({
  componentValues,
  containers,
}: PlaceComponentValuesOptions): PlacedComponentValue[] {
  const parts = withoutWhitespace(componentValues);

  return parts.flatMap((componentValue, index) => {
    const placed: PlacedComponentValue = {
      componentValue,
      containers,
      next: parts[index + 1],
      previous: parts[index - 1],
    };

    if (isFunctionNode(componentValue)) {
      return [
        placed,
        ...placeComponentValues({
          componentValues: componentValue.value,
          containers: [...containers, componentValue.getName().toLowerCase()],
        }),
      ];
    }

    if (isSimpleBlockNode(componentValue)) {
      return [
        placed,
        ...placeComponentValues({
          componentValues: componentValue.value,
          containers: [...containers, componentValue.startToken[1]],
        }),
      ];
    }

    return [placed];
  });
}
