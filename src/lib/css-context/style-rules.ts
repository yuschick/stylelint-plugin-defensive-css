import type { Root, Rule } from 'postcss';

import { ancestors } from './ancestors';
import { isAtRule } from './at-rules';

const isKeyframesAtRule = isAtRule('keyframes');

/**
 * Whether `ruleNode` selects elements. A keyframe selector, such as `from` or
 * `50%`, doesn't, in any letter case or vendor alias of `@keyframes`.
 *
 * It takes a `Rule` and doesn't narrow, because a keyframe is a `Rule` too.
 */
export function isStyleRule(ruleNode: Rule): boolean {
  // A keyframe selector is only valid directly inside `@keyframes`, but one
  // nested deeper is still never a style rule
  // https://drafts.csswg.org/css-animations/#keyframes
  return !ancestors(ruleNode).some(isKeyframesAtRule);
}

/**
 * Every rule in `root` that selects elements, in source order, which leaves
 * out keyframe selectors such as `from` and `50%`.
 *
 * The rules are collected before the first is yielded, so a fix that changes
 * the tree can't make the walk skip one.
 *
 * @example
 * for (const ruleNode of styleRules(root)) {
 * }
 */
export function* styleRules(root: Root): Generator<Rule, void, undefined> {
  const ruleNodes: Rule[] = [];

  root.walkRules((ruleNode) => {
    if (isStyleRule(ruleNode)) {
      ruleNodes.push(ruleNode);
    }
  });

  yield* ruleNodes;
}
