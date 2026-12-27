import type { Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import { getSubject } from './compound';

/**
 * Whether `selector` is `&` alone, so it selects exactly the parent rule's
 * elements, and a nested `& {}` styles the same element as its parent.
 */
export function isOnlyParent(selector: Selector): boolean {
  const [node, ...rest] = selector.nodes.filter(
    ({ type }) => type !== 'comment',
  );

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
 * doesn't count. Neither does a pseudo-element, such as `&::before` or the
 * legacy `&:before`, which is a different element from the one it belongs to.
 * https://drafts.csswg.org/selectors-4/#pseudo-elements
 */
export function isSubsetOfParent(selector: Selector): boolean {
  const subject = getSubject(selector);

  return (
    !subject.some((node) => parser.isPseudoElement(node)) &&
    subject.some(
      (node, index) =>
        node.type === 'nesting' && subject[index + 1]?.type !== 'tag',
    )
  );
}
