/**
 * @author Daniel Yuschick
 * @fileoverview Rule to prevent list-style: none which removes list semantics in Safari.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { hasMatchingAncestor } from '@package-utils/traversal';
import type { FixProps, SeverityProps } from '@package-utils/types';
import { fixOption, severityOption } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findListStyleTypeNone, isNavSelector } from './utils';

const { report, validateOptions } = stylelint.utils;

export const noListStyleNone: Rule = (
  primaryOption,
  secondaryOptions: SeverityProps & FixProps = {},
) => {
  return (root, result) => {
    const hasValidOptions = validateOptions(
      result,
      name,
      {
        actual: primaryOption,
        possible: [true, false],
      },
      {
        actual: secondaryOptions,
        optional: true,
        possible: { ...severityOption, ...fixOption },
      },
    );

    if (!hasValidOptions) {
      return;
    }

    const { severity } = secondaryOptions;

    root.walkRules((ruleNode) => {
      const { selector } = ruleNode;

      const isWrappedInNavSelector =
        isNavSelector(selector) ||
        hasMatchingAncestor({
          node: ruleNode,
          predicate: (ancestor) =>
            ancestor.type === 'rule' && isNavSelector(ancestor.selector),
        });

      ruleNode.walkDecls(/^list-style(?:-type)?$/, (decl) => {
        if (isWrappedInNavSelector) {
          return;
        }

        if (decl.parent !== ruleNode) {
          return;
        }

        const prop = decl.prop.toLowerCase();
        const noneIndex = findListStyleTypeNone({ prop, value: decl.value });

        // Skip if list-style-type doesn't resolve to 'none'
        if (noneIndex === -1) {
          return;
        }

        // Replace only the 'none' that sets list-style-type, keeping any list-style-image
        function fix() {
          decl.value =
            decl.value.slice(0, noneIndex) +
            '""' +
            decl.value.slice(noneIndex + 'none'.length);
        }

        report({
          fix,
          message: messages.rejected(selector),
          node: decl,
          result,
          ruleName: name,
          severity,
          word: selector,
        });
      });
    });
  };
};

noListStyleNone.ruleName = name;
noListStyleNone.messages = messages;
noListStyleNone.meta = meta;
