import type { Declaration, Root, Rule } from 'postcss';

import { getCondition } from './condition';
import { isCoveredOrUnknown } from './coverage';
import {
  getOwnDeclarations,
  getParentDeclarations,
  isOwnedByParent,
} from './owner';
import { styleRules } from './style-rules';

/** A declaration that needs another, such as `display: flex` and `flex-wrap` */
interface Pair {
  /** Whether a declaration is what the trigger needs, or may be */
  isRequirement: (decl: Declaration) => boolean;
  /** Whether a declaration makes the requirement necessary */
  isTrigger: (decl: Declaration) => boolean;
}

interface UncoveredTrigger<PairType extends Pair> {
  /** The first of the pairs whose requirement is missing */
  pair: PairType;
  /** The rule whose element the trigger styles */
  ruleNode: Rule;
  trigger: Declaration;
}

interface UncoveredTriggersOptions<PairType extends Pair> {
  /** The pairs to check, with anything else the rule needs to report one */
  pairs: readonly PairType[];
  root: Root;
}

/**
 * Every trigger in `root` that applies somewhere none of its requirements
 * does, among the declarations that style the same element. A trigger that
 * several pairs leave uncovered is given once, for the first of them.
 *
 * A requirement may come from the rule itself, a nested `& {}`, or the parent
 * of a rule that narrows it, such as `&.b`, but not `&::before`, which is a
 * different element. A trigger is left out when the plugin can't tell: its
 * condition can't be compared with a requirement's, or its element has content
 * that can't be read, such as `@include`, which may hold the requirement
 * (`RULE-04`).
 *
 * @example
 * for (const { ruleNode, trigger } of uncoveredTriggers({
 *   pairs: [{ isRequirement, isTrigger }],
 *   root,
 * })) {
 * }
 */
export function* uncoveredTriggers<PairType extends Pair>({
  pairs,
  root,
}: UncoveredTriggersOptions<PairType>): Generator<
  UncoveredTrigger<PairType>,
  void,
  undefined
> {
  for (const ruleNode of styleRules(root)) {
    // Its declarations are judged with its parent's, as the same element
    if (isOwnedByParent(ruleNode)) {
      continue;
    }

    const own = getOwnDeclarations(ruleNode);
    const fromParents = getParentDeclarations(ruleNode);

    if (own.unresolved.length > 0 || fromParents.unresolved.length > 0) {
      continue;
    }

    const decls = [...fromParents.decls, ...own.decls];

    for (const trigger of own.decls) {
      const pair = pairs.find(
        ({ isRequirement, isTrigger }) =>
          isTrigger(trigger) &&
          !isCoveredOrUnknown({
            condition: getCondition(trigger),
            requirements: decls.filter(isRequirement).map(getCondition),
          }),
      );

      if (pair) {
        yield { pair, ruleNode, trigger };
      }
    }
  }
}
