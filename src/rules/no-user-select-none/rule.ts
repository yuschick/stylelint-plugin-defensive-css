import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  findKeywords,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnoredSelector } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
};

/**
 * Disallows `user-select: none`, which stops people from selecting and
 * copying text, and gets in the way of assistive tools that rely on selection.
 *
 * Reports:
 * - `user-select: none`, in any letter case and with any vendor prefix, such
 *   as `-webkit-user-select: none`, on its value
 *
 * Allows:
 * - every other value, such as `auto`, `text` or `all`
 * - a value the plugin can't read, such as `var(--select)`
 * - a style rule whose flat selectors all match `ignore`, so
 *   `.list { .drag-handle {} }` is compared as `.list .drag-handle`
 */
export const noUserSelectNone: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [] } = secondaryOptions;

    root.walkDecls(/^(?:-[a-z]+-)?user-select$/i, (decl) => {
      if (findKeywords(decl)?.join(' ') !== 'none') {
        return;
      }

      if (matchesIgnoredSelector({ decl, patterns: ignore })) {
        return;
      }

      const index = getValueOffset(decl);

      report({
        endIndex: index + getValueSource(decl).length,
        index,
        message: messages.rejected,
        node: decl,
        result,
        ruleName: name,
      });
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
