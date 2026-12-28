import type { Declaration } from 'postcss';

interface GetOverridesOptions {
  decl: Declaration;
  /** Declarations of one element, in cascade order, `decl` included */
  decls: readonly Declaration[];
}

/**
 * The declarations of `decls` that win over `decl` where both apply: each later
 * one that is as important, and each `!important` one when `decl` isn't. They
 * may set any property, so filter them for the ones that replace `decl`.
 *
 * @example
 * getOverrides({ decl, decls }).filter(isOutline);
 */
export function getOverrides({
  decl,
  decls,
}: GetOverridesOptions): Declaration[] {
  // A parent's declaration may be listed again, and its last place counts
  const declIndex = decls.lastIndexOf(decl);

  return decls.filter((other, index) =>
    Boolean(other.important) === Boolean(decl.important)
      ? index > declIndex
      : other.important,
  );
}
