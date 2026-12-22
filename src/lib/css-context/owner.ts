import type { AtRule, ChildNode, Container, Declaration, Rule } from 'postcss';

import { ancestors } from './ancestors';
import { getAtRuleOwnership } from './at-rules';
import { isKeyframe, isStyleRule } from './style-rules';

/**
 * The block a declaration styles.
 *
 * - `style-rule`: a rule that selects elements, such as `.card`
 * - `keyframe`: a keyframe selector, such as `from` or `50%`
 * - `descriptors`: an at-rule the declaration describes, such as `@font-face`
 * - `unknown`: anything else, such as the root, an `@include`, `@scope (.card)`
 *   or a Less mixin such as `.mixin()`
 */
export type Owner =
  | { atRule: AtRule; kind: 'descriptors' }
  | { kind: 'keyframe'; ruleNode: Rule }
  | { kind: 'style-rule'; ruleNode: Rule }
  | { kind: 'unknown' };

/**
 * The block `decl` styles. At-rules that pass through, such as `@media`,
 * `@supports`, `@layer` and a bare `@scope`, are looked through, so
 * `.a { @media print { color: red } }` is owned by `.a`.
 *
 * @example
 * if (getOwner(decl).kind === 'descriptors') {
 *   return;
 * }
 */
export function getOwner(decl: Declaration): Owner {
  for (const ancestor of ancestors(decl)) {
    if (ancestor.type === 'root') {
      break;
    }

    if (ancestor.type === 'rule') {
      if (isKeyframe(ancestor)) {
        return { kind: 'keyframe', ruleNode: ancestor };
      }

      // A Less mixin or SCSS `%placeholder` styles whatever includes it
      return isStyleRule(ancestor)
        ? { kind: 'style-rule', ruleNode: ancestor }
        : { kind: 'unknown' };
    }

    const ownership = getAtRuleOwnership(ancestor);

    if (ownership === 'descriptors') {
      return { atRule: ancestor, kind: 'descriptors' };
    }

    // A declaration directly in `@keyframes` is invalid, so it has no owner
    if (ownership !== 'passes-through') {
      break;
    }
  }

  return { kind: 'unknown' };
}

/**
 * What styles a rule's element, from `getOwnDeclarations()`.
 */
export interface OwnDeclarations {
  /** The declarations that style the element, in source order */
  decls: Declaration[];
  /**
   * Content that may add declarations but can't be read, such as SCSS
   * `@include`, Tailwind `@apply`, a Less mixin call or an interpolated
   * property. A rule that needs a declaration treats it as unknown.
   */
  unresolved: ChildNode[];
}

/**
 * The declarations that style `ruleNode`'s element, including those inside
 * at-rules that pass through, such as `@media`, `@supports`, `@container`,
 * `@layer` and a bare `@scope`. A nested rule styles a different element, so
 * its declarations are left out: `.a { .b { flex-wrap: wrap } }` doesn't give
 * `.a` a `flex-wrap`.
 *
 * Ask `getCondition()` about each declaration for when it applies.
 *
 * @example
 * const { decls, unresolved } = getOwnDeclarations(ruleNode);
 */
export function getOwnDeclarations(ruleNode: Rule): OwnDeclarations {
  const ownDeclarations: OwnDeclarations = { decls: [], unresolved: [] };

  collectOwnDeclarations({ container: ruleNode, ownDeclarations });

  return ownDeclarations;
}

interface CollectOwnDeclarationsOptions {
  container: Container;
  ownDeclarations: OwnDeclarations;
}

function collectOwnDeclarations({
  container,
  ownDeclarations,
}: CollectOwnDeclarationsOptions): void {
  container.each((child) => {
    if (child.type === 'decl') {
      collectDecl({ decl: child, ownDeclarations });

      return;
    }

    if (child.type !== 'atrule' || isLessVariable(child)) {
      return;
    }

    const ownership = getAtRuleOwnership(child);

    if (ownership === 'passes-through') {
      collectOwnDeclarations({ container: child, ownDeclarations });

      return;
    }

    if (ownership === 'unknown') {
      ownDeclarations.unresolved.push(child);
    }
  });
}

interface CollectDeclOptions {
  decl: Declaration;
  ownDeclarations: OwnDeclarations;
}

function collectDecl({ decl, ownDeclarations }: CollectDeclOptions): void {
  // An SCSS variable, such as `$gap: 1rem`, styles nothing
  if (decl.prop.startsWith('$')) {
    return;
  }

  // An interpolated property, such as SCSS `#{$side}` or Less `@{side}`, may be any property
  if (decl.prop.includes('#{') || decl.prop.includes('@{')) {
    ownDeclarations.unresolved.push(decl);

    return;
  }

  ownDeclarations.decls.push(decl);
}

// `postcss-less` parses a variable, such as `@gap: 1rem`, as an at-rule
function isLessVariable(atRule: AtRule): boolean {
  return 'variable' in atRule && atRule.variable === true;
}
