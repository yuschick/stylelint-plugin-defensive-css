import type { AtRule, ChildNode, Node, Root, Rule } from 'postcss';

interface HasMatchingAncestorOptions {
  node: ChildNode;
  predicate: (ancestor: AtRule | Root | Rule) => boolean;
}

/**
 * Walk up the ancestor chain from a node, testing each ancestor against a predicate.
 * Returns true if any ancestor matches the predicate.
 */
export function hasMatchingAncestor({
  node,
  predicate,
}: HasMatchingAncestorOptions): boolean {
  let ancestor: Node | undefined = node.parent;

  // TODO: remove with this helper once the Milestone 3 traversal module narrows
  // node types without assertions (see ROADMAP.md)
  /* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- PostCSS `type` checks don't narrow `Node`, so each ancestor is asserted */
  while (ancestor) {
    if (ancestor.type === 'root') {
      if (predicate(ancestor as Root)) {
        return true;
      }
    }

    if (ancestor.type === 'rule') {
      if (predicate(ancestor as Rule)) {
        return true;
      }
    }

    if (ancestor.type === 'atrule') {
      if (predicate(ancestor as AtRule)) {
        return true;
      }
    }

    ancestor = ancestor.parent;
  }
  /* eslint-enable @typescript-eslint/no-unsafe-class-instance-assignment */

  return false;
}
