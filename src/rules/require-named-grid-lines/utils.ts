import type { Declaration } from 'postcss';

import {
  getCondition,
  getCoverage,
  getOverrides,
  getOwnDeclarations,
  getOwner,
  getParentDeclarations,
} from '@package-lib/css-context';
import type { AreaLines } from '@package-lib/css-values';
import { getAreaLines, isGridAreas } from '@package-lib/css-values';

/** Shorthands that also set `grid-template-areas`, to `none` without areas */
const shorthands = new Set(['grid', 'grid-template']);

/**
 * The lines named by the grid areas that apply wherever `decl` does, or
 * `unknown` when the areas, or where they apply, can't be read.
 */
export function findAreaLines(decl: Declaration): AreaLines | 'unknown' {
  const ownAreas = [decl].filter(isGridAreas);
  const owner = getOwner(decl);

  if (owner.kind !== 'style-rule') {
    return getAreaLines(ownAreas);
  }

  const own = getOwnDeclarations(owner.ruleNode);
  const fromParents = getParentDeclarations(owner.ruleNode);

  if (own.unresolved.length > 0 || fromParents.unresolved.length > 0) {
    return 'unknown';
  }

  const decls = [...fromParents.decls, ...own.decls];
  // A shorthand resets the areas, so only ones that win over it are left
  const areas = (
    isShorthand(decl) ? getOverrides({ decl, decls }) : decls
  ).filter(isGridAreas);
  const condition = getCondition(decl);
  const applyingAreas = areas.filter(
    (other) =>
      getCoverage({ condition, within: [getCondition(other)] }) === 'covered',
  );
  const [firstCondition, ...otherConditions] = areas.map(getCondition);

  if (
    applyingAreas.length === 0 &&
    firstCondition !== undefined &&
    getCoverage({
      condition,
      within: [firstCondition, ...otherConditions],
    }) !== 'not-covered'
  ) {
    return 'unknown';
  }

  return getAreaLines([...ownAreas, ...applyingAreas]);
}

function isShorthand(decl: Declaration): boolean {
  return shorthands.has(decl.prop.toLowerCase());
}
