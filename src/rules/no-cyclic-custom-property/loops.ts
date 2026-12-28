import type { Declaration } from 'postcss';

import { findLayer, getCondition, getCoverage } from '@package-lib/css-context';

import type { Reference } from './utils';
import { getReferences } from './utils';

/** A declaration in a loop, with its reference to the next one */
interface LoopLink {
  decl: Declaration;
  reference: Reference;
}

/** A declaration, with what it refers to besides itself */
interface LinkedDecl {
  decl: Declaration;
  references: Reference[];
}

interface GetLoopsOptions {
  /**
   * Every declaration of an element, its parents' before its own, in source
   * order
   */
  decls: readonly Declaration[];
  /** The declarations of the rule itself, one of which must be in each loop */
  ownDecls: readonly Declaration[];
}

/**
 * Each loop through two or more custom properties of one element, such as
 * `--one: var(--two); --two: var(--one)`. It starts at its last declaration,
 * and each link refers to the next, and the last to the first.
 *
 * Only a loop that must happen is given: its declarations apply together, no
 * other declaration replaces one of them, and at most one link is conditional.
 * With two, as when `--left` and `--right` are each other's fallback, setting
 * either one gives both a value.
 */
export function getLoops({ decls, ownDecls }: GetLoopsOptions): LoopLink[][] {
  const linkedDecls = getLinkedDecls(
    decls
      .filter(({ prop }) => prop.startsWith('--'))
      .map((decl) => ({
        decl,
        references: getReferences(decl).filter(
          ({ name }) => name !== decl.prop,
        ),
      })),
  );
  const declsByProp = Map.groupBy(linkedDecls, ({ decl }) => decl.prop);
  const loops = new Map<string, LoopLink[]>();

  for (const start of linkedDecls) {
    const loop = findShortestLoop({ declsByProp, start });

    if (!loop) {
      continue;
    }

    const indexes = loop.map(({ decl }) => decls.indexOf(decl));
    const last = indexes.indexOf(Math.max(...indexes));

    // The same loop is found from each of its declarations
    loops.set(indexes.toSorted((first, second) => first - second).join(), [
      ...loop.slice(last),
      ...loop.slice(0, last),
    ]);
  }

  return [...loops.values()].filter(
    (loop) =>
      loop.some(({ decl }) => ownDecls.includes(decl)) &&
      isCertain({ decls, loop }),
  );
}

// Leaves out each declaration that refers to none of the others, until nothing
// changes, so design tokens without a loop never reach the search
function getLinkedDecls(linkedDecls: LinkedDecl[]): LinkedDecl[] {
  const props = new Set(linkedDecls.map(({ decl }) => decl.prop));
  const remaining = linkedDecls.filter(({ references }) =>
    references.some(({ name }) => props.has(name)),
  );

  return remaining.length === linkedDecls.length
    ? remaining
    : getLinkedDecls(remaining);
}

interface FindShortestLoopOptions {
  declsByProp: ReadonlyMap<string, readonly LinkedDecl[]>;
  start: LinkedDecl;
}

function findShortestLoop({
  declsByProp,
  start,
}: FindShortestLoopOptions): LoopLink[] | undefined {
  const visited = new Set<LinkedDecl>();
  const paths: { current: LinkedDecl; links: LoopLink[] }[] = [
    { current: start, links: [] },
  ];

  // The list grows as it's read, so the shortest paths come first
  for (const { current, links } of paths) {
    for (const reference of current.references) {
      const path = [...links, { decl: current.decl, reference }];

      if (reference.name === start.decl.prop) {
        return path;
      }

      for (const next of declsByProp.get(reference.name) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          paths.push({ current: next, links: path });
        }
      }
    }
  }

  return undefined;
}

interface IsCertainOptions {
  decls: readonly Declaration[];
  loop: readonly LoopLink[];
}

function isCertain({ decls, loop }: IsCertainOptions): boolean {
  if (loop.filter(({ reference }) => reference.isConditional).length > 1) {
    return false;
  }

  const conditions = loop.map(({ decl }) => getCondition(decl));
  // Where one of them applies only when all the others do too
  const sharedCondition = conditions.find((condition) =>
    conditions.every(
      (other) => getCoverage({ condition, within: [other] }) === 'covered',
    ),
  );

  if (!sharedCondition) {
    return false;
  }

  const [replacement, ...otherReplacements] = decls
    .filter((other) =>
      loop.some(({ decl }) => canReplace({ decl, decls, other })),
    )
    .map(getCondition);

  return (
    !replacement ||
    getCoverage({
      condition: sharedCondition,
      within: [replacement, ...otherReplacements],
    }) === 'not-covered'
  );
}

interface CanReplaceOptions {
  decl: Declaration;
  decls: readonly Declaration[];
  other: Declaration;
}

// Whether `other` wins over `decl` where both apply, or may, since the order of
// layers can be set in another file
function canReplace({ decl, decls, other }: CanReplaceOptions): boolean {
  if (other === decl || other.prop !== decl.prop) {
    return false;
  }

  if (Boolean(other.important) !== Boolean(decl.important)) {
    return Boolean(other.important);
  }

  return (
    getLayerKey(other) !== getLayerKey(decl) ||
    decls.indexOf(other) > decls.indexOf(decl)
  );
}

function getLayerKey(decl: Declaration): string {
  return JSON.stringify(findLayer(decl) ?? null);
}
