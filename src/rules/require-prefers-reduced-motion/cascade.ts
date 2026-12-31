import type { AtRule, Declaration } from 'postcss';

import type { Condition, ElementKey } from '@package-lib/css-context';
import {
  findSharedCondition,
  getCondition,
  getCoverage,
  getElementKeys,
  getOverrides,
  getOwner,
} from '@package-lib/css-context';
import { findKeywords } from '@package-lib/css-values';
import { normalizeProperty } from '@package-utils/property';

import type { Keyframes, MotionPart } from './utils';
import {
  getMotionParts,
  getScrolledAnimations,
  hasTransitionDuration,
  isAnimationStop,
  isMovingKeyframes,
  isScrollStop,
} from './utils';

/**
 * The declarations about motion in a file, and each `display`, by the element
 * they style
 */
export type MotionDeclarations = ReadonlyMap<
  ElementKey,
  readonly Declaration[]
>;

/** `::before` at the end of an element key, which gives it two colons */
const pseudoElementPattern = /::[\w-]+$/;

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

  return `*${pseudoElement}`;
}

interface CanPlayOptions {
  /** The declaration `part` is in */
  decl: Declaration;
  keyframes: Keyframes;
  motionDecls: MotionDeclarations;
  part: MotionPart;
}

/**
 * Whether `part` can cause motion for someone who prefers reduced motion:
 * nothing guards it, and no other declaration turns it off, for at least one
 * element of `decl`.
 */
export function canPlay({
  decl,
  keyframes,
  motionDecls,
  part,
}: CanPlayOptions): boolean {
  return getMotionElementKeys(decl).some((elementKey) => {
    const elementDecls = motionDecls.get(elementKey) ?? [];
    const resetDecls =
      typeof elementKey === 'string'
        ? (motionDecls.get(toUniversalKey(elementKey)) ?? [])
        : [];
    const hidingDecls = getHidingDeclarations({ elementKey, motionDecls });
    const context = { elementDecls, hidingDecls, resetDecls };

    if (part.kind === 'scrollAnimation') {
      return canScroll({ ...context, decl, keyframes, motionDecls, part });
    }

    if (part.kind !== 'transition') {
      return canApply({
        nodes: [decl, decl],
        overrides: getMotionOverrides({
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
          nodes: [decl, durationDecl],
          overrides: [
            ...getMotionOverrides({
              ...context,
              canOverride: (other) =>
                isTransitionSetter({ decl: other, longhand: 'property' }),
              decl,
            }),
            ...getMotionOverrides({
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

interface CanScrollOptions extends CanPlayOptions, ElementDeclarations {}

// A timeline plays the animations that any declaration names, its keyframes
// permitting
function canScroll({
  decl,
  elementDecls,
  hidingDecls,
  keyframes,
  motionDecls,
  part,
  resetDecls,
}: CanScrollOptions): boolean {
  const context = { elementDecls, hidingDecls, resetDecls };

  return elementDecls.filter(isAnimationSetter).some((nameDecl) => {
    const overrides = [
      ...getMotionOverrides({
        ...context,
        canOverride: isTimelineSetter,
        decl,
      }),
      ...getMotionOverrides({
        ...context,
        canOverride: (other) =>
          isAnimationSetter(other) ||
          isAnimationStop(other) ||
          isScrollStop(other),
        decl: nameDecl,
      }),
    ];

    return getScrolledAnimations({
      index: part.index,
      keyframes,
      nameDecl,
      timelineDecl: decl,
    }).some(
      ({ index, keyframesAtRules }) =>
        keyframesAtRules.some(
          (atRule, atRuleIndex) =>
            isMovingKeyframes(atRule) &&
            canApply({
              nodes: [decl, nameDecl, atRule],
              // The last `@keyframes` of a name replaces the others
              overrides: [
                ...overrides,
                ...keyframesAtRules.slice(atRuleIndex + 1),
              ],
            }),
        ) &&
        // Its duration is reported already, and one guard fixes both
        !getMotionParts(nameDecl).some(
          (namePart) =>
            namePart.index === index &&
            canPlay({ decl: nameDecl, keyframes, motionDecls, part: namePart }),
        ),
    );
  });
}

// `animation` resets the timeline too
function isTimelineSetter(decl: Declaration): boolean {
  return ['animation', 'animation-timeline'].includes(
    normalizeProperty(decl.prop),
  );
}

function isAnimationSetter(decl: Declaration): boolean {
  return ['animation', 'animation-name'].includes(normalizeProperty(decl.prop));
}

interface CanApplyOptions {
  /** The declarations, and any `@keyframes`, that cause the motion together */
  nodes: readonly [Declaration, ...(AtRule | Declaration)[]];
  overrides: readonly (AtRule | Declaration)[];
}

function canApply({ nodes, overrides }: CanApplyOptions): boolean {
  const [firstNode, ...otherNodes] = nodes;
  const condition = otherNodes.reduce<Condition | undefined>(
    (shared, node) =>
      shared &&
      findSharedCondition({
        conditions: [shared, getCondition(node)],
        under: { feature: 'prefers-reduced-motion', value: 'reduce' },
      }),
    getCondition(firstNode),
  );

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

interface ElementDeclarations {
  /** The declarations for the same selector */
  elementDecls: readonly Declaration[];
  /** The declarations that hide the element for reduced motion */
  hidingDecls: readonly Declaration[];
  /** The declarations for every element, such as in `* {}` */
  resetDecls: readonly Declaration[];
}

interface GetMotionOverridesOptions extends ElementDeclarations {
  canOverride: (other: Declaration) => boolean;
  decl: Declaration;
}

// The declarations that win over `decl` where both apply, or hide its element,
// which stops any motion. Any selector is more specific than `*`, so a reset
// wins only when it alone is `!important`
function getMotionOverrides({
  canOverride,
  decl,
  elementDecls,
  hidingDecls,
  resetDecls,
}: GetMotionOverridesOptions): Declaration[] {
  return [
    ...[
      ...getOverrides({ decl, decls: elementDecls }),
      ...resetDecls.filter((other) => other.important && !decl.important),
    ].filter(canOverride),
    ...hidingDecls,
  ];
}

interface GetHidingDeclarationsOptions {
  elementKey: ElementKey;
  motionDecls: MotionDeclarations;
}

// Each `display: none` for `reduce` that hides the element, or the one its
// pseudo-element is in. Any other is likely to be undone by another selector,
// such as `.modal.open`.
function getHidingDeclarations({
  elementKey,
  motionDecls,
}: GetHidingDeclarationsOptions): Declaration[] {
  const elementKeys =
    typeof elementKey === 'string'
      ? new Set([elementKey, elementKey.replace(pseudoElementPattern, '')])
      : [elementKey];

  return [...elementKeys].flatMap((key) => {
    const displayDecls = (motionDecls.get(key) ?? []).filter(
      ({ prop }) => normalizeProperty(prop) === 'display',
    );

    return displayDecls.filter(
      (decl) =>
        isHidden(decl) &&
        getCoverage({
          condition: getCondition(decl),
          within: [{ feature: 'prefers-reduced-motion', value: 'reduce' }],
        }) === 'covered' &&
        getOverrides({ decl, decls: displayDecls }).every(isHidden),
    );
  });
}

function isHidden(displayDecl: Declaration): boolean {
  return findKeywords(displayDecl)?.join(' ') === 'none';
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
