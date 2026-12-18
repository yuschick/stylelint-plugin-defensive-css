import type { Container, Rule } from 'postcss';

import { getAtRuleOwnership } from './at-rules';

/**
 * The rules nested directly in `ruleNode`, whose `&` stands for it, including
 * those inside at-rules that pass through, such as `@media`, `@supports`,
 * `@container`, `@layer` and a bare `@scope`. Rules nested deeper, inside those
 * rules, are left out.
 *
 * A rule inside an at-rule that may change the parent, such as `@include`,
 * `@at-root` or `@scope (.card)`, is left out.
 *
 * @example
 * for (const nestedRule of getNestedRules(ruleNode)) {
 * }
 */
export function getNestedRules(ruleNode: Rule): Rule[] {
  return collectNestedRules(ruleNode);
}

function collectNestedRules(container: Container): Rule[] {
  return (container.nodes ?? []).flatMap((child) => {
    if (child.type === 'rule') {
      return [child];
    }

    return child.type === 'atrule' &&
      getAtRuleOwnership(child) === 'passes-through'
      ? collectNestedRules(child)
      : [];
  });
}
