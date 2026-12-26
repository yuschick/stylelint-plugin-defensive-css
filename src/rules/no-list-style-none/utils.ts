import type { Node, Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

/**
 * Whether `selector` styles only elements inside a `nav` element, or the
 * `nav` itself, whose lists keep their semantics in Safari. A `nav` counts on
 * the subject or on a compound joined to the next by a descendant or child
 * combinator, so `nav ul` and `nav div + ul` count, while `nav + ul`, a class
 * such as `.nav`, and `nav` inside `:has()` or `:is()` don't.
 */
export function isInsideNav(selector: Selector): boolean {
  const compounds: Node[][] = [[]];
  const combinators: string[] = [];

  for (const node of selector.nodes) {
    if (parser.isCombinator(node)) {
      compounds.push([]);
      combinators.push(node.value.trim());
      continue;
    }

    compounds.at(-1)?.push(node);
  }

  return compounds.some((compound, index) => {
    // The subject has no combinator after it
    const combinator = combinators[index] ?? '>';
    const isAncestorOrSelf = combinator === '' || combinator === '>';

    return isAncestorOrSelf && compound.some(isNavElement);
  });
}

function isNavElement(node: Node): boolean {
  return parser.isTag(node) && node.value.toLowerCase() === 'nav';
}
