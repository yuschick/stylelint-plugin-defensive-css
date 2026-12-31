import type { Node, Selector } from 'postcss-selector-parser';

/**
 * The compound selector `node` belongs to, itself included: every part that
 * tests the same element. In `.a:focus > .b`, the compound of `:focus` is `.a`
 * and `:focus`.
 *
 * Inside a functional pseudo-class the compound is the inner one, so in
 * `.a:is(:focus)` the compound of `:focus` is only `:focus`.
 */
export function getCompound(node: Node): Node[] {
  const compound = [node];

  for (
    let previous = node.prev();
    previous && previous.type !== 'combinator';
    previous = previous.prev()
  ) {
    compound.unshift(previous);
  }

  for (
    let next = node.next();
    next && next.type !== 'combinator';
    next = next.next()
  ) {
    compound.push(next);
  }

  return compound;
}

/**
 * The compound that `selector` styles, the one after its last combinator,
 * without comments, so `.a > .b:hover` gives `.b` and `:hover`.
 *
 * @example
 * getSubject(selector).some((node) => node.type === 'universal');
 */
export function getSubject(selector: Selector): Node[] {
  const nodes = selector.nodes.filter(({ type }) => type !== 'comment');
  const lastCombinator = nodes.findLastIndex(
    ({ type }) => type === 'combinator',
  );

  return nodes.slice(lastCombinator + 1);
}
