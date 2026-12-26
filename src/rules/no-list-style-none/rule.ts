import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getOwner } from '@package-lib/css-context';
import { getSelectors, resolveSelector } from '@package-lib/css-selectors';
import {
  findListStyleType,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { isInsideNav } from './utils';

const { report } = stylelint.utils;

/**
 * Disallows `list-style: none`, because Safari then drops the list's
 * semantics, so VoiceOver no longer announces it as a list. An empty marker,
 * `list-style-type: ""`, looks the same and keeps them.
 *
 * Reports:
 * - `list-style-type: none`, and the `none` that sets the type in the
 *   `list-style` shorthand, such as in `list-style: none` or
 *   `list-style: none url(a.png)`, in any letter case, on that `none`
 * - a declaration inside a condition, such as `ul { @media … {} }`
 *
 * Allows:
 * - a `none` that sets the image in the shorthand, as in `list-style: none disc`
 * - a list inside a `nav` element, or the `nav` itself, which keeps its
 *   semantics, when every flat selector of its rule is inside one
 * - a value the plugin can't read, such as `var(--type)`
 * - a keyframe, and a rule only a preprocessor reads, which style no list
 *   themselves
 */
export const noListStyleNone: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    root.walkDecls(/^list-style(?:-type)?$/i, (decl) => {
      const type = findListStyleType(decl);

      if (type?.keyword !== 'none') {
        return;
      }

      const owner = getOwner(decl);

      if (owner.kind !== 'style-rule') {
        return;
      }

      const { ruleNode } = owner;

      // Compared as flat selectors, or as written when only a preprocessor
      // can resolve a parent
      const isNavList = getSelectors(ruleNode)
        .flatMap(
          (selector) => resolveSelector({ ruleNode, selector }) ?? [selector],
        )
        .every(isInsideNav);

      if (isNavList) {
        return;
      }

      const offset = getValueOffset(decl);

      report({
        endIndex: offset + type.end,
        fix: () => {
          const source = getValueSource(decl);

          decl.value = `${source.slice(0, type.start)}""${source.slice(type.end)}`;
        },
        index: offset + type.start,
        message: messages.rejected,
        messageArgs: [ruleNode.selector],
        node: decl,
        result,
        ruleName: name,
      });
    });
  },
  messages,
  meta,
  name,
});
