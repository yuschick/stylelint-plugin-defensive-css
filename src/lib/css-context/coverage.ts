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
 * One combination of a value for each media feature mentioned, whether each
 * capability mentioned is supported, and whether some independent parts are
 * true. An independent part missing from `independents` may be either.
 */
interface Assignment {
  features: ReadonlyMap<MediaFeatureName, string>;
  independents: ReadonlyMap<string, boolean>;
  supported: ReadonlySet<SupportsCapability>;
}

// Kleene's three-valued logic: an independent or unknown part is `maybe`
type Truth = 'maybe' | 'no' | 'yes';

type Leaf = Exclude<Condition, { kind: 'and' | 'not' | 'or' }>;

interface GetCoverageOptions {
  /** The condition being judged, from `getCondition()` */
  condition: Condition;
  /**
   * The guards, or the conditions of other declarations from
   * `getCondition()`, any one of which is enough
   */
  within: readonly [Condition | Guard, ...(Condition | Guard)[]];
}

// Every independent part doubles the combinations to check, and a rule's
// declarations rarely mention more than a few
const maxIndependentParts = 12;

/**
 * Whether `condition` always falls within any of the guards or conditions in
 * `within`. Conditions are evaluated, not pattern matched, so `not (hover:
 * none)` is covered by `{ feature: 'hover', value: 'hover' }`.
 *
 * Independent parts written the same way are the same condition, so
 * `(min-width: 40em)` covers itself. Different parts may be related in ways
 * the module can't see, so `not-covered` needs a case that doesn't depend on
 * how they relate:
 *
 * - The parts of `condition` are assumed to be possible together, because a
 *   condition that can never be true never applies, so judging it costs
 *   nothing.
 * - A part found only in `within` is assumed to be possibly true and possibly
 *   false on its own, but never in step with another part. `(width < 40em)`
 *   and `(width >= 40em)` together are unknown, because one is always true.
 *
 * @example
 * const coverage = getCoverage({
 *   condition: getCondition(decl),
 *   within: [
 *     { feature: 'hover', value: 'hover' },
 *     { feature: 'any-hover', value: 'hover' },
 *   ],
 * });
 *
 * @example
 * const coverage = getCoverage({
 *   condition: getCondition(trigger),
 *   within: [getCondition(requirement)],
 * });
 */
export function getCoverage({
  condition,
  within,
}: GetCoverageOptions): Coverage {
  const requirement: Condition = {
    kind: 'or',
    operands: within.map((item) => ('kind' in item ? item : toCondition(item))),
  };
  const triggerParts = getParts(condition);
  const requirementParts = getParts(requirement);
  const featureNames = new Set([
    ...triggerParts.featureNames,
    ...requirementParts.featureNames,
  ]);
  const capabilities = new Set([
    ...triggerParts.capabilities,
    ...requirementParts.capabilities,
  ]);
  const requirementOnlyKeys = [...requirementParts.keys].filter(
    (key) => !triggerParts.keys.has(key),
  );
  const allKeys = [...triggerParts.keys, ...requirementOnlyKeys];

  if (allKeys.length > maxIndependentParts) {
    return 'unknown';
  }

  function getTruths(assignment: Assignment): [Truth, Truth] {
    return [
      getTruth({ assignment, condition }),
      getTruth({ assignment, condition: requirement }),
    ];
  }

  const isCovered = [
    ...assignments({ capabilities, featureNames, keys: allKeys }),
  ].every((assignment) => {
    const [conditionTruth, requirementTruth] = getTruths(assignment);

    return conditionTruth === 'no' || requirementTruth === 'yes';
  });

  if (isCovered) {
    return 'covered';
  }

  const modelledAssignments = [
    ...assignments({ capabilities, featureNames, keys: [] }),
  ];
  const certainAssignments = [
    ...assignments({
      capabilities,
      featureNames,
      keys: [...triggerParts.keys],
    }),
    ...modelledAssignments.flatMap((assignment) =>
      requirementOnlyKeys.flatMap((key) =>
        [true, false].map((isTrue) => ({
          ...assignment,
          independents: new Map([[key, isTrue]]),
        })),
      ),
    ),
  ];
  const isNotCovered = certainAssignments.some((assignment) => {
    const [conditionTruth, requirementTruth] = getTruths(assignment);

    return conditionTruth === 'yes' && requirementTruth === 'no';
  });

  return isNotCovered ? 'not-covered' : 'unknown';
}

interface Parts {
  capabilities: ReadonlySet<SupportsCapability>;
  featureNames: ReadonlySet<MediaFeatureName>;
  keys: ReadonlySet<string>;
}

function getParts(condition: Condition): Parts {
  const capabilities = new Set<SupportsCapability>();
  const featureNames = new Set<MediaFeatureName>();
  const keys = new Set<string>();

  for (const leaf of getLeaves(condition)) {
    if (leaf.kind === 'capability') {
      capabilities.add(leaf.capability);
    } else if (leaf.kind === 'feature') {
      featureNames.add(leaf.feature);
    } else if (leaf.kind === 'independent') {
      keys.add(leaf.key);
    }
  }

  return { capabilities, featureNames, keys };
}

function toCondition(guard: Guard): Condition {
  if (guard.capability === undefined) {
    return { feature: guard.feature, kind: 'feature', value: guard.value };
  }

  const condition: Condition = {
    capability: guard.capability,
    kind: 'capability',
  };

  return guard.isSupported ? condition : { kind: 'not', operand: condition };
}

interface AssignmentsOptions {
  capabilities: ReadonlySet<SupportsCapability>;
  featureNames: ReadonlySet<MediaFeatureName>;
  /** The independent parts to set, which are otherwise left as `maybe` */
  keys: readonly string[];
}

// Every combination of values for what's mentioned, which stays small because
// only the features and capabilities in the module's tables are evaluated
function* assignments({
  capabilities,
  featureNames,
  keys,
}: AssignmentsOptions): Generator<Assignment, void, undefined> {
  let partials: Assignment[] = [
    { features: new Map(), independents: new Map(), supported: new Set() },
  ];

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

  for (const key of keys) {
    partials = partials.flatMap((partial) =>
      [true, false].map((isTrue) => ({
        ...partial,
        independents: new Map(partial.independents).set(key, isTrue),
      })),
    );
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
    case 'independent': {
      const isTrue = assignment.independents.get(condition.key);

      if (isTrue === undefined) {
        return 'maybe';
      }

      return isTrue ? 'yes' : 'no';
    }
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

interface IsCoveredOrUnknownOptions {
  /** The trigger's condition, from `getCondition()` */
  condition: Condition;
  /** The conditions of the requirements, from `getCondition()` */
  requirements: readonly Condition[];
}

/**
 * Whether a rule that pairs declarations must leave the trigger alone: one of
 * `requirements` applies wherever `condition` does, or the plugin can't tell,
 * which is never reported (`RULE-04`). Without requirements, it's false.
 *
 * @example
 * if (isCoveredOrUnknown({ condition: getCondition(trigger), requirements })) {
 *   continue;
 * }
 */
export function isCoveredOrUnknown({
  condition,
  requirements,
}: IsCoveredOrUnknownOptions): boolean {
  const [firstRequirement, ...otherRequirements] = requirements;

  return (
    firstRequirement !== undefined &&
    getCoverage({
      condition,
      within: [firstRequirement, ...otherRequirements],
    }) !== 'not-covered'
  );
}

interface FindSharedConditionOptions {
  /** Two conditions from `getCondition()` */
  conditions: readonly [Condition, Condition];
  /** A media feature value both must be judged under */
  under: MediaFeatureGuard;
}

/**
 * Where two declarations both apply while `under` holds, when one applies
 * wherever the other does. Otherwise it gives `undefined`, because the two may
 * never apply together, as with `(width < 30em)` and `(width > 60em)`.
 *
 * @example
 * const condition = findSharedCondition({
 *   conditions: [getCondition(trigger), getCondition(removal)],
 *   under: { feature: 'forced-colors', value: 'active' },
 * });
 */
export function findSharedCondition({
  conditions,
  under,
}: FindSharedConditionOptions): Condition | undefined {
  const [first, second] = conditions;

  return [
    { inner: first, outer: second },
    { inner: second, outer: first },
  ]
    .map(({ inner, outer }) => ({
      condition: {
        kind: 'and',
        operands: [inner, toCondition(under)],
      } satisfies Condition,
      outer,
    }))
    .find(
      ({ condition, outer }) =>
        getCoverage({ condition, within: [outer] }) === 'covered',
    )?.condition;
}
