import type { Node, Selector } from 'postcss-selector-parser';

export interface PurityOptions {
  /** Allow an element with an attribute, such as `button[disabled]` */
  ignoreAttributeModifiers?: boolean;
  /** Element names, or `*`, to allow on their own, in any letter case */
  ignoreElements?: readonly string[];
}

interface FindImpureElementOptions extends PurityOptions {
  selector: Selector;
}

/**
 * The first part of `selector` that ties it to the HTML structure: an
 * element, `*`, or an attribute that modifies nothing, such as `[hidden]`. It's
 * `undefined` when the selector is pure, because a class or ID anywhere in it
 * keeps it from styling every matching element.
 */
export function findImpureElement({
  ignoreAttributeModifiers = false,
  ignoreElements = [],
  selector,
}: FindImpureElementOptions): Node | undefined {
  const nodes: Node[] = [];

  selector.walk((node) => {
    nodes.push(node);
  });

  if (nodes.some((node) => node.type === 'class' || node.type === 'id')) {
    return undefined;
  }

  return nodes.find((node) =>
    isImpure({ ignoreAttributeModifiers, ignoreElements, node }),
  );
}

interface IsImpureOptions extends Required<PurityOptions> {
  node: Node;
}

function isImpure({
  ignoreAttributeModifiers,
  ignoreElements,
  node,
}: IsImpureOptions): boolean {
  switch (node.type) {
    case 'tag': {
      return (
        !isIgnoredElement({ ignoreElements, node }) &&
        !(ignoreAttributeModifiers && node.next()?.type === 'attribute')
      );
    }
    // `*[hidden]` is `[hidden]`, so an attribute doesn't make it a modifier
    case 'universal': {
      return !isIgnoredElement({ ignoreElements, node });
    }
    case 'attribute': {
      return !isModifier({ ignoreAttributeModifiers, ignoreElements, node });
    }
    default: {
      return false;
    }
  }
}

// An attribute narrows what's before it in its compound, such as `&` or an
// allowed element, so it only counts as impure on its own, as in `[hidden]`
function isModifier({
  ignoreAttributeModifiers,
  ignoreElements,
  node,
}: IsImpureOptions): boolean {
  const previous = node.prev();

  if (!previous || previous.type === 'combinator') {
    return false;
  }

  if (previous.type === 'universal') {
    return isIgnoredElement({ ignoreElements, node: previous });
  }

  return (
    ignoreAttributeModifiers ||
    previous.type === 'nesting' ||
    isIgnoredElement({ ignoreElements, node: previous })
  );
}

interface IsIgnoredElementOptions {
  ignoreElements: readonly string[];
  node: Node;
}

// HTML element names match in any letter case
function isIgnoredElement({
  ignoreElements,
  node,
}: IsIgnoredElementOptions): boolean {
  const elementName = node.type === 'universal' ? '*' : node.value;

  return (
    (node.type === 'tag' || node.type === 'universal') &&
    elementName !== undefined &&
    ignoreElements.some(
      (ignored) => ignored.toLowerCase() === elementName.toLowerCase(),
    )
  );
}
