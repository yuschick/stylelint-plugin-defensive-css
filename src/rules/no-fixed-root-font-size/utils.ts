import type { Node, Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import type { Condition } from '@package-lib/css-context';
import { getCoverage } from '@package-lib/css-context';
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

/** `@media print`, as `getCondition()` gives it */
const print: Condition = { key: '@media print', kind: 'independent' };

/**
 * Whether `condition` applies somewhere other than print. It's false for
 * `print and (min-width: 40em)`, and for a condition the plugin can't read,
 * such as `(--print)`.
 */
export function isUsedOutsidePrint(condition: Condition): boolean {
  // A part named only in `within` may be related to the others in ways the
  // module can't see, so print is ruled out in the condition itself
  return (
    getCoverage({
      condition: {
        kind: 'and',
        operands: [condition, { kind: 'not', operand: print }],
      },
      within: [print],
    }) === 'not-covered'
  );
}
