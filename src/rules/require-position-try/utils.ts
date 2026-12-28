/** An edge of an element, where `start` is its top or left */
type Edge = 'end' | 'start';

/**
 * The edges each inset property sets, in the order of its values. A logical
 * property is read in the default horizontal, left-to-right writing mode,
 * since the plugin can't know the writing mode.
 */
const insetEdges: ReadonlyMap<string, readonly Edge[]> = new Map<
  string,
  readonly Edge[]
>([
  ['bottom', ['end']],
  ['inset', ['start', 'end', 'end', 'start']],
  ['inset-block', ['start', 'end']],
  ['inset-block-end', ['end']],
  ['inset-block-start', ['start']],
  ['inset-inline', ['start', 'end']],
  ['inset-inline-end', ['end']],
  ['inset-inline-start', ['start']],
  ['left', ['start']],
  ['right', ['end']],
  ['top', ['start']],
]);

/**
 * The sides of an anchor that put the whole element beside it, for each edge.
 * https://drafts.csswg.org/css-anchor-position/#anchor-pos
 */
const farSides: Record<Edge, ReadonlySet<string>> = {
  end: new Set(['0%', 'left', 'outside', 'self-start', 'start', 'top']),
  start: new Set(['100%', 'bottom', 'end', 'outside', 'right', 'self-end']),
};

/**
 * The `position-area` keywords for a row or column beside the anchor. `center`
 * and `span-*` include the anchor. Browsers shipped `x-self-start` before it
 * became `self-x-start`.
 * https://drafts.csswg.org/css-anchor-position/#typedef-position-area
 */
const outerAreaPattern =
  /^(?:bottom|left|right|top|(?:self-)?(?:(?:block|inline|x|y)-)?(?:end|start)|[xy]-self-(?:end|start))$/;

/** Whether a `position-area` puts the element beside its anchor. */
export function isOuterArea(keywords: readonly string[]): boolean {
  return keywords.some((keyword) => outerAreaPattern.test(keyword));
}

/** Whether `prop`, from `normalizeProperty()`, is an inset such as `top`. */
export function isInset(prop: string): boolean {
  return insetEdges.has(prop);
}

interface IsOuterInsetOptions {
  /** The property, from `normalizeProperty()` */
  prop: string;
  /** The anchor sides of each of its values, from `getAnchorSides()` */
  sides: readonly (readonly string[])[];
}

/**
 * Whether an inset puts the element beside its anchor, because one of its
 * edges is at the anchor's far side, such as `top: anchor(bottom)`. An edge at
 * the near side, such as `top: anchor(top)`, lies on the anchor.
 */
export function isOuterInset({ prop, sides }: IsOuterInsetOptions): boolean {
  const edges = insetEdges.get(prop) ?? [];

  if (sides.length > edges.length) {
    return false;
  }

  return edges.some((edge, index) => {
    // A missing value is the opposite edge's, or else the first
    const edgeSides = sides[index] ?? sides[index - 2] ?? sides[0] ?? [];

    return edgeSides.some((side) => farSides[edge].has(side));
  });
}
