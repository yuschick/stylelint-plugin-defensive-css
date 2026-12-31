import type { Node, Pseudo } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

/**
 * The functions `node` is an argument of, such as `:is()`, from the closest
 * outward.
 *
 * It is lazy, so `.find()` and `.some()` stop at the first answer.
 *
 * @example
 * const [closestPseudo] = enclosingPseudos(pseudo);
 */
export function* enclosingPseudos(
  node: Node,
): Generator<Pseudo, void, undefined> {
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    if (parser.isPseudo(ancestor)) {
      yield ancestor;
    }
  }
}
