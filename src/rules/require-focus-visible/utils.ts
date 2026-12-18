import type { Node, Pseudo, Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import { getCompound, getUsedPseudoClasses } from '@package-lib/css-selectors';

/**
 * Each `:focus` in `selector` that applies however the element was focused,
 * so without a `:focus-visible` beside it
 */
export function getFocusProblems(selector: Selector): Pseudo[] {
  return getUsedPseudoClasses({ name: ':focus', selector }).filter(
    (pseudo) => !isPairedWithFocusVisible(pseudo),
  );
}

// `:is()` and `:where()` test the element they're on, so the pair can be split
// across them, as in `:is(:focus, :hover):not(:focus-visible)`
function isPairedWithFocusVisible(pseudo: Pseudo): boolean {
  const compound = getCompound(pseudo);

  if (compound.some(isFocusVisibleTest)) {
    return true;
  }

  const enclosingPseudo = pseudo.parent?.parent;
  const isSubject = !compound.at(-1)?.next();

  return (
    isSubject &&
    parser.isPseudoClass(enclosingPseudo) &&
    /^:(?:is|where)$/i.test(enclosingPseudo.value) &&
    isPairedWithFocusVisible(enclosingPseudo)
  );
}

// `:focus-visible` or `:not(:focus-visible)`
function isFocusVisibleTest(node: Node): boolean {
  return (
    node.type === 'pseudo' &&
    (isFocusVisible(node) ||
      (node.value.toLowerCase() === ':not' &&
        node.nodes.some(
          ({ first, length }) => length === 1 && isFocusVisible(first),
        )))
  );
}

function isFocusVisible(node: Node): boolean {
  return (
    node.type === 'pseudo' && node.value.toLowerCase() === ':focus-visible'
  );
}
