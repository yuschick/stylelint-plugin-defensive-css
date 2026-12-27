import type { Declaration, Rule } from 'postcss';
import type { Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import {
  getSelectors,
  resolveSelector,
  toSelectorText,
} from '@package-lib/css-selectors';

import { ancestors } from './ancestors';
import type { ContextNode } from './ancestors';
import { getAtRuleOwnership } from './at-rules';
import { isOwnedByParent } from './owner';
import { isKeyframe } from './style-rules';

/** What `getElementKeys()` compares: a flat selector, or a block */
export type ElementKey = ContextNode | string;

/**
 * What `decl` styles, to compare with another declaration: the flat selectors
 * of its rule, or the block itself when it has none the plugin can read, such
 * as a keyframe, a mixin or SCSS `&__icon`. Two declarations that share a key
 * style the same element, and with the same specificity, so the later one wins.
 * A pseudo-element is given with two colons and in lowercase, so `.a:BEFORE` and
 * `.a::before` share a key.
 *
 * @example
 * const isSameElement = getElementKeys(decl).some((key) =>
 *   getElementKeys(otherDecl).includes(key),
 * );
 */
export function getElementKeys(decl: Declaration): ElementKey[] {
  const block = findBlock(decl);

  if (block?.type !== 'rule' || isKeyframe(block)) {
    return block ? [block] : [];
  }

  return getSelectors(block).flatMap((selector): ElementKey[] => {
    const flatSelectors = resolveSelector({ ruleNode: block, selector });

    return flatSelectors?.map(toComparableText) ?? [block];
  });
}

// The closest rule, or without one, the at-rule or root that holds the styles,
// such as an SCSS `@mixin`
function findBlock(decl: Declaration): ContextNode | undefined {
  const ruleNode = ancestors(decl).find((node) => node.type === 'rule');

  return ruleNode
    ? getElementRule(ruleNode)
    : ancestors(decl).find(
        (node) =>
          node.type === 'root' ||
          (node.type === 'atrule' &&
            getAtRuleOwnership(node) !== 'passes-through'),
      );
}

// A `& {}` styles the same element as the rule it's in
function getElementRule(ruleNode: Rule): Rule {
  const parentRule = isOwnedByParent(ruleNode)
    ? ancestors(ruleNode).find((node) => node.type === 'rule')
    : undefined;

  return parentRule ? getElementRule(parentRule) : ruleNode;
}

// The legacy `:before`, `:after`, `:first-line` and `:first-letter` are the same
// pseudo-elements as with two colons
// https://drafts.csswg.org/selectors-4/#pseudo-element-syntax
function toComparableText(selector: Selector): string {
  // The parsed selector is shared between rules, so only a copy is changed
  const comparable = selector.clone();

  comparable.walkPseudos((pseudo) => {
    if (!parser.isPseudoElement(pseudo)) {
      return;
    }

    pseudo.value = pseudo.value.replace(/^::?/, '::').toLowerCase();
  });

  return toSelectorText(comparable).replaceAll(/\s+/g, ' ');
}
