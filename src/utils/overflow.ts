/**
 * A physical axis. A logical property is read in the default horizontal
 * writing mode, so inline is `x` and block is `y`, since the plugin can't know
 * the writing mode.
 */
export type Axis = 'x' | 'y';

/**
 * Values that let a box scroll. `overlay` is a legacy alias of `auto`.
 * https://drafts.csswg.org/css-overflow/#overflow-control
 */
const scrollableKeywords = new Set(['auto', 'overlay', 'scroll']);

interface GetScrollableAxesOptions {
  /** The value's keywords, from `findKeywords()` */
  keywords: readonly string[];
  /** The property, from `normalizeProperty()` */
  prop: string;
}

/**
 * The axes an `overflow` declaration lets scroll. The shorthand's first value
 * is the x axis, and its second, if any, the y axis, so `overflow: hidden
 * auto` scrolls only y.
 */
export function getScrollableAxes(options: GetScrollableAxesOptions): Axis[] {
  return getValuesByAxis(options)
    .filter(([, value]) => scrollableKeywords.has(value))
    .map(([axis]) => axis);
}

function getValuesByAxis({
  keywords,
  prop,
}: GetScrollableAxesOptions): [Axis, string][] {
  const [first, second, ...rest] = keywords;

  if (first === undefined || rest.length > 0) {
    return [];
  }

  if (prop === 'overflow') {
    return [
      ['x', first],
      ['y', second ?? first],
    ];
  }

  const axis = findLonghandAxis({ prefix: 'overflow', prop });

  return axis && second === undefined ? [[axis, first]] : [];
}

/**
 * The axes an `overscroll-behavior` property sets. Any value is an explicit
 * choice, including `auto`.
 */
interface FindLonghandAxisOptions {
  /** The shorthand, such as `overflow` */
  prefix: string;
  /** The property, from `normalizeProperty()` */
  prop: string;
}

/**
 * The axis of a longhand of `prefix`: `x` for `-x` and `-inline`, and `y` for
 * `-y` and `-block`, or `undefined` for any other property, the shorthand
 * included.
 */
export function findLonghandAxis({
  prefix,
  prop,
}: FindLonghandAxisOptions): Axis | undefined {
  switch (prop) {
    case `${prefix}-x`:
    case `${prefix}-inline`: {
      return 'x';
    }
    case `${prefix}-y`:
    case `${prefix}-block`: {
      return 'y';
    }
    default: {
      return undefined;
    }
  }
}
