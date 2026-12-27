/**
 * Finds the declaration a unit test is about.
 */

import type { Declaration, Root } from 'postcss';

/** Throws unless `root` has exactly one, so a test can't check the wrong one */
export function getOnlyDecl(root: Root): Declaration {
  const decls: Declaration[] = [];

  root.walkDecls((decl) => {
    decls.push(decl);
  });

  const [decl] = decls;

  if (!decl || decls.length > 1) {
    throw new Error(`Expected one declaration, found ${decls.length}`);
  }

  return decl;
}
