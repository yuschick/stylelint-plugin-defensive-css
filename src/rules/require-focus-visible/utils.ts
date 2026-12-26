import type { Node, Pseudo, Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import {
  enclosingPseudos,
  getCompound,
  getUsedPseudoClasses,
} from '@package-lib/css-selectors';

/**
 * Each `:focus` in `selector` that applies however the element was focused,
 * so without a `:focus-visible` beside it
 */
export function getFocusProblems(selector: Selector): Pseudo[] {
  return getUsedPseudoClasses({ name: ':focus', selector }).filter(
    (pseudo) => !isPairedWithFocusVisible(pseudo),
  );
}

// A name no CSS uses, so a `:focus` can be found again once nesting is resolved
const markerName = ':--defensive-css-focus';

interface MarkFocusOptions {
  /** One of `getFocusProblems(selector)` */
  pseudo: Pseudo;
  selector: Selector;
}

/**
 * A copy of `selector` with `pseudo` renamed to a marker, so the same `:focus`
 * can be found in each flat selector the copy resolves to
 */
export function toMarkedSelector({
  pseudo,
  selector,
}: MarkFocusOptions): Selector {
  const marked = selector.clone();

  marked.walkPseudos((node) => {
    if (node.sourceIndex === pseudo.sourceIndex) {
      node.value = markerName;
    }
  });

  return marked;
}

/**
 * The marked `:focus` in a flat selector, unless something beside it limits it
 * to keyboard focus. A parent can complete the pair, as `.a:not(:focus-visible)`
 * does for a nested `&:focus`.
 */
export function findUnpairedMarker(selector: Selector): Pseudo | undefined {
  const markers: Pseudo[] = [];

  selector.walkPseudos((node) => {
    if (node.value === markerName) {
      markers.push(node);
    }
  });

  return markers.find((marker) => !isPairedWithFocusVisible(marker));
}

// `:is()` and `:where()` test the element they're on, so the pair can be split
// across them, as in `:is(:focus, :hover):not(:focus-visible)`
function isPairedWithFocusVisible(pseudo: Pseudo): boolean {
  const compound = getCompound(pseudo);

  if (compound.some(isFocusVisibleTest)) {
    return true;
  }

  const [enclosingPseudo] = enclosingPseudos(pseudo);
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
