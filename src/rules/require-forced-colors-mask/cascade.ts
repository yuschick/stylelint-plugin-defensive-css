import type { Declaration, Root, Rule } from 'postcss';

import type { Condition, ElementKey } from '@package-lib/css-context';
import {
  ancestors,
  findSharedCondition,
  getCondition,
  getCoverage,
  getElementKeys,
  getOwnDeclarations,
  getParentDeclarations,
  isOwnedByParent,
  styleRules,
} from '@package-lib/css-context';

import type { BackgroundLayer } from './utils';
import {
  getReplacedLayers,
  getSetLayers,
  isColorAdjust,
  isColorAdjustOptOut,
  isImageMask,
  isKeptBackground,
  isMask,
} from './utils';

/** The declarations the rule reads, in source order, by the element they style */
type ElementDeclarations = ReadonlyMap<ElementKey, readonly Declaration[]>;

/** `::before` at the end of an element key, but not the `:hover` of `.a:hover` */
const pseudoElementPattern = /::[\w-]+$/;

interface ReplacedPaint {
  /** The rule whose element the background styles */
  ruleNode: Rule;
  /** The background that paints the mask */
  trigger: Declaration;
}

/**
 * Every background in `root` that paints a mask and that Forced Colors Mode
 * replaces, with nothing else that keeps the shape visible. A mask, its paint
 * and its fix may be in any rule with the same flat selector.
 */
export function getReplacedPaints(root: Root): ReplacedPaint[] {
  // Most files have no mask, so nothing is grouped until one does
  if (!hasImageMask(root)) {
    return [];
  }

  const ruleNodes = [...styleRules(root)].filter(
    // Its declarations are judged with its parent's, as the same element
    (ruleNode) => !isOwnedByParent(ruleNode),
  );
  const unreadableKeys = new Set<ElementKey>();
  const elementDecls = new Map<ElementKey, Declaration[]>();
  const triggerRules = new Map<Declaration, Rule>();

  for (const ruleNode of ruleNodes) {
    const { decls, unresolved } = getOwnDeclarations(ruleNode);

    if (unresolved.length === 0 && !decls.some(isRelevant)) {
      continue;
    }

    for (const elementKey of getRuleKeys(decls)) {
      if (unresolved.length > 0) {
        unreadableKeys.add(elementKey);
      }

      elementDecls.set(elementKey, [
        ...(elementDecls.get(elementKey) ?? []),
        ...decls.filter(isRelevant),
      ]);
    }

    for (const decl of decls) {
      if (getReplacedLayers(decl).length > 0) {
        triggerRules.set(decl, ruleNode);
      }
    }
  }

  const replacedTriggers = new Set(
    ruleNodes.flatMap((ruleNode) =>
      getReplacedTriggers({ elementDecls, ruleNode, unreadableKeys }),
    ),
  );

  return [...triggerRules]
    .filter(([trigger]) => replacedTriggers.has(trigger))
    .map(([trigger, ruleNode]) => ({ ruleNode, trigger }));
}

function hasImageMask(root: Root): boolean {
  let isFound = false;

  root.walkDecls(/mask/i, (decl) => {
    isFound ||= isImageMask(decl);
  });

  return isFound;
}

function isRelevant(decl: Declaration): boolean {
  return getSetLayers(decl).length > 0 || isMask(decl) || isColorAdjust(decl);
}

// Every declaration of a rule styles the same elements, so one is enough
function getRuleKeys(decls: readonly Declaration[]): ElementKey[] {
  const [firstDecl] = decls;

  return firstDecl ? getElementKeys(firstDecl) : [];
}

interface GetReplacedTriggersOptions {
  elementDecls: ElementDeclarations;
  ruleNode: Rule;
  unreadableKeys: ReadonlySet<ElementKey>;
}

function getReplacedTriggers({
  elementDecls,
  ruleNode,
  unreadableKeys,
}: GetReplacedTriggersOptions): Declaration[] {
  const { decls: ruleDecls } = getOwnDeclarations(ruleNode);

  if (
    !ruleDecls.some(
      (decl) => isImageMask(decl) || getReplacedLayers(decl).length > 0,
    )
  ) {
    return [];
  }

  const fromParents = getParentDeclarations(ruleNode);

  if (fromParents.unresolved.length > 0) {
    return [];
  }

  const parentDecls = withSharedDeclarations({
    decls: fromParents.decls,
    elementDecls,
  });
  const inheritedDecls = [...ancestors(ruleNode)]
    .filter((ancestor) => ancestor.type === 'rule')
    .reverse()
    .flatMap((ancestor) =>
      withSharedDeclarations({
        decls: getOwnDeclarations(ancestor).decls.slice(0, 1),
        elementDecls,
      }),
    );

  return getRuleKeys(ruleDecls)
    .filter((elementKey) => !unreadableKeys.has(elementKey))
    .flatMap((elementKey) => {
      const ownDecls = elementDecls.get(elementKey) ?? [];
      const decls = [...parentDecls, ...ownDecls];
      const colorAdjusts = [
        ...inheritedDecls,
        ...getHostDeclarations({ elementDecls, elementKey }),
        ...decls,
      ].filter(isColorAdjust);

      return decls.filter((trigger) =>
        decls.some(
          (mask) =>
            // Two declarations of the parent are judged with the parent
            (ownDecls.includes(trigger) || ownDecls.includes(mask)) &&
            isReplaced({ colorAdjusts, decls, mask, trigger }),
        ),
      );
    });
}

interface WithSharedDeclarationsOptions {
  decls: readonly Declaration[];
  elementDecls: ElementDeclarations;
}

// Adds the declarations from other rules that style every element `decls` do,
// such as those of a separate `@media (forced-colors: active) { .a {} }`
function withSharedDeclarations({
  decls,
  elementDecls,
}: WithSharedDeclarationsOptions): Declaration[] {
  const sharedDecls = decls.flatMap((decl) => {
    const [firstKey, ...otherKeys] = getElementKeys(decl);

    return firstKey === undefined
      ? []
      : (elementDecls.get(firstKey) ?? []).filter((other) =>
          otherKeys.every((elementKey) =>
            elementDecls.get(elementKey)?.includes(other),
          ),
        );
  });

  return [...new Set(sharedDecls)];
}

interface GetHostDeclarationsOptions {
  elementDecls: ElementDeclarations;
  elementKey: ElementKey;
}

// The declarations of the element a pseudo-element belongs to, and inherits from
function getHostDeclarations({
  elementDecls,
  elementKey,
}: GetHostDeclarationsOptions): readonly Declaration[] {
  if (
    typeof elementKey !== 'string' ||
    !pseudoElementPattern.test(elementKey)
  ) {
    return [];
  }

  return elementDecls.get(elementKey.replace(pseudoElementPattern, '')) ?? [];
}

interface IsReplacedOptions {
  /** Each `forced-color-adjust`, inherited ones first, so the closest wins */
  colorAdjusts: readonly Declaration[];
  /** The element's declarations in cascade order */
  decls: readonly Declaration[];
  mask: Declaration;
  trigger: Declaration;
}

// Whether `trigger` paints `mask` somewhere in Forced Colors Mode where it's
// replaced and nothing else is visible
function isReplaced({
  colorAdjusts,
  decls,
  mask,
  trigger,
}: IsReplacedOptions): boolean {
  const replacedLayers = getReplacedLayers(trigger);

  if (replacedLayers.length === 0 || !isImageMask(mask)) {
    return false;
  }

  const condition = findSharedCondition({
    conditions: [getCondition(trigger), getCondition(mask)],
    under: { feature: 'forced-colors', value: 'active' },
  });

  if (!condition) {
    return false;
  }

  const overrides = getOverrides({ decl: trigger, decls });
  const triggerLayers = getSetLayers(trigger);
  const replacements = [
    ...getOverrides({ decl: mask, decls }).filter(isMask),
    ...overrides.filter((decl) =>
      hasEveryLayer({ decl, layers: replacedLayers }),
    ),
  ];
  // One before `trigger` still shows when `trigger` sets another layer
  const keptBackgrounds = decls.filter(
    (decl) =>
      isKeptBackground(decl) &&
      (overrides.includes(decl) ||
        getSetLayers(decl).every((layer) => !triggerLayers.includes(layer))),
  );
  const optOuts = colorAdjusts.filter((decl) =>
    isColorAdjustOptOut({ decl, trigger }),
  );

  return (
    getCoverage({
      condition,
      within: [
        { feature: 'forced-colors', value: 'none' },
        ...replacements.map(getCondition),
        ...keptBackgrounds.map((decl) =>
          getWinningCondition({
            decl,
            overrides: getOverrides({ decl, decls }).filter((other) =>
              hasEveryLayer({ decl: other, layers: getSetLayers(decl) }),
            ),
          }),
        ),
        ...optOuts.map((decl) =>
          getWinningCondition({
            decl,
            overrides: getOverrides({ decl, decls: colorAdjusts }).filter(
              (other) => !optOuts.includes(other),
            ),
          }),
        ),
      ],
    }) === 'not-covered'
  );
}

interface HasEveryLayerOptions {
  decl: Declaration;
  layers: readonly BackgroundLayer[];
}

function hasEveryLayer({ decl, layers }: HasEveryLayerOptions): boolean {
  const setLayers = getSetLayers(decl);

  return layers.every((layer) => setLayers.includes(layer));
}

interface GetWinningConditionOptions {
  decl: Declaration;
  overrides: readonly Declaration[];
}

// When `decl` applies and none of `overrides` does
function getWinningCondition({
  decl,
  overrides,
}: GetWinningConditionOptions): Condition {
  return {
    kind: 'and',
    operands: [
      getCondition(decl),
      {
        kind: 'not',
        operand: { kind: 'or', operands: overrides.map(getCondition) },
      },
    ],
  };
}

interface GetOverridesOptions {
  decl: Declaration;
  /** In cascade order, `decl` included */
  decls: readonly Declaration[];
}

// The declarations that win over `decl` where both apply
function getOverrides({ decl, decls }: GetOverridesOptions): Declaration[] {
  const declIndex = decls.lastIndexOf(decl);

  return decls.filter((other, index) =>
    Boolean(other.important) === Boolean(decl.important)
      ? index > declIndex
      : other.important,
  );
}
