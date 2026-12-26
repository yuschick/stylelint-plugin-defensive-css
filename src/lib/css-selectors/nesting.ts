import type { Node, Selector } from 'postcss-selector-parser';

/**
 * Whether `selector` is `&` alone, so it selects exactly the parent rule's
 * elements, and a nested `& {}` styles the same element as its parent.
 */
export function isOnlyParent(selector: Selector): boolean {
  const [node, ...rest] = withoutComments(selector.nodes);

  return node?.type === 'nesting' && rest.length === 0;
}

/**
 * Whether every element `selector` matches also matches the parent rule,
 * because its subject, the compound after the last combinator, contains `&`.
 * That's true for `&`, `&.b`, `&:hover` and `.theme &`, and false for `& .b`,
 * `.b`, whose `&` is implied as an ancestor, and `:not(&)`.
 *
 * A type selector written straight after `&`, such as SCSS `&-suffix` or
 * `&__element`, is a preprocessor suffix that builds a different class, so it
 * doesn't count.
 */
export function isSubsetOfParent(selector: Selector): boolean {
  const subject = getSubject(selector);

  return subject.some(
    (node, index) =>
      node.type === 'nesting' && subject[index + 1]?.type !== 'tag',
  );
}

function getSubject(selector: Selector): Node[] {
  const nodes = withoutComments(selector.nodes);
  const lastCombinator = nodes.findLastIndex(
    (node) => node.type === 'combinator',
  );

  return nodes.slice(lastCombinator + 1);
}

function withoutComments(nodes: Node[]): Node[] {
  return nodes.filter((node) => node.type !== 'comment');
}
