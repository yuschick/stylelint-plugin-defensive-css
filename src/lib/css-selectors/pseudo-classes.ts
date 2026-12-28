import type { Node, Pseudo, Selector } from 'postcss-selector-parser';

import { enclosingPseudos } from './enclosing-pseudos';

/**
 * A functional pseudo-class whose arguments can't be read as a test of the
 * element: an interpolated name, such as `:#{$name}()`, which could be
 * `:not()`, and Less `:extend()`, which names a selector defined elsewhere.
 * It doesn't match `:is()` or a custom `:global()`.
 */
const unreadablePseudoPattern = /[#@$]\{|^:extend$/i;

/** `:is` or `:where`, in any letter case, but not `:has` or `:not` */
const matchesAnyPattern = /^:(?:is|where)$/i;

/**
 * Whether `pseudo` is `:is()` or `:where()`, which match an element that any
 * selector in their list does, so each of them tests the element the function
 * is on. Both drop only the selectors a browser doesn't know, while others such
 * as `:not()` become invalid as a whole.
 * https://drafts.csswg.org/selectors-4/#matches
 */
export function isMatchesAny(pseudo: Pseudo): boolean {
  return matchesAnyPattern.test(pseudo.value);
}

interface GetUsedPseudoClassesOptions {
  /** The pseudo-class to look for, in lowercase */
  name: `:${string}`;
  selector: Selector;
}

/**
 * The places where `selector` requires the pseudo-class `name`, in any letter
 * case.
 *
 * `:not()` flips what its arguments mean, and every other function, such as
 * `:is()`, `:where()` and `:has()`, keeps it. So `:not(:focus)` doesn't use
 * `:focus`, while `:is(:focus)` and `:not(:not(:focus))` do.
 *
 * A pseudo-class is left out when the plugin can't tell whether it's negated.
 *
 * @example
 * getUsedPseudoClasses({ name: ':hover', selector }).length > 0;
 */
export function getUsedPseudoClasses({
  name,
  selector,
}: GetUsedPseudoClassesOptions): Pseudo[] {
  const pseudoClasses: Pseudo[] = [];

  selector.walkPseudos((pseudo) => {
    if (pseudo.value.toLowerCase() === name && isUsed(pseudo)) {
      pseudoClasses.push(pseudo);
    }
  });

  return pseudoClasses;
}

/**
 * Whether an element must match the parent rule for `selector` to apply, so
 * what the parent requires, such as `:hover`, carries into it. That's true for
 * `.icon`, `& .icon` and `.theme &`, and false for `:not(&)`.
 *
 * Unlike `resolveSelector()`, it needs no parent to be readable.
 */
export function shouldMatchParent(selector: Selector): boolean {
  const nestingNodes: Node[] = [];

  selector.walkNesting((nestingNode) => {
    nestingNodes.push(nestingNode);
  });

  // Without an `&`, one is implied at the start
  return nestingNodes.length === 0 || nestingNodes.some(isUsed);
}

/**
 * Whether the selector `node` is in requires it, rather than excludes it with
 * `:not()`. It isn't when the plugin can't tell.
 */
export function isUsed(node: Node): boolean {
  let isNegated = false;

  for (const pseudo of enclosingPseudos(node)) {
    if (unreadablePseudoPattern.test(pseudo.value)) {
      return false;
    }

    if (pseudo.value.toLowerCase() === ':not') {
      isNegated = !isNegated;
    }
  }

  return !isNegated;
}
