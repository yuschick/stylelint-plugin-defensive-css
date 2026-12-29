import type { Declaration, Root } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getAtRuleName,
  getOwner,
  isStandardSyntaxDeclaration,
} from '@package-lib/css-context';
import { getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';

import type { MotionDeclarations } from './cascade';
import { canPlay, groupByElement } from './cascade';
import { messages, meta, name } from './meta';
import {
  getReferenceDefinitions,
  resolveTokens,
  toWrittenRange,
} from './tokens';
import type { Keyframes } from './utils';
import { getMotionParts, groupKeyframes } from './utils';

const { report } = stylelint.utils;

/** `transition` or `ANIMATION-NAME`, but not `transition-delay` or `--animation` */
const motionPropertyPattern =
  /^(?:animation(?:-(?:duration|name|play-state|timeline))?|background(?:-attachment)?|navigation|scroll-behavior|transition(?:-(?:duration|property))?|view-transition-name)$/i;

/**
 * Requires motion to respect `prefers-reduced-motion`, so people who ask their
 * device for less motion get none. Motion can be turned on only in
 * `@media (prefers-reduced-motion: no-preference)`, or turned off in
 * `@media (prefers-reduced-motion: reduce)`.
 *
 * Reports:
 * - each animation in `animation` or `animation-duration` that has a duration
 * - each property a `transition`, or `transition-property` with a duration
 *   beside it, can move, such as `transform`, or every property when the
 *   shorthand names none
 * - each `scroll()`, `view()` or named timeline in `animation-timeline`, which
 *   needs no duration, when the `@keyframes` it plays move something. One whose
 *   `animation` has a duration is reported there instead.
 * - each `fixed` in `background` or `background-attachment`
 * - `scroll-behavior: smooth`
 * - a `view-transition-name`, and `navigation: auto` in `@view-transition`
 *
 * Allows:
 * - any equivalent guard, such as `not (prefers-reduced-motion: reduce)`, and a
 *   condition the plugin can't read, such as `@include`, which may be one
 * - motion turned off for `reduce`, by a later declaration in the same rule or
 *   for the same selector, or by an `!important` reset such as `* {}`. One that
 *   covers only some widths or some selectors of a list isn't enough.
 * - a duration of 1ms or less, even with a delay, as in `transform 0s 1s`
 *   A scroll-driven animation plays in full at any duration, so only `0s`
 *   turns it off.
 * - a scroll-driven animation that only fades or changes color, or whose
 *   `@keyframes` are in another file
 * - a transition that moves nothing: a color, `opacity`, `filter`, or a
 *   property that switches at once, such as `visibility` or `display`
 * - a value the plugin can't read, such as `var(--transition)` without one
 *   certain value in Stylelint's `referenceFiles` and the file itself, SCSS
 *   `$duration` or `calc()`, and a transition of a custom property, which may
 *   drive anything. What is certain beside it is still reported, such as
 *   `transform` in `transform 1s var(--easing)`.
 * - `transition-duration` or `transition-property` on its own, because the
 *   other is set elsewhere
 */
export const requirePrefersReducedMotion: Rule = createRule<SeverityProps>({
  lint: ({ result, root }) => {
    const resolvedDecls = resolveTokens({
      getDecls: getMotionDecls,
      referenceDefinitions: getReferenceDefinitions({
        referenceRoots: result.stylelint.referenceRoots,
      }),
      root,
    });
    let keyframes: Keyframes | undefined;
    let motionDecls: MotionDeclarations | undefined;

    for (const { decl, original, replacements } of resolvedDecls) {
      const motionParts = isStandardSyntaxDeclaration(decl)
        ? getMotionParts(decl)
        : [];

      if (motionParts.length === 0) {
        continue;
      }

      // Most files have no motion, so nothing is grouped until one does
      keyframes ??= groupKeyframes(root);
      motionDecls ??= groupByElement(
        resolvedDecls.map((resolved) => resolved.decl),
      );

      const valueOffset = getValueOffset(original);

      for (const part of motionParts) {
        if (!canPlay({ decl, keyframes, motionDecls, part })) {
          continue;
        }

        const { end, start } = toWrittenRange({ range: part, replacements });

        report({
          endIndex: valueOffset + end,
          index: valueOffset + start,
          message: messages[part.kind],
          messageArgs: part.messageArgs,
          node: original,
          result,
          ruleName: name,
        });
      }
    }
  },
  messages,
  meta,
  name,
});

function getMotionDecls(root: Root): Declaration[] {
  const decls: Declaration[] = [];

  root.walkDecls(motionPropertyPattern, (decl) => {
    if (!isUnrelatedNavigation(decl)) {
      decls.push(decl);
    }
  });

  return decls;
}

// `navigation` causes motion only as the `@view-transition` descriptor
function isUnrelatedNavigation(decl: Declaration): boolean {
  const owner = getOwner(decl);

  return (
    /^navigation$/i.test(decl.prop) &&
    (owner.kind !== 'descriptors' ||
      getAtRuleName(owner.atRule) !== 'view-transition')
  );
}
