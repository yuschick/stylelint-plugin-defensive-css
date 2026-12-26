import type { Declaration } from 'postcss';
import type { Node, Selector } from 'postcss-selector-parser';

import { getOwner } from '@package-lib/css-context';
import {
  getSelectors,
  resolveSelector,
  toSelectorText,
} from '@package-lib/css-selectors';
import { globalKeywords } from '@package-utils/css';

/** A vendor prefix, such as `-webkit-` in `-webkit-filter`, but not `--moz-a` */
const vendorPrefixPattern = /^-(?:moz|ms|o|webkit)-/;

/**
 * A pseudo-class that matches what any selector in its list does, such as
 * `:is()`, but not `:not()`
 */
const matchesAnyPattern = /^:(?:is|where)$/i;

const safeNames: ReadonlySet<string> = new Set([
  // Properties the browser can animate on the GPU
  'backdrop-filter',
  'filter',
  'opacity',
  'perspective',
  'rotate',
  'scale',
  'transform',
  'transform-origin',
  'translate',
  // Keywords of `will-change` itself
  'auto',
  'contents',
  'scroll-position',
  ...globalKeywords,
]);

/**
 * Whether `prop`, normalized, is safe in `will-change`: a property the browser
 * composites, with or without a vendor prefix, or a keyword such as `auto`.
 */
export function isSafeName(prop: string): boolean {
  return safeNames.has(prop.replace(vendorPrefixPattern, ''));
}

/**
 * The flat selectors of the rule that holds `decl` which match every element,
 * such as `*` or `.card > *`, without repeats. A nested selector only a
 * preprocessor can resolve is read as written.
 */
export function getUniversalSelectors(decl: Declaration): string[] {
  const owner = getOwner(decl);

  if (owner.kind !== 'style-rule') {
    return [];
  }

  const { ruleNode } = owner;
  const universalSelectors = getSelectors(ruleNode)
    .flatMap(
      (selector) => resolveSelector({ ruleNode, selector }) ?? [selector],
    )
    .filter(isUniversal)
    .map(toSelectorText);

  return [...new Set(universalSelectors)];
}

// Whether the last compound, which is what the selector styles, matches every
// element, or a pseudo-element of each
function isUniversal(selector: Selector): boolean {
  const nodes = selector.nodes.filter(({ type }) => type !== 'comment');
  const lastCombinator = nodes.findLastIndex(
    ({ type }) => type === 'combinator',
  );
  const [first, ...rest] = nodes.slice(lastCombinator + 1);

  return (
    first !== undefined &&
    matchesEveryElement(first) &&
    rest.every((node) => matchesEveryElement(node) || isPseudoElement(node))
  );
}

// `*`, or a list with it, such as `:is(.a > *)`, which nesting also creates
function matchesEveryElement(node: Node): boolean {
  if (node.type === 'pseudo') {
    return matchesAnyPattern.test(node.value) && node.nodes.some(isUniversal);
  }

  return node.type === 'universal';
}

function isPseudoElement(node: Node): boolean {
  return node.type === 'pseudo' && node.value.startsWith('::');
}
