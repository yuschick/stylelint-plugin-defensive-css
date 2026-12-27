import { resolveNestedSelector } from '@csstools/selector-resolve-nested';
import type { Rule } from 'postcss';
import type { Selector } from 'postcss-selector-parser';
import parser from 'postcss-selector-parser';

import { ancestors, getAtRuleOwnership } from '@package-lib/css-context';

import { getSelectors, toSelectorText } from './selectors';

// Lists multiply at each level of nesting, so this bounds the work
const MAX_RESOLVED_SELECTORS = 1000;

/**
 * An escaped character or a quoted string, such as `\%` or `"a&b"`, whose
 * contents are never syntax. It doesn't match an unquoted attribute value.
 */
const literalPattern = /\\.|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/gs;

/**
 * Syntax only a preprocessor can resolve: interpolation such as `#{$name}`, a
 * suffix such as `&__icon`, an SCSS `%placeholder`, a Less mixin such as
 * `.mixin()`, a Less `when` guard and Less `:extend()`. It doesn't match
 * native forms such as `&.icon`, `& .icon` or `:is()`.
 */
const preprocessorPattern =
  /[#@$]\{|&[\w\u0080-\uffff-]|%[\w-]|\.[\w-]+\(|\swhen\s|:extend\(/i;

interface CachedResolution {
  parents: readonly Selector[] | undefined;
  resolved: readonly Selector[] | undefined;
  selectors: readonly Selector[];
}

// Resolved once per parent rule. An entry holds only while the rule's own
// selectors and its parents' are the same arrays, so a fix to any of them, or
// moving the rule, resolves it again.
const cachedResolutions = new WeakMap<Rule, CachedResolution>();

// One array, so every top-level rule has the same parents
const noParents: readonly Selector[] = [];

interface ResolveSelectorOptions {
  ruleNode: Rule;
  /** One of `getSelectors(ruleNode)`, or a copy of one */
  selector: Selector;
}

/**
 * The flat selectors that `selector` is equivalent to once its nesting is
 * resolved, one for each selector in its parents' lists. In
 * `.a, .b { &:hover {} }`, `&:hover` gives `.a:hover` and `.b:hover`. A
 * selector that isn't nested gives itself.
 *
 * It gives `undefined` when the plugin can't tell: for syntax only a
 * preprocessor can resolve, such as `&__icon`, in the selector or any parent,
 * and inside an at-rule that may change the parent, such as `@include`,
 * `@at-root` or `@scope (.card)`.
 *
 * A selector with several `&` uses the same parent for each, so `& + &` in
 * `.a, .b` gives `.a + .a` and `.b + .b`, without the mixed pairs.
 *
 * Use it to decide, not to report: its `sourceIndex` values don't point into
 * `ruleNode`.
 *
 * @example
 * const isPure = resolveSelector({ ruleNode, selector })?.every(isPureSelector);
 */
export function resolveSelector({
  ruleNode,
  selector,
}: ResolveSelectorOptions): readonly Selector[] | undefined {
  return nestInParents({ parents: resolveParents(ruleNode), selector });
}

interface GetFlatSelectorsOptions {
  ruleNode: Rule;
  /** One of `getSelectors(ruleNode)`, or a copy of one. Without it, all are used. */
  selector?: Selector;
}

/**
 * The flat selectors of a rule, or of one of its selectors, from
 * `resolveSelector()`. One the plugin can't resolve, such as `&__icon`, is
 * given as written, for a rule that can still judge what it says itself, such
 * as its own `:hover`.
 *
 * @example
 * const isIgnored = getFlatSelectors({ ruleNode }).every(isIgnoredSelector);
 */
export function getFlatSelectors({
  ruleNode,
  selector,
}: GetFlatSelectorsOptions): readonly Selector[] {
  const selectors = selector ? [selector] : getSelectors(ruleNode);

  return selectors.flatMap(
    (written) => resolveSelector({ ruleNode, selector: written }) ?? [written],
  );
}

interface NestInParentsOptions {
  parents: readonly Selector[] | undefined;
  selector: Selector;
}

function nestInParents({
  parents,
  selector,
}: NestInParentsOptions): readonly Selector[] | undefined {
  if (hasPreprocessorSyntax(selector)) {
    return undefined;
  }

  // Without a parent rule, the selector is already flat
  if (parents?.length === 0) {
    return [selector];
  }

  // The resolver throws when a selector would grow too large
  try {
    return parents?.flatMap((parent) => nestSelector({ parent, selector }));
  } catch {
    return undefined;
  }
}

// The flat selectors `&` stands for, none at the top level, or `undefined`
// when they can't be read
function resolveParents(ruleNode: Rule): readonly Selector[] | undefined {
  for (const ancestor of ancestors(ruleNode)) {
    if (ancestor.type === 'root') {
      return noParents;
    }

    if (ancestor.type === 'rule') {
      return resolveSelectors(ancestor);
    }

    if (getAtRuleOwnership(ancestor) !== 'passes-through') {
      return undefined;
    }
  }

  // The walk ends before the root inside a node it doesn't know, such as an
  // SCSS nested property
  return undefined;
}

function resolveSelectors(ruleNode: Rule): readonly Selector[] | undefined {
  const parents = resolveParents(ruleNode);
  const selectors = getSelectors(ruleNode);
  const cached = cachedResolutions.get(ruleNode);

  if (cached?.parents === parents && cached?.selectors === selectors) {
    return cached.resolved;
  }

  const resolved = nestListInParents({ parents, selectors });

  cachedResolutions.set(ruleNode, { parents, resolved, selectors });

  return resolved;
}

interface NestListInParentsOptions {
  parents: readonly Selector[] | undefined;
  selectors: readonly Selector[];
}

function nestListInParents({
  parents,
  selectors,
}: NestListInParentsOptions): readonly Selector[] | undefined {
  const resolvedList: Selector[] = [];

  for (const selector of selectors) {
    const resolved = nestInParents({ parents, selector });

    if (!resolved) {
      return undefined;
    }

    resolvedList.push(...resolved);
  }

  const isReadable =
    resolvedList.length > 0 && resolvedList.length <= MAX_RESOLVED_SELECTORS;

  return isReadable ? resolvedList : undefined;
}

interface NestSelectorOptions {
  parent: Selector;
  selector: Selector;
}

function nestSelector({ parent, selector }: NestSelectorOptions): Selector[] {
  const { nodes } = resolveNestedSelector(toRoot(selector), toRoot(parent));

  nodes.forEach(removeImpliedDescendant);

  return nodes;
}

// The resolver joins `.a { > .b {} }` with the descendant combinator an
// implied `&` usually has, as `.a  > .b`, which an `ignore` of `.a > .b`
// would never equal
function removeImpliedDescendant(selector: Selector): void {
  selector.nodes
    .find(
      (node) =>
        node.type === 'combinator' &&
        node.value === ' ' &&
        node.next()?.type === 'combinator',
    )
    ?.remove();
}

// Passed as `nodes` rather than appended, which would move the selector out of
// its own tree. The resolver copies what it's given, so neither is changed.
function toRoot(selector: Selector) {
  return parser.root({ nodes: [selector], value: '' });
}

function hasPreprocessorSyntax(selector: Selector): boolean {
  return preprocessorPattern.test(
    toSelectorText(selector).replace(literalPattern, ''),
  );
}
