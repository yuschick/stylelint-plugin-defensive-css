import type { AtRule, Declaration, Rule } from 'postcss';

import { ancestors } from './ancestors';
import { getAtRuleOwnership } from './at-rules';

/**
 * The block a declaration styles.
 *
 * - `style-rule`: a rule that selects elements, such as `.card`
 * - `keyframe`: a keyframe selector, such as `from` or `50%`
 * - `descriptors`: an at-rule the declaration describes, such as `@font-face`
 * - `unknown`: anything else, such as the root, an `@include` or `@scope (.card)`
 */
export type Owner =
  | { atRule: AtRule; kind: 'descriptors' }
  | { kind: 'keyframe'; ruleNode: Rule }
  | { kind: 'style-rule'; ruleNode: Rule }
  | { kind: 'unknown' };

/**
 * The block `decl` styles. At-rules that pass through, such as `@media`,
 * `@supports`, `@layer` and a bare `@scope`, are looked through, so
 * `.a { @media print { color: red } }` is owned by `.a`.
 *
 * @example
 * if (getOwner(decl).kind === 'descriptors') {
 *   return;
 * }
 */
export function getOwner(decl: Declaration): Owner {
  for (const ancestor of ancestors(decl)) {
    if (ancestor.type === 'root') {
      break;
    }

    if (ancestor.type === 'rule') {
      return isKeyframe(ancestor)
        ? { kind: 'keyframe', ruleNode: ancestor }
        : { kind: 'style-rule', ruleNode: ancestor };
    }

    const ownership = getAtRuleOwnership(ancestor);

    if (ownership === 'descriptors') {
      return { atRule: ancestor, kind: 'descriptors' };
    }

    // A declaration directly in `@keyframes` is invalid, so it has no owner
    if (ownership !== 'passes-through') {
      break;
    }
  }

  return { kind: 'unknown' };
}

// A keyframe selector is only valid directly inside `@keyframes`, but one
// nested deeper is still never a style rule
// https://drafts.csswg.org/css-animations/#keyframes
function isKeyframe(ruleNode: Rule): boolean {
  return ancestors(ruleNode).some(
    (ancestor) =>
      ancestor.type === 'atrule' &&
      getAtRuleOwnership(ancestor) === 'keyframes',
  );
}
