import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { isStandardSyntaxDeclaration } from '@package-lib/css-context';
import {
  getListedNames,
  getValueOffset,
  getValueEnd,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isIgnorePattern, matchesIgnorePattern } from '@package-utils/ignore';
import type { IgnorePattern } from '@package-utils/ignore';
import { normalizeProperty } from '@package-utils/property';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { getUniversalSelectors, isSafeName } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  ignore?: ListOption<IgnorePattern>;
  maxProperties?: number;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  ignore: [isIgnorePattern],
  maxProperties: (value: unknown) => typeof value === 'number' && value > 0,
};

/**
 * Limits `will-change` to the few elements and properties it can help, because
 * each use may give an element its own GPU layer, which takes memory.
 *
 * Reports:
 * - `will-change` on every element, with a selector whose subject is `*` or a
 *   pseudo-element of it, such as `.card > *`, `*::before` or the legacy
 *   `*:before`, nested or not
 * - more properties than `maxProperties` in one declaration, on its value
 * - each property the browser can't composite, such as `width`, or a custom
 *   property
 *
 * Allows:
 * - a universal selector that is narrowed, such as `*:hover`, or that isn't
 *   the subject, as in `* > .card`
 * - `auto`, `contents`, `scroll-position` and CSS-wide keywords
 * - a property that matches `ignore`, in any letter case, which still counts
 *   toward `maxProperties`
 * - a value the plugin can't read, such as `var(--property)` or SCSS
 *   `$property`. The names beside it are still checked.
 */
export const noUnsafeWillChange: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { ignore = [], maxProperties = 2 } = secondaryOptions;

    root.walkDecls(/^will-change$/i, (decl) => {
      if (!isStandardSyntaxDeclaration(decl)) {
        return;
      }

      const universalSelectors = getUniversalSelectors(decl);
      const listedNames = getListedNames(decl);
      const valueOffset = getValueOffset(decl);

      if (universalSelectors.length > 0) {
        report({
          message: messages.invalidSelector,
          messageArgs: [universalSelectors.join(', ')],
          node: decl,
          result,
          ruleName: name,
        });
      }

      if (listedNames.length > maxProperties) {
        report({
          endIndex: getValueEnd(decl),
          index: valueOffset,
          message: messages.exceedsLimit,
          messageArgs: [listedNames.length, maxProperties],
          node: decl,
          result,
          ruleName: name,
        });
      }

      for (const { end, name: listedName, start } of listedNames) {
        const prop = normalizeProperty(listedName);

        if (
          isSafeName(prop) ||
          matchesIgnorePattern({ patterns: ignore, value: prop })
        ) {
          continue;
        }

        report({
          endIndex: valueOffset + end,
          index: valueOffset + start,
          message: messages.invalidProperty,
          messageArgs: [listedName],
          node: decl,
          result,
          ruleName: name,
        });
      }
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
