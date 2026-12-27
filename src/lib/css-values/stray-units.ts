import type { ComponentValue } from '@csstools/css-parser-algorithms';
import { isFunctionNode, isTokenNode } from '@csstools/css-parser-algorithms';
import { isTokenDelim, isTokenIdent } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getComponentValues } from './component-values';
import type { ValueRange } from './parts';
import {
  absoluteUnits,
  getRange,
  isMathFunction,
  isViewportUnit,
} from './parts';
import { getValueSource } from './source';

/**
 * Every other unit, in lowercase, with `%`, except those that are also keywords:
 * `cap` and `ex` in `text-box`, `x` in `rotate`, and `in`, an absolute unit, in
 * `linear-gradient(var(--angle) in oklab, …)`. `isViewportUnit()` knows the
 * viewport units.
 * https://drafts.csswg.org/css-values/#lengths
 */
const relativeUnits: ReadonlySet<string> = new Set([
  '%',
  'ch',
  'cqb',
  'cqh',
  'cqi',
  'cqmax',
  'cqmin',
  'cqw',
  'deg',
  'dpcm',
  'dpi',
  'dppx',
  'em',
  'fr',
  'grad',
  'hz',
  'ic',
  'khz',
  'lh',
  'ms',
  'rad',
  'rcap',
  'rch',
  'rem',
  'rex',
  'ric',
  'rlh',
  's',
  'turn',
]);

/** Functions that give a value set somewhere else, which can be a number */
const substitutionFunctions: ReadonlySet<string> = new Set(['env', 'var']);

/** A unit written after a function, such as `var(--size)px` */
interface StrayUnit extends ValueRange {
  /** The function as written, such as `var(--size)` */
  expression: string;
  /** The unit as written, or `%` */
  unit: string;
}

/**
 * Every unit written after a `var()`, an `env()`, or a math function with one in
 * it, such as `calc(var(--size) * 2)px`, at any depth, in source order. CSS
 * reads the two as separate parts, so they never make a length, with or
 * without a space or a comment between them.
 *
 * One that may be a keyword is left out, such as `in` or `x`. So is one after any
 * other function, such as `attr()`, SCSS `double(…)`, or a `calc()` of plain
 * numbers.
 *
 * @example
 * for (const { end, start, unit } of getStrayUnits(decl)) {
 * }
 */
export function getStrayUnits(decl: Declaration): StrayUnit[] {
  const source = getValueSource(decl);

  return getComponentValues(decl).flatMap(({ componentValue, next }) => {
    const unit = findUnit(next);

    if (!next || unit === undefined || !hasSubstitution(componentValue)) {
      return [];
    }

    const range = getRange(componentValue);

    return [
      {
        end: getRange(next).end,
        expression: source.slice(range.start, range.end),
        start: range.start,
        unit,
      },
    ];
  });
}

function findUnit(part: ComponentValue | undefined): string | undefined {
  if (
    !isTokenNode(part) ||
    !(isTokenIdent(part.value) || isTokenDelim(part.value))
  ) {
    return undefined;
  }

  const text = part.value[4].value;
  const unit = text.toLowerCase();

  return (absoluteUnits.has(unit) && unit !== 'in') ||
    relativeUnits.has(unit) ||
    isViewportUnit(unit)
    ? text
    : undefined;
}

// Whether it's a `var()` or `env()`, or a math function with one at any depth
function hasSubstitution(part: ComponentValue): boolean {
  if (!isFunctionNode(part)) {
    return false;
  }

  if (substitutionFunctions.has(part.getName().toLowerCase())) {
    return true;
  }

  let isFound = false;

  if (isMathFunction(part)) {
    part.walk(({ node }) => {
      isFound ||=
        isFunctionNode(node) &&
        substitutionFunctions.has(node.getName().toLowerCase());
    });
  }

  return isFound;
}
