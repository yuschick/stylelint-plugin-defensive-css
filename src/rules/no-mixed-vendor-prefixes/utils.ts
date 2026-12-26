import type { Rule } from 'postcss';
import type { Pseudo } from 'postcss-selector-parser';

import {
  ancestors,
  getAtRuleOwnership,
  isStandardSyntaxRule,
} from '@package-lib/css-context';
import { getSelectors } from '@package-lib/css-selectors';

/**
 * The vendor prefix of a pseudo-class or pseudo-element, such as `-moz-` in
 * `::-moz-placeholder`, but not one inside a name, such as `:--a-moz-b`
 */
const vendorPrefixPattern = /^::?(-(?:moz|ms|o|webkit)-)/i;

/**
 * A function whose list drops only the selectors a browser doesn't know, such
 * as `:is()`, but not `:not()` or `:has()`, which become invalid as a whole.
 * https://drafts.csswg.org/selectors-4/#forgiving-selector
 */
const forgivingPseudoPattern = /^:(?:is|where)$/i;

export interface PrefixedPseudo {
  /** In lowercase, such as `-moz-` */
  prefix: string;
  pseudo: Pseudo;
}

/**
 * Each prefixed pseudo-class and pseudo-element that a browser must know for
 * `ruleNode` to apply.
 */
export function getPrefixedPseudos(ruleNode: Rule): PrefixedPseudo[] {
  const prefixedPseudos: PrefixedPseudo[] = [];

  for (const selector of getSelectors(ruleNode)) {
    selector.walkPseudos((pseudo) => {
      const prefix = vendorPrefixPattern.exec(pseudo.value)?.[1];

      if (prefix && !isForgiven(pseudo)) {
        prefixedPseudos.push({ prefix: prefix.toLowerCase(), pseudo });
      }
    });
  }

  return prefixedPseudos;
}

/**
 * The vendor prefixes in the rules `ruleNode` is nested in. A browser that
 * drops one of them drops `ruleNode` with it.
 *
 * It stops at a parent the plugin can't read, such as `.#{$name}`, and at an
 * at-rule that may leave the parents behind, such as SCSS `@at-root`.
 */
export function getParentPrefixes(ruleNode: Rule): string[] {
  const prefixes: string[] = [];

  for (const ancestor of ancestors(ruleNode)) {
    if (ancestor.type === 'root') {
      break;
    }

    if (ancestor.type === 'atrule') {
      if (getAtRuleOwnership(ancestor) !== 'passes-through') {
        break;
      }

      continue;
    }

    if (!isStandardSyntaxRule(ancestor)) {
      break;
    }

    prefixes.unshift(
      ...getPrefixedPseudos(ancestor).map(({ prefix }) => prefix),
    );
  }

  return prefixes;
}

interface FindMixedPseudoOptions {
  parentPrefixes: string[];
  prefixedPseudos: PrefixedPseudo[];
}

/** The first pseudo whose prefix differs from one before it */
export function findMixedPseudo({
  parentPrefixes,
  prefixedPseudos,
}: FindMixedPseudoOptions): Pseudo | undefined {
  const firstPrefix = parentPrefixes[0] ?? prefixedPseudos[0]?.prefix;
  const hasMixedParents = new Set(parentPrefixes).size > 1;

  return prefixedPseudos.find(
    ({ prefix }) => hasMixedParents || prefix !== firstPrefix,
  )?.pseudo;
}

function isForgiven(pseudo: Pseudo): boolean {
  for (let ancestor = pseudo.parent; ancestor; ancestor = ancestor.parent) {
    if (
      ancestor.type === 'pseudo' &&
      forgivingPseudoPattern.test(ancestor.value)
    ) {
      return true;
    }
  }

  return false;
}
