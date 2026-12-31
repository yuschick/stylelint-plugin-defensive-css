import type { Node, Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import { isMatchesAny } from '@package-lib/css-selectors';

/**
 * Whether a flat selector names the root element: `html` or `:root`, on its
 * own, with a condition such as `html.dark`, or as a branch of `:is()` or
 * `:where()`. A pseudo-element such as `html::before` is a different element.
 *
 * The root has no parent, so a selector with a combinator, such as
 * `.theme html`, either styles another element or matches nothing.
 */
export function isRootSelector({ nodes }: Selector): boolean {
  return (
    !nodes.some(
      (node) => node.type === 'combinator' || parser.isPseudoElement(node),
    ) && nodes.some(isRootNode)
  );
}

function isRootNode(node: Node): boolean {
  if (node.type === 'tag') {
    return node.value.toLowerCase() === 'html';
  }

  if (!parser.isPseudo(node)) {
    return false;
  }

  return (
    node.value.toLowerCase() === ':root' ||
    (isMatchesAny(node) && node.nodes.some(isRootSelector))
  );
}
