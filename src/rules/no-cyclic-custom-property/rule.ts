import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getOwnDeclarations,
  getOwner,
  getParentDeclarations,
  isOwnedByParent,
  isStandardSyntaxDeclaration,
  styleRules,
} from '@package-lib/css-context';
import { getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { getLoops } from './loops';
import { messages, meta, name } from './meta';
import type { Reference } from './utils';
import { getReferences } from './utils';

const { report } = stylelint.utils;

/**
 * Disallows a custom property that depends on itself, because browsers discard
 * its value, and any fallback with it.
 *
 * Reports:
 * - a `var()` that refers to the property it's in, such as
 *   `--size: var(--size, 1rem)`, also in a calculation, in a keyframe, and in a
 *   fallback or a branch of `if()`, which is then either unused or cyclic
 * - a loop through several properties of one element, such as
 *   `--one: var(--two); --two: var(--one)`, once, where its last declaration
 *   refers to the next. They may be in one rule, a nested `& {}`, or the parent
 *   of a rule that narrows it, such as `&:hover`.
 *
 * Allows:
 * - a loop split between elements, such as `:root` and `.card`, because an
 *   inherited value is already finished
 * - a loop that may not happen: its declarations may never apply together,
 *   another one may replace part of it, or two of its links are in fallbacks,
 *   so setting either property gives both a value
 * - `inherit(--size)`, which reads the parent, and `style(--size: 1rem)`
 * - an at-rule that isn't a style rule, such as Tailwind `@theme`, which uses
 *   `--font: var(--font)` on purpose, or `@function`
 * - syntax only a preprocessor can resolve, and a loop in a rule with content
 *   that can't be read, such as `@include`
 */
export const noCyclicCustomProperty: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    function reportCycle({ decl, path, reference }: ReportCycleOptions): void {
      const valueOffset = getValueOffset(decl);

      report({
        endIndex: valueOffset + reference.end,
        index: valueOffset + reference.start,
        message: messages.rejected,
        messageArgs: [path.join(' → ')],
        node: decl,
        result,
        ruleName: name,
      });
    }

    root.walkDecls(/^--/, (decl) => {
      if (
        !isStandardSyntaxDeclaration(decl) ||
        !['keyframe', 'style-rule'].includes(getOwner(decl).kind)
      ) {
        return;
      }

      const reference = getReferences(decl).find(
        ({ name: referenceName }) => referenceName === decl.prop,
      );

      if (reference) {
        reportCycle({ decl, path: [decl.prop, decl.prop], reference });
      }
    });

    for (const ruleNode of styleRules(root)) {
      // Its declarations are judged with its parent's, as the same element
      if (isOwnedByParent(ruleNode)) {
        continue;
      }

      const own = getOwnDeclarations(ruleNode);

      // Most rules have none, so their parents aren't read
      if (!own.decls.some(({ prop }) => prop.startsWith('--'))) {
        continue;
      }

      const fromParents = getParentDeclarations(ruleNode);

      if (own.unresolved.length > 0 || fromParents.unresolved.length > 0) {
        continue;
      }

      const loops = getLoops({
        decls: [...fromParents.decls, ...own.decls],
        ownDecls: own.decls,
      });

      for (const loop of loops) {
        const [last] = loop;

        if (last) {
          const props = loop.map(({ decl }) => decl.prop);

          reportCycle({ ...last, path: [...props, last.decl.prop] });
        }
      }
    }
  },
  messages,
  meta,
  name,
});

interface ReportCycleOptions {
  decl: Declaration;
  /** Each property in the cycle, from the one reported back to itself */
  path: string[];
  reference: Reference;
}
