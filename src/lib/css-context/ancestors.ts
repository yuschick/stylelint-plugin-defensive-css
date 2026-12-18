import type { AtRule, Container, Document, Node, Root, Rule } from 'postcss';

/** A node that can contain others and that a node's context is built from */
export type ContextNode = AtRule | Root | Rule;

/**
 * The nodes containing `node`, from its parent outward to its `Root`.
 *
 * The node itself is not included, so a `Root` or a detached node yields
 * nothing. The walk stops at the `Root` and never reaches a `Document`, so each
 * root of a multi-root document, such as each `<style>` in an HTML file, stays
 * its own context.
 *
 * It is lazy, so `.find()` and `.some()` stop at the first answer.
 *
 * @example
 * const closestMedia = ancestors(decl).find(isMediaAtRule);
 */
export function* ancestors(
  node: Node,
): Generator<ContextNode, void, undefined> {
  let ancestor = node.parent;

  while (ancestor && isContextNode(ancestor)) {
    yield ancestor;
    ancestor = ancestor.parent;
  }
}

// PostCSS types a parent as `Container | Document`, and `Container` doesn't
// narrow on `type`, so this guard is what lets callers avoid casts
function isContextNode(node: Container | Document): node is ContextNode {
  return node.type === 'atrule' || node.type === 'root' || node.type === 'rule';
}
