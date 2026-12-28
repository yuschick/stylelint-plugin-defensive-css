import type {
  ComponentValue,
  SimpleBlockNode,
} from '@csstools/css-parser-algorithms';
import {
  isFunctionNode,
  isSimpleBlockNode,
  isTokenNode,
} from '@csstools/css-parser-algorithms';
import {
  isTokenColon,
  isTokenDimension,
  isTokenIdent,
  isTokenOpenParen,
} from '@csstools/css-tokenizer';

// The parts of a value aren't for rules, so they aren't in the module's index
import {
  findDelimiter,
  findKeyword,
  parseComponentValues,
  withoutWhitespace,
} from '@package-lib/css-values/parts';

import type { Condition } from './condition';
import { toIndependentCondition } from './independent';

/**
 * Every capability the module recognizes in `@supports` by its units. A
 * declaration test whose value uses any of the units counts as the same
 * capability, so `(height: 100dvh)` and `(min-block-size: 1svb)` are one test.
 * Apart from alternative text in `content`, a test not listed here is still
 * parsed, but treated as independent.
 */
const capabilityUnits = {
  // The small, large and dynamic viewport units shipped together in every
  // engine, so support for one means support for all
  // https://drafts.csswg.org/css-values-4/#viewport-variants
  'dynamic-viewport-units': [
    'dvb',
    'dvh',
    'dvi',
    'dvmax',
    'dvmin',
    'dvw',
    'lvb',
    'lvh',
    'lvi',
    'lvmax',
    'lvmin',
    'lvw',
    'svb',
    'svh',
    'svi',
    'svmax',
    'svmin',
    'svw',
  ],
} as const satisfies Record<string, readonly string[]>;

/**
 * A capability the module evaluates in `@supports`: dynamic viewport units, or
 * alternative text after a `/` in `content`
 */
export type SupportsCapability =
  'content-alternative-text' | keyof typeof capabilityUnits;

/**
 * A capability a rule requires, or requires to be missing, such as
 * `{ capability: 'dynamic-viewport-units', isSupported: false }` for
 * `@supports not (height: 100dvh)`.
 */
export interface SupportsGuard {
  capability: SupportsCapability;
  feature?: never;
  isSupported: boolean;
  value?: never;
}

// Feature functions the module reads but doesn't evaluate
// https://drafts.csswg.org/css-conditional-5/#typedef-supports-feature
const supportsFunctionNames: ReadonlySet<string> = new Set([
  'font-format',
  'font-tech',
  'selector',
]);

const unknown: Condition = { kind: 'unknown' };

/**
 * The condition an `@supports` prelude describes, such as
 * `(height: 100dvh) and (not (display: grid))`. Anything it can't read is
 * unknown.
 * https://drafts.csswg.org/css-conditional-3/#at-supports
 */
export function parseSupportsCondition(params: string): Condition {
  return toCondition(parseComponentValues(params));
}

// `not <in-parens>`, or `<in-parens>` joined by only `and` or only `or`
function toCondition(componentValues: ComponentValue[]): Condition {
  const parts = withoutWhitespace(componentValues);
  const [first, ...rest] = parts;

  if (!first) {
    return unknown;
  }

  if (findKeyword(first) === 'not') {
    const [operand, ...extra] = rest;

    return operand && extra.length === 0
      ? { kind: 'not', operand: toInParensCondition(operand) }
      : unknown;
  }

  if (rest.length === 0) {
    return toInParensCondition(first);
  }

  // Operands sit at even positions, and the keywords between them at odd ones
  const keywords = parts
    .filter((_part, index) => index % 2 === 1)
    .map(findKeyword);
  const [keyword] = keywords;
  const isValidList =
    parts.length % 2 === 1 &&
    (keyword === 'and' || keyword === 'or') &&
    keywords.every((other) => other === keyword);

  if (!isValidList) {
    return unknown;
  }

  return {
    kind: keyword,
    operands: parts
      .filter((_part, index) => index % 2 === 0)
      .map(toInParensCondition),
  };
}

function toInParensCondition(componentValue: ComponentValue): Condition {
  if (isFunctionNode(componentValue)) {
    // Anything else is general enclosed syntax, which is usually a preprocessor's
    return supportsFunctionNames.has(componentValue.getName().toLowerCase())
      ? toIndependentCondition(`@supports ${componentValue.toString()}`)
      : unknown;
  }

  if (
    !isSimpleBlockNode(componentValue) ||
    !isTokenOpenParen(componentValue.startToken)
  ) {
    return unknown;
  }

  const [first, second] = withoutWhitespace(componentValue.value);
  const isDeclarationTest =
    isTokenNode(first) &&
    isTokenIdent(first.value) &&
    isTokenNode(second) &&
    isTokenColon(second.value);

  if (!isDeclarationTest) {
    return toCondition(componentValue.value);
  }

  const capability = findCapability(componentValue);

  return capability
    ? { capability, kind: 'capability' }
    : toIndependentCondition(`@supports ${componentValue.toString()}`);
}

// `content` with a `/`, or the capability whose unit appears anywhere in the
// declaration test
function findCapability(
  componentValue: SimpleBlockNode,
): SupportsCapability | undefined {
  const [property, ...rest] = withoutWhitespace(componentValue.value);

  // Only alternative text puts a `/` in `content`
  // https://drafts.csswg.org/css-content/#content-property
  if (
    property &&
    findKeyword(property) === 'content' &&
    rest.some((part) => findDelimiter(part) === '/')
  ) {
    return 'content-alternative-text';
  }

  const units = componentValue
    .tokens()
    .filter(isTokenDimension)
    .map((token) => token[4].unit.toLowerCase());

  return Object.keys(capabilityUnits)
    .filter(isUnitCapability)
    .find((capability) =>
      units.some((unit) =>
        capabilityUnits[capability].some((listed) => listed === unit),
      ),
    );
}

function isUnitCapability(name: string): name is keyof typeof capabilityUnits {
  return Object.hasOwn(capabilityUnits, name);
}
