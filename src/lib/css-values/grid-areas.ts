import { isTokenNode } from '@csstools/css-parser-algorithms';
import { isTokenString } from '@csstools/css-tokenizer';
import type { Declaration } from 'postcss';

import { getTopLevelValues } from './component-values';
import { findKeyword } from './parts';

/**
 * The lines that grid areas name on each axis, counted from 0, so line 1 is
 * the one before the second track.
 */
export interface AreaLines {
  columns: ReadonlySet<number>;
  rows: ReadonlySet<number>;
}

/** The areas of a grid, or `unknown` when they can't be read */
type Areas = string[][] | 'unknown';

/**
 * One cell of an area string: a name such as `main`, or dots such as `...` for
 * an empty cell, but not the space between them
 */
const cellPattern = /\.+|[^\s.]+/g;

/** Interpolation such as SCSS `#{$name}` or Less `@{name}`, but not `#main` */
const interpolationPattern = /[#@]\{/;

/** Keywords that leave a grid without areas */
const noAreasKeywords = new Set(['initial', 'none', 'unset']);

/**
 * Whether a declaration sets the areas of a grid, as `grid-template-areas`
 * does, and `grid` and `grid-template` with an area string.
 */
export function isGridAreas(decl: Declaration): boolean {
  switch (decl.prop.toLowerCase()) {
    case 'grid-template-areas':
      return true;
    case 'grid':
    case 'grid-template':
      return getAreaStrings(decl).length > 0;
    default:
      return false;
  }
}

/**
 * The lines named by the areas that any of `decls` sets, or `unknown` when one
 * of them can't be read, such as `var(--areas)`.
 *
 * An area names the lines at its edges, so in `"head head" "main side"` the
 * line between the columns is named by `main` and `side`. In `"head head"`
 * alone it has no name, because `head` spans it.
 * https://drafts.csswg.org/css-grid/#implicitly-assigned-line-name
 *
 * @example
 * const areaLines = getAreaLines(decls.filter(isGridAreas));
 */
export function getAreaLines(
  decls: readonly Declaration[],
): AreaLines | 'unknown' {
  const columns = new Set<number>();
  const rows = new Set<number>();

  for (const decl of decls) {
    const areas = readAreas(decl);

    if (areas === 'unknown') {
      return 'unknown';
    }

    areas.forEach((cells, rowIndex) => {
      cells.forEach((cell, columnIndex) => {
        if (cell !== (cells[columnIndex - 1] ?? '')) {
          columns.add(columnIndex);
        }

        if (cell !== (areas[rowIndex - 1]?.[columnIndex] ?? '')) {
          rows.add(rowIndex);
        }
      });
    });
  }

  return { columns, rows };
}

function readAreas(decl: Declaration): Areas {
  const strings = getAreaStrings(decl);

  if (strings.some((areaString) => interpolationPattern.test(areaString))) {
    return 'unknown';
  }

  if (decl.prop.toLowerCase() === 'grid-template-areas') {
    const parts = getTopLevelValues(decl);
    const [firstPart] = parts;
    const keyword = firstPart && findKeyword(firstPart);

    if (keyword !== undefined && noAreasKeywords.has(keyword)) {
      return [];
    }

    // Something beside the strings, such as `var(--areas)`, or no strings
    if (strings.length === 0 || strings.length !== parts.length) {
      return 'unknown';
    }
  }

  const areas = strings.map((areaString) =>
    (areaString.match(cellPattern) ?? []).map((cell) =>
      cell.startsWith('.') ? '' : cell,
    ),
  );

  // Rows of different lengths make the declaration invalid
  return new Set(areas.map(({ length }) => length)).size > 1 ? [] : areas;
}

function getAreaStrings(decl: Declaration): string[] {
  return getTopLevelValues(decl).flatMap((part) =>
    isTokenNode(part) && isTokenString(part.value) ? [part.value[4].value] : [],
  );
}
