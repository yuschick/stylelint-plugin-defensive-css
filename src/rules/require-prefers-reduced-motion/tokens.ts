import type { Declaration, Root } from 'postcss';

import { getCondition, getCoverage } from '@package-lib/css-context';
import { getFunctions, getValueSource } from '@package-lib/css-values';
import type { ValueRange } from '@package-lib/css-values';

/**
 * The declaration of each custom property by its name, or `undefined` for one
 * whose value isn't certain, such as a theme's
 */
type Definitions = ReadonlyMap<string, Declaration | undefined>;

// Stylelint gives every file the same array while the reference files don't
// change
const definitionsByReferenceRoots = new WeakMap<readonly Root[], Definitions>();

interface GetReferenceDefinitionsOptions {
  /** Missing before Stylelint 17.9 */
  referenceRoots: readonly Root[] | undefined;
}

/** The custom properties defined in Stylelint's `referenceFiles` */
export function getReferenceDefinitions({
  referenceRoots = [],
}: GetReferenceDefinitionsOptions): Definitions {
  const known = definitionsByReferenceRoots.get(referenceRoots);

  if (known) {
    return known;
  }

  const definitions = getDefinitions({ roots: referenceRoots });

  definitionsByReferenceRoots.set(referenceRoots, definitions);

  return definitions;
}

interface GetDefinitionsOptions {
  known?: Definitions;
  roots: readonly Root[];
}

function getDefinitions({ known, roots }: GetDefinitionsOptions): Definitions {
  const definitions = new Map(known);

  for (const root of roots) {
    root.walkDecls(/^--/, (decl) => {
      const other = definitions.has(decl.prop)
        ? definitions.get(decl.prop)
        : decl;
      const isCertain =
        other?.value.trim() === decl.value.trim() && !isForMotion(decl);

      definitions.set(decl.prop, isCertain ? decl : undefined);
    });
  }

  return definitions;
}

// A token defined only for people who accept motion has no value for the others
function isForMotion(decl: Declaration): boolean {
  return (
    getCoverage({
      condition: getCondition(decl),
      within: [{ feature: 'prefers-reduced-motion', value: 'no-preference' }],
    }) !== 'not-covered'
  );
}

/** A `var()` replaced by its value, with where each is in its text */
interface Replacement {
  resolved: ValueRange;
  written: ValueRange;
}

/** A declaration to judge, with the one it stands for in the file */
export interface ResolvedDeclaration {
  /** In a copy of the file when any token was replaced */
  decl: Declaration;
  original: Declaration;
  replacements: readonly Replacement[];
}

interface ResolveTokensOptions {
  /** Finds the declarations to resolve, the same ones in a copy of `root` */
  getDecls: (root: Root) => Declaration[];
  referenceDefinitions: Definitions;
  root: Root;
}

/**
 * The declarations of `root` with each `var()` replaced by its value, in a copy
 * of `root`, so the rule judges tokens as if they were written out. A `var()`
 * whose value isn't certain stays as it is.
 */
export function resolveTokens({
  getDecls,
  referenceDefinitions,
  root,
}: ResolveTokensOptions): ResolvedDeclaration[] {
  const originals = getDecls(root);
  const definitions =
    referenceDefinitions.size > 0 && originals.some(hasReference)
      ? getDefinitions({ known: referenceDefinitions, roots: [root] })
      : new Map();
  const values = originals.map((decl) => resolveValue({ decl, definitions }));
  const hasReplacement = values.some(
    ({ replacements }) => replacements.length > 0,
  );
  const copies = hasReplacement ? getDecls(root.clone()) : originals;

  return originals.map((original, index) => {
    const decl = copies[index] ?? original;
    const { replacements = [], text = '' } = values[index] ?? {};

    if (replacements.length > 0) {
      decl.value = text;
    }

    return { decl, original, replacements };
  });
}

interface ToWrittenRangeOptions {
  range: ValueRange;
  replacements: readonly Replacement[];
}

/**
 * Where a part of a resolved value is in the file. A part of a token's value
 * is at the `var()` it came from.
 */
export function toWrittenRange({
  range,
  replacements,
}: ToWrittenRangeOptions): ValueRange {
  let { end, start } = range;

  for (const { resolved, written } of replacements) {
    const shift = written.end - resolved.end;

    if (range.start >= resolved.end) {
      start = range.start + shift;
    } else if (range.start >= resolved.start) {
      ({ start } = written);
    }

    if (range.end >= resolved.end) {
      end = range.end + shift;
    } else if (range.end > resolved.start) {
      ({ end } = written);
    }
  }

  return { end, start };
}

function hasReference(decl: Declaration): boolean {
  return /var\(/i.test(decl.value);
}

interface ResolveValueOptions {
  decl: Declaration;
  definitions: Definitions;
  /** The definitions being resolved, which a cycle comes back to */
  enclosing?: readonly Declaration[];
}

interface ResolvedValue {
  replacements: readonly Replacement[];
  text: string;
}

function resolveValue({
  decl,
  definitions,
  enclosing = [],
}: ResolveValueOptions): ResolvedValue {
  const source = getValueSource(decl);
  const replacements: Replacement[] = [];

  if (definitions.size === 0 || !hasReference(decl)) {
    return { replacements, text: source };
  }

  let position = 0;
  let text = '';

  for (const { args, end, name, start } of getFunctions(decl)) {
    const definition =
      name === 'var' ? definitions.get(args[0] ?? '') : undefined;

    // One before `position` is in the fallback of a `var()` replaced already
    if (!definition || start < position || enclosing.includes(definition)) {
      continue;
    }

    const value = resolveValue({
      decl: definition,
      definitions,
      enclosing: [...enclosing, definition],
    });

    text += source.slice(position, start);

    const resolvedStart = text.length;

    // Spaces, because a value never joins what is beside it
    text += ` ${value.text} `;
    replacements.push({
      resolved: { end: text.length, start: resolvedStart },
      written: { end, start },
    });
    position = end;
  }

  return { replacements, text: text + source.slice(position) };
}
