import type { Condition } from './condition';
import type { Guard, MediaFeatureName } from './media-features';
import { mediaFeatures } from './media-features';

/**
 * Whether a condition always falls within a rule's guards.
 *
 * - `covered`: whenever the condition is true, a guard is true
 * - `not-covered`: the condition can be true while every guard is false
 * - `unknown`: the answer depends on something the module can't read
 */
export type Coverage = 'covered' | 'not-covered' | 'unknown';

/** A value for each media feature the condition or its guards mention */
type Assignment = ReadonlyMap<MediaFeatureName, string>;

// Kleene's three-valued logic: an independent or unknown part is `maybe`
type Truth = 'maybe' | 'no' | 'yes';

interface GetCoverageOptions {
  /** The condition being judged, from `getCondition()` */
  condition: Condition;
  /** The guards, any one of which is enough */
  within: readonly [Guard, ...Guard[]];
}

/**
 * Whether `condition` always falls within any of the guards in `within`.
 * Conditions are evaluated, not pattern matched, so `not (hover: none)` is
 * covered by `{ feature: 'hover', value: 'hover' }`.
 *
 * @example
 * const coverage = getCoverage({
 *   condition: getCondition(decl),
 *   within: [
 *     { feature: 'hover', value: 'hover' },
 *     { feature: 'any-hover', value: 'hover' },
 *   ],
 * });
 */
export function getCoverage({
  condition,
  within,
}: GetCoverageOptions): Coverage {
  const featureNames = new Set([
    ...getFeatureNames(condition),
    ...within.map(({ feature }) => feature),
  ]);

  for (const assignment of assignments(featureNames)) {
    const isGuarded = within.some(
      (guard) => assignment.get(guard.feature) === guard.value,
    );

    if (isGuarded || getTruth({ assignment, condition }) === 'no') {
      continue;
    }

    return hasUnknown(condition) ? 'unknown' : 'not-covered';
  }

  return 'covered';
}

// Every combination of values for the features mentioned, which stays small
// because only the features in the media feature table are evaluated
function* assignments(
  featureNames: ReadonlySet<MediaFeatureName>,
): Generator<Assignment, void, undefined> {
  let partials: Map<MediaFeatureName, string>[] = [
    new Map<MediaFeatureName, string>(),
  ];

  for (const featureName of featureNames) {
    partials = partials.flatMap((partial) =>
      mediaFeatures[featureName].map((value) =>
        new Map(partial).set(featureName, value),
      ),
    );
  }

  yield* partials;
}

function getFeatureNames(condition: Condition): MediaFeatureName[] {
  switch (condition.kind) {
    case 'and':
    case 'or': {
      return condition.operands.flatMap(getFeatureNames);
    }
    case 'feature': {
      return [condition.feature];
    }
    case 'not': {
      return getFeatureNames(condition.operand);
    }
    case 'independent':
    case 'unknown': {
      return [];
    }
  }
}

interface GetTruthOptions {
  assignment: Assignment;
  condition: Condition;
}

function getTruth({ assignment, condition }: GetTruthOptions): Truth {
  switch (condition.kind) {
    case 'and': {
      const truths = condition.operands.map((operand) =>
        getTruth({ assignment, condition: operand }),
      );

      if (truths.includes('no')) {
        return 'no';
      }

      return truths.includes('maybe') ? 'maybe' : 'yes';
    }
    case 'feature': {
      return assignment.get(condition.feature) === condition.value
        ? 'yes'
        : 'no';
    }
    case 'independent':
    case 'unknown': {
      return 'maybe';
    }
    case 'not': {
      const truth = getTruth({ assignment, condition: condition.operand });

      if (truth === 'maybe') {
        return 'maybe';
      }

      return truth === 'yes' ? 'no' : 'yes';
    }
    case 'or': {
      const truths = condition.operands.map((operand) =>
        getTruth({ assignment, condition: operand }),
      );

      if (truths.includes('yes')) {
        return 'yes';
      }

      return truths.includes('maybe') ? 'maybe' : 'no';
    }
  }
}

function hasUnknown(condition: Condition): boolean {
  switch (condition.kind) {
    case 'and':
    case 'or': {
      return condition.operands.some(hasUnknown);
    }
    case 'not': {
      return hasUnknown(condition.operand);
    }
    case 'feature':
    case 'independent': {
      return false;
    }
    case 'unknown': {
      return true;
    }
  }
}
