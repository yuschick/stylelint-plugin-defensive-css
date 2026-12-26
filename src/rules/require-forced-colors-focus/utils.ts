import type { Declaration } from 'postcss';
import type { Pseudo, Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import type { Condition } from '@package-lib/css-context';
import { getCondition, getCoverage } from '@package-lib/css-context';
import { getCompound, getUsedPseudoClasses } from '@package-lib/css-selectors';
import type { ValuePart } from '@package-lib/css-values';
import { findKeywords, getValueParts } from '@package-lib/css-values';
import { globalKeywords } from '@package-utils/css';
import { normalizeProperty } from '@package-utils/property';

/**
 * Whether `selector` styles a focused element itself, so `:focus` or
 * `:focus-visible` tests its subject, as in `.a:focus` or `.a:is(:focus)`, but
 * not `.a:focus > .b`, `.a:focus::before` or `.a:has(:focus)`
 */
export function isFocusSelector(selector: Selector): boolean {
  return [
    ...getUsedPseudoClasses({ name: ':focus', selector }),
    ...getUsedPseudoClasses({ name: ':focus-visible', selector }),
  ].some(isSubjectTest);
}

function isSubjectTest(pseudo: Pseudo): boolean {
  const compound = getCompound(pseudo);

  // A combinator after it, or a pseudo-element, styles something else
  if (
    compound.at(-1)?.next() ||
    compound.some((node) => parser.isPseudoElement(node))
  ) {
    return false;
  }

  const enclosingPseudo = pseudo.parent?.parent;

  return (
    !parser.isPseudoClass(enclosingPseudo) ||
    (/^:(?:is|where)$/i.test(enclosingPseudo.value) &&
      isSubjectTest(enclosingPseudo))
  );
}

type OutlineLonghand = 'style' | 'width';

/**
 * Keywords that give an outline a style, or take one from elsewhere
 * https://drafts.csswg.org/css-ui/#outline-style
 */
const shownStyles = new Set([
  ...globalKeywords,
  'auto',
  'dashed',
  'dotted',
  'double',
  'groove',
  'inset',
  'outset',
  'ridge',
  'solid',
]);

/** An outline's initial style is `none`, and it isn't inherited */
const removedStyles = new Set(['initial', 'none', 'unset']);

interface FindOutlineStateOptions {
  decl: Declaration;
  longhand: OutlineLonghand;
}

/**
 * What `decl` does to the outline's style or width: `removed` when it hides
 * the outline, `set` when it shows it or may, and `undefined` when it sets
 * something else. An outline needs both to show, so `outline: 0` isn't undone
 * by `outline-style: solid`.
 */
export function findOutlineState({
  decl,
  longhand,
}: FindOutlineStateOptions): 'removed' | 'set' | undefined {
  const prop = normalizeProperty(decl.prop);

  if (prop !== 'outline' && prop !== `outline-${longhand}`) {
    return undefined;
  }

  const parts = getValueParts(decl);
  const isRemoved =
    longhand === 'width'
      ? parts.some(isZero)
      : parts.some((part) => hasKeyword({ keywords: removedStyles, part })) ||
        (prop === 'outline' && isMissingStyle(parts));

  return isRemoved ? 'removed' : 'set';
}

// The shorthand resets a style it leaves out to `none`, as in `outline: 0`
function isMissingStyle(parts: readonly ValuePart[]): boolean {
  return (
    parts.length > 0 &&
    parts.every(
      (part) =>
        isAuthorColorFunction(part) ||
        (part.kind !== 'function' &&
          part.kind !== 'unknown' &&
          !hasKeyword({ keywords: shownStyles, part })),
    )
  );
}

function isZero(part: ValuePart): boolean {
  return part.kind === 'length' && part.value === 0;
}

interface HasKeywordOptions {
  keywords: ReadonlySet<string>;
  part: ValuePart;
}

function hasKeyword({ keywords, part }: HasKeywordOptions): boolean {
  return part.kind === 'keyword' && keywords.has(part.keyword);
}

/**
 * Functions that give a color of the author's own, never a system color
 * https://drafts.csswg.org/css-color/#color-functions
 */
const authorColorFunctions = new Set([
  'color',
  'color-mix',
  'hsl',
  'hsla',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'rgb',
  'rgba',
]);

function isAuthorColorFunction(part: ValuePart): boolean {
  return part.kind === 'function' && authorColorFunctions.has(part.name);
}

/**
 * Keywords that are, or may be, a system color, which forced colors keep. The
 * deprecated names are system colors too.
 * https://drafts.csswg.org/css-color/#css-system-colors
 */
const possibleSystemColors = new Set([
  ...globalKeywords,
  'accentcolor',
  'accentcolortext',
  'activeborder',
  'activecaption',
  'activetext',
  'appworkspace',
  'background',
  'buttonborder',
  'buttonface',
  'buttonhighlight',
  'buttonshadow',
  'buttontext',
  'canvas',
  'canvastext',
  'captiontext',
  'currentcolor',
  'field',
  'fieldtext',
  'graytext',
  'highlight',
  'highlighttext',
  'inactiveborder',
  'inactivecaption',
  'inactivecaptiontext',
  'infobackground',
  'infotext',
  'linktext',
  'mark',
  'marktext',
  'menu',
  'menutext',
  'scrollbar',
  'selecteditem',
  'selecteditemtext',
  'threeddarkshadow',
  'threedface',
  'threedhighlight',
  'threedlightshadow',
  'threedshadow',
  'visitedtext',
  'window',
  'windowframe',
  'windowtext',
]);

// Such as `blue`, `#00f` or `transparent`, which forced colors replace
function isAuthorColor(part: ValuePart): boolean {
  return (
    part.kind === 'hash' ||
    isAuthorColorFunction(part) ||
    (part.kind === 'keyword' && !possibleSystemColors.has(part.keyword))
  );
}

/**
 * A property that sets the width, style or color of a border, such as
 * `border`, `border-top` or `border-inline-end-width`, but not
 * `border-radius` or `border-image`, which Forced Colors Mode may not show
 */
const borderPattern =
  /^border(?:-(?:top|right|bottom|left|(?:block|inline)(?:-(?:start|end))?))?(?:-(?<longhand>width|style|color))?$/;

const noShadowKeywords = new Set(['none', ...globalKeywords]);

const invisibleBorderKeywords = new Set(['hidden', 'none']);

/**
 * Whether `decl` gives an element a border that shows in Forced Colors Mode, on
 * any side, or may. A `transparent` border shows, because forced colors
 * replace its color. A color on its own, such as `border-color: blue`, is
 * replaced too, so it marks nothing unless it's a system color.
 *
 * A longhand such as `border-width: 0 0 2px` has a value for each side, so one
 * visible part is enough, while every part of a shorthand is needed.
 * https://drafts.csswg.org/css-color-adjust/#forced-colors-properties
 */
export function isVisibleBorder(decl: Declaration): boolean {
  const match = borderPattern.exec(normalizeProperty(decl.prop));

  if (!match) {
    return false;
  }

  const parts = getValueParts(decl);
  const longhand = match.groups?.longhand;

  if (longhand === undefined) {
    return !parts.some(isInvisibleBorderPart);
  }

  return !parts.every(
    longhand === 'color' ? isAuthorColor : isInvisibleBorderPart,
  );
}

function isInvisibleBorderPart(part: ValuePart): boolean {
  return (
    isZero(part) || hasKeyword({ keywords: invisibleBorderKeywords, part })
  );
}

function isBoxShadow(decl: Declaration): boolean {
  return normalizeProperty(decl.prop) === 'box-shadow';
}

/**
 * Whether `decl` is a `box-shadow` that draws one. A value the plugin can't
 * read, such as `var(--ring)`, counts, because Forced Colors Mode removes
 * whatever it holds.
 */
export function isVisibleBoxShadow(decl: Declaration): boolean {
  if (!isBoxShadow(decl)) {
    return false;
  }

  const parts = getValueParts(decl);

  return (
    !parts.every(isZero) &&
    !parts.some((part) => hasKeyword({ keywords: noShadowKeywords, part }))
  );
}

/**
 * Whether `decl` opts the element out of Forced Colors Mode, or may, so its
 * `box-shadow` stays
 * https://drafts.csswg.org/css-color-adjust/#forced-color-adjust-prop
 */
export function isForcedColorsOptOut(decl: Declaration): boolean {
  return (
    normalizeProperty(decl.prop) === 'forced-color-adjust' &&
    !findKeywords(decl)?.some(
      (keyword) => keyword === 'auto' || keyword === 'preserve-parent-color',
    )
  );
}

/** Where forced colors apply, whatever else `condition` asks for */
function toForcedColorsCondition(condition: Condition): Condition {
  return {
    kind: 'and',
    operands: [
      condition,
      { feature: 'forced-colors', kind: 'feature', value: 'active' },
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
  const declIndex = decls.indexOf(decl);

  return decls.filter((other, index) =>
    Boolean(other.important) === Boolean(decl.important)
      ? index > declIndex
      : other.important,
  );
}

interface IsUnsafeBoxShadowOptions {
  /** The element's declarations in cascade order, `trigger` included */
  decls: readonly Declaration[];
  /** The focus rule's own declarations, since only these mark focus */
  ownDecls: readonly Declaration[];
  /** A `box-shadow` from `ownDecls` */
  trigger: Declaration;
}

/**
 * Whether `trigger` applies somewhere in Forced Colors Mode where the outline
 * is removed and nothing else marks focus.
 */
export function isUnsafeBoxShadow({
  decls,
  ownDecls,
  trigger,
}: IsUnsafeBoxShadowOptions): boolean {
  const triggerCondition = getCondition(trigger);
  const safeConditions = [
    ...getOverrides({ decl: trigger, decls }).filter(isBoxShadow),
    ...ownDecls.filter(isVisibleBorder),
    ...decls.filter(isForcedColorsOptOut),
  ].map(getCondition);

  return (['style', 'width'] satisfies OutlineLonghand[]).some((longhand) =>
    decls.some((removal) => {
      if (findOutlineState({ decl: removal, longhand }) !== 'removed') {
        return false;
      }

      const condition = findSharedCondition([
        triggerCondition,
        getCondition(removal),
      ]);

      if (!condition) {
        return false;
      }

      const restoredConditions = getOverrides({ decl: removal, decls })
        .filter((decl) => findOutlineState({ decl, longhand }) === 'set')
        .map(getCondition);

      return (
        getCoverage({
          condition,
          within: [
            { feature: 'forced-colors', value: 'none' },
            ...safeConditions,
            ...restoredConditions,
          ],
        }) === 'not-covered'
      );
    }),
  );
}

// Where both conditions apply in Forced Colors Mode, when one is within the
// other. Otherwise they may never apply together, as with two width ranges
function findSharedCondition(
  conditions: readonly [Condition, Condition],
): Condition | undefined {
  const [first, second] = conditions;

  return [
    { inner: first, outer: second },
    { inner: second, outer: first },
  ]
    .map(({ inner, outer }) => ({
      condition: toForcedColorsCondition(inner),
      outer,
    }))
    .find(
      ({ condition, outer }) =>
        getCoverage({ condition, within: [outer] }) === 'covered',
    )?.condition;
}
