import type { ChildNode, Node } from 'postcss';

/**
 * The nodes after `node` in its parent, nearest first.
 *
 * A `Root` or a detached node yields nothing. It is lazy, so `.find()` and
 * `.some()` stop at the first answer.
 *
 * @example
 * const isRedeclared = followingSiblings(decl).some(isSameProperty);
 */
export function* followingSiblings(
  node: Node,
): Generator<ChildNode, void, undefined> {
  let sibling = node.next();

  while (sibling) {
    yield sibling;
    sibling = sibling.next();
  }
}
