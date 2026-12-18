import type { Condition } from './condition';
import type { MediaFeatureGuard, MediaFeatureName } from './media-features';
import { mediaFeatures } from './media-features';
import type { SupportsCapability, SupportsGuard } from './supports';

/**
 * Whether a condition always falls within a rule's guards.
 *
 * - `covered`: whenever the condition is true, a guard is true
 * - `not-covered`: the condition can be true while every guard is false
 * - `unknown`: the answer depends on something the module can't read
 */
export type Coverage = 'covered' | 'not-covered' | 'unknown';

/**
 * A condition a rule requires: a media feature value, such as
 * `{ feature: 'hover', value: 'hover' }`, or a capability `@supports` tests,
 * such as `{ capability: 'dynamic-viewport-units', isSupported: true }`.
 */
export type Guard = MediaFeatureGuard | SupportsGuard;

/**
 * One combination of a value for each media feature mentioned, and whether
 * each capability mentioned is supported
 */
interface Assignment {
  features: ReadonlyMap<MediaFeatureName, string>;
  supported: ReadonlySet<SupportsCapability>;
}

// Kleene's three-valued logic: an independent or unknown part is `maybe`
type Truth = 'maybe' | 'no' | 'yes';

type Leaf = Exclude<Condition, { kind: 'and' | 'not' | 'or' }>;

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
  const leaves = getLeaves(condition);
  const featureNames = new Set<MediaFeatureName>();
  const capabilities = new Set<SupportsCapability>();

  for (const leaf of leaves) {
    if (leaf.kind === 'feature') {
      featureNames.add(leaf.feature);
    } else if (leaf.kind === 'capability') {
      capabilities.add(leaf.capability);
    }
  }

  for (const guard of within) {
    if (guard.capability === undefined) {
      featureNames.add(guard.feature);
    } else {
      capabilities.add(guard.capability);
    }
  }

  for (const assignment of assignments({ capabilities, featureNames })) {
    const isGuarded = within.some((guard) =>
      guard.capability === undefined
        ? assignment.features.get(guard.feature) === guard.value
        : assignment.supported.has(guard.capability) === guard.isSupported,
    );

    if (isGuarded || getTruth({ assignment, condition }) === 'no') {
      continue;
    }

    return leaves.some((leaf) => leaf.kind === 'unknown')
      ? 'unknown'
      : 'not-covered';
  }

  return 'covered';
}

interface AssignmentsOptions {
  capabilities: ReadonlySet<SupportsCapability>;
  featureNames: ReadonlySet<MediaFeatureName>;
}

// Every combination of values for what's mentioned, which stays small because
// only the features and capabilities in the module's tables are evaluated
function* assignments({
  capabilities,
  featureNames,
}: AssignmentsOptions): Generator<Assignment, void, undefined> {
  let partials: Assignment[] = [{ features: new Map(), supported: new Set() }];

  for (const featureName of featureNames) {
    partials = partials.flatMap((partial) =>
      mediaFeatures[featureName].map((value) => ({
        ...partial,
        features: new Map(partial.features).set(featureName, value),
      })),
    );
  }

  for (const capability of capabilities) {
    partials = partials.flatMap((partial) => [
      partial,
      { ...partial, supported: new Set(partial.supported).add(capability) },
    ]);
  }

  yield* partials;
}

function getLeaves(condition: Condition): Leaf[] {
  switch (condition.kind) {
    case 'and':
    case 'or': {
      return condition.operands.flatMap(getLeaves);
    }
    case 'not': {
      return getLeaves(condition.operand);
    }
    default: {
      return [condition];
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
    case 'capability': {
      return assignment.supported.has(condition.capability) ? 'yes' : 'no';
    }
    case 'feature': {
      return assignment.features.get(condition.feature) === condition.value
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
