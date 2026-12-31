import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { styleRules } from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import {
  findMixedPseudo,
  getParentPrefixes,
  getPrefixedPseudos,
} from './utils';

const { report } = stylelint.utils;

/**
 * Requires pseudo-classes and pseudo-elements with different vendor prefixes
 * to be in separate rules, because a browser drops a whole rule when it
 * doesn't know one selector in it.
 *
 * Reports:
 * - a rule that uses more than one of the prefixes `-moz-`, `-ms-`, `-o-` and
 *   `-webkit-`, in any letter case, once, at the first that differs
 * - the same inside `:not()`, `:has()` and other functions that are invalid
 *   when any of their selectors is
 * - a nested rule that adds a prefix to a parent with a different one, such
 *   as `&:-moz-b` in `a:-webkit-a { &:-moz-b {} }`
 *
 * Allows:
 * - one prefix used several times, and one beside the standard selector, as in
 *   `::-moz-placeholder, ::placeholder`. To disallow every prefix, use
 *   Stylelint's `selector-no-vendor-prefix`.
 * - prefixes inside `:is()` and `:where()`, which drop only the selectors a
 *   browser doesn't know
 * - a nested rule that adds no prefix, because only its parent needs to change
 * - a prefix in another kind of name, such as `.icon-ms-word`
 * - a selector only a preprocessor can resolve, and keyframes
 */
export const noMixedVendorPrefixes: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    for (const ruleNode of styleRules(root)) {
      // Most selectors have no prefix, so skip them before parsing
      if (!/:-(?:moz|ms|o|webkit)-/i.test(ruleNode.selector)) {
        continue;
      }

      const parentPrefixes = getParentPrefixes(ruleNode);
      const prefixedPseudos = getPrefixedPseudos(ruleNode);
      const mixedPseudo = findMixedPseudo({ parentPrefixes, prefixedPseudos });

      if (!mixedPseudo) {
        continue;
      }

      const prefixes = new Set([
        ...parentPrefixes,
        ...prefixedPseudos.map(({ prefix }) => prefix),
      ]);

      report({
        endIndex: mixedPseudo.sourceIndex + mixedPseudo.value.length,
        index: mixedPseudo.sourceIndex,
        message: messages.rejected,
        messageArgs: [ruleNode.selector, [...prefixes].join(', ')],
        node: ruleNode,
        result,
        ruleName: name,
      });
    }
  },
  messages,
  meta,
  name,
});
