import type { Declaration } from 'postcss';
import type { Node, Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import type { Condition } from '@package-lib/css-context';
import { ancestors, getCoverage } from '@package-lib/css-context';
import { getSubject, isMatchesAny } from '@package-lib/css-selectors';
import { normalizeProperty } from '@package-utils/property';

/** The combinators that lead to something inside an element */
const insideCombinators: ReadonlySet<string> = new Set(['', '>']);

/**
 * Whether another `content` directly beside `decl` wins over it, so `decl` is
 * only a fallback for browsers that can't read the other one.
 */
export function isFallback(decl: Declaration): boolean {
  const [container] = ancestors(decl);
  const contentDecls = (container?.nodes ?? [])
    .filter((node) => node.type === 'decl')
    .filter(({ prop }) => normalizeProperty(prop) === 'content');
  const declIndex = contentDecls.indexOf(decl);

  return contentDecls.some((other, index) =>
    Boolean(other.important) === Boolean(decl.important)
      ? index > declIndex
      : other.important,
  );
}

/**
 * Whether `condition` applies in a browser that supports alternative text.
 * It's false for `@supports not (content: "" / "")`, where there is none to add.
 */
export function canHaveAlternativeText(condition: Condition): boolean {
  return (
    getCoverage({
      condition,
      within: [{ capability: 'content-alternative-text', isSupported: false }],
    }) === 'not-covered'
  );
}

/**
 * Whether a screen reader can reach the text `selector` gives to `content`.
 * Only a pseudo-element shows it, since an element ignores a string, and
 * `aria-hidden` hides an element with everything inside it.
 */
export function isAnnounced(selector: Selector): boolean {
  return (
    getSubject(selector).some(parser.isPseudoElement) && !isHidden(selector)
  );
}

function isHidden({ nodes }: Selector): boolean {
  return nodes.some((node, index) => {
    if (!isHiddenNode(node)) {
      return false;
    }

    // What comes next to a hidden element, as with `+`, isn't inside it
    const combinator = nodes.slice(index).find(parser.isCombinator);

    return !combinator || insideCombinators.has(combinator.value.trim());
  });
}

function isHiddenNode(node: Node): boolean {
  if (node.type === 'attribute') {
    return (
      node.attribute.toLowerCase() === 'aria-hidden' &&
      node.value?.toLowerCase() !== 'false'
    );
  }

  // Resolving `.a .b { &::before {} }` gives `:is(.a .b)::before`
  return (
    parser.isPseudo(node) && isMatchesAny(node) && node.nodes.every(isHidden)
  );
}
