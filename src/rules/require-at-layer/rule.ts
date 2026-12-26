import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import type { ContextNode } from '@package-lib/css-context';
import { ancestors, findLayer } from '@package-lib/css-context';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { ListOption, SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import type { StyledBlock } from './utils';
import { findLayerProblem, findStyledBlock, getPreludeLength } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  supportedLayerNames?: ListOption<string>;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  supportedLayerNames: [(value: unknown) => typeof value === 'string'],
};

/**
 * Requires styles to be in a cascade layer, so which style wins is decided by
 * the order of the layers rather than by specificity and source order.
 *
 * Reports:
 * - each rule with a declaration outside every `@layer`, on its selector,
 *   including a nested rule such as `& div` in `.p { & div { color: red } }`
 * - an `@keyframes` outside every `@layer`, once, because a layer also decides
 *   which keyframes of the same name win
 * - with `supportedLayerNames`, each rule or `@keyframes` for each layer it's
 *   in that isn't listed, by the layer's full name, such as `a.b` for
 *   `@layer a { @layer b {} }`
 *
 * Allows:
 * - a declaration in a layer inside its rule, as in
 *   `div { @layer base { color: red } }`
 * - a rule without declarations of its own, such as `.p` above
 * - `@font-face`, `@page` and other at-rules that hold descriptors
 * - a layer that can't be known, such as `@layer #{$name}` or inside an SCSS
 *   `@mixin` or `@include` or a Less mixin, and a selector only a preprocessor
 *   can resolve
 */
export const requireAtLayer: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const supportedLayerNames = [
      secondaryOptions.supportedLayerNames ?? [],
    ].flat();
    // Every declaration directly in the same block is in the same layer
    const checkedParents = new Set<ContextNode>();
    const reportedProblems = new Map<StyledBlock, Set<string | undefined>>();

    root.walkDecls((decl) => {
      const parent = ancestors(decl).next().value;

      if (!parent || checkedParents.has(parent)) {
        return;
      }

      const block = findStyledBlock(decl);

      if (!block) {
        return;
      }

      checkedParents.add(parent);

      const problem = findLayerProblem({
        layer: findLayer(decl),
        supportedLayerNames,
      });

      if (!problem) {
        return;
      }

      // A rule's styles may be in several blocks, such as beside an `@media`
      const problemKey =
        problem.kind === 'not-wrapped' ? undefined : problem.layerName;
      const reportedKeys =
        reportedProblems.get(block) ?? new Set<string | undefined>();

      if (reportedKeys.has(problemKey)) {
        return;
      }

      reportedProblems.set(block, reportedKeys.add(problemKey));

      const position = {
        endIndex: getPreludeLength(block),
        index: 0,
        node: block,
        result,
        ruleName: name,
      };

      if (problem.kind === 'not-wrapped') {
        report({
          ...position,
          message: messages.notWrapped,
          messageArgs: [supportedLayerNames.join(', ')],
        });
      } else {
        report({
          ...position,
          message: messages.unsupportedName,
          messageArgs: [problem.layerName, supportedLayerNames.join(', ')],
        });
      }
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
