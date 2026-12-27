import type { Declaration } from 'postcss';

import type { ElementKey } from '@package-lib/css-context';
import {
  findSharedCondition,
  getCondition,
  getCoverage,
  getElementKeys,
  getOwner,
} from '@package-lib/css-context';
import { normalizeProperty } from '@package-utils/property';

import type { MotionPart } from './utils';
import { hasTransitionDuration, isAnimationStop } from './utils';

/** The declarations about motion in a file, by the element they style */
export type MotionDeclarations = ReadonlyMap<
  ElementKey,
  readonly Declaration[]
>;

/** `::before` or legacy `:after`, at the end of a selector, but not `:hover` */
const pseudoElementPattern = /(?:::[\w-]+|:(?:after|before))$/i;

/** Groups `decls`, in source order, by each element they style */
export function groupByElement(
  decls: readonly Declaration[],
): MotionDeclarations {
  const groups = new Map<ElementKey, Declaration[]>();

  for (const decl of decls) {
    for (const elementKey of getMotionElementKeys(decl)) {
      const group = groups.get(elementKey);

      if (group) {
        group.push(decl);
      } else {
        groups.set(elementKey, [decl]);
      }
    }
  }

  return groups;
}

function getMotionElementKeys(decl: Declaration): ElementKey[] {
  // Every `@view-transition` describes the same page
  if (getOwner(decl).kind === 'descriptors') {
    return ['@view-transition'];
  }

  // `::before` is `*::before`
  return getElementKeys(decl).map((elementKey) =>
    typeof elementKey === 'string' &&
    elementKey.replace(pseudoElementPattern, '') === ''
      ? toUniversalKey(elementKey)
      : elementKey,
  );
}

// The key of every element, or of every pseudo-element such as `*::before`
function toUniversalKey(elementKey: string): string {
  const pseudoElement = pseudoElementPattern.exec(elementKey)?.[0] ?? '';

  return `*${pseudoElement.replace(/^:+/, '::').toLowerCase()}`;
}

interface CanPlayOptions {
  /** The declaration `part` is in */
  decl: Declaration;
  motionDecls: MotionDeclarations;
  part: MotionPart;
}

/**
 * Whether `part` can cause motion for someone who prefers reduced motion:
 * nothing guards it, and no other declaration turns it off, for at least one
 * element of `decl`.
 */
export function canPlay({ decl, motionDecls, part }: CanPlayOptions): boolean {
  return getMotionElementKeys(decl).some((elementKey) => {
    const elementDecls = motionDecls.get(elementKey) ?? [];
    const resetDecls =
      typeof elementKey === 'string'
        ? (motionDecls.get(toUniversalKey(elementKey)) ?? [])
        : [];
    const context = { elementDecls, resetDecls };

    if (part.kind !== 'transition') {
      return canApply({
        decls: [decl, decl],
        overrides: getOverrides({
          ...context,
          canOverride: getOverrideTest(decl),
          decl,
        }),
      });
    }

    // A transition moves a property with the duration of any declaration that
    // sets one, its own shorthand included
    return elementDecls.some(
      (durationDecl) =>
        isTransitionSetter({ decl: durationDecl, longhand: 'duration' }) &&
        hasTransitionDuration({
          decl: durationDecl,
          index: part.index,
          propertyDecl: decl,
        }) &&
        canApply({
          decls: [decl, durationDecl],
          overrides: [
            ...getOverrides({
              ...context,
              canOverride: (other) =>
                isTransitionSetter({ decl: other, longhand: 'property' }),
              decl,
            }),
            ...getOverrides({
              ...context,
              canOverride: (other) =>
                isTransitionSetter({ decl: other, longhand: 'duration' }),
              decl: durationDecl,
            }),
          ],
        }),
    );
  });
}

interface CanApplyOptions {
  /** The declarations that cause the motion together */
  decls: readonly [Declaration, Declaration];
  overrides: readonly Declaration[];
}

function canApply({ decls, overrides }: CanApplyOptions): boolean {
  const [first, second] = decls;
  const condition = findSharedCondition({
    conditions: [getCondition(first), getCondition(second)],
    under: { feature: 'prefers-reduced-motion', value: 'reduce' },
  });

  return (
    condition !== undefined &&
    getCoverage({
      condition,
      within: [
        { feature: 'prefers-reduced-motion', value: 'no-preference' },
        ...overrides.map(getCondition),
      ],
    }) === 'not-covered'
  );
}

interface GetOverridesOptions {
  canOverride: (other: Declaration) => boolean;
  decl: Declaration;
  /** The declarations for the same selector as `decl`, which it's one of */
  elementDecls: readonly Declaration[];
  /** The declarations for every element, such as in `* {}` */
  resetDecls: readonly Declaration[];
}

// The declarations that win over `decl` where both apply. Any selector is more
// specific than `*`, so a reset wins only when it alone is `!important`
function getOverrides({
  canOverride,
  decl,
  elementDecls,
  resetDecls,
}: GetOverridesOptions): Declaration[] {
  const declIndex = elementDecls.indexOf(decl);

  return [
    ...elementDecls.filter((other, index) =>
      Boolean(other.important) === Boolean(decl.important)
        ? index > declIndex
        : other.important,
    ),
    ...resetDecls.filter((other) => other.important && !decl.important),
  ].filter(canOverride);
}

interface IsTransitionSetterOptions {
  decl: Declaration;
  longhand: 'duration' | 'property';
}

function isTransitionSetter({
  decl,
  longhand,
}: IsTransitionSetterOptions): boolean {
  const prop = normalizeProperty(decl.prop);

  return prop === 'transition' || prop === `transition-${longhand}`;
}

/** The properties that set the same thing, by any of them */
const relatedProperties: readonly ReadonlySet<string>[] = [
  new Set(['animation', 'animation-duration']),
  new Set(['background', 'background-attachment']),
];

// Whether a declaration replaces what `decl` sets. One that causes motion of
// its own is reported itself
function getOverrideTest(decl: Declaration): (other: Declaration) => boolean {
  const prop = normalizeProperty(decl.prop);
  const overridingProperties =
    relatedProperties.find((properties) => properties.has(prop)) ??
    new Set([prop]);

  return (other) =>
    overridingProperties.has(normalizeProperty(other.prop)) ||
    (overridingProperties.has('animation') && isAnimationStop(other));
}
