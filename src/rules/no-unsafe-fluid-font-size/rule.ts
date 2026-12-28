import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { isStandardSyntaxDeclaration } from '@package-lib/css-context';
import {
  findViewportFontSize,
  getFontSizeClamps,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { ToggleOption } from '@package-utils/toggle-option';
import { isToggleOption, toToggle } from '@package-utils/toggle-option';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findClampProblem } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  maxRatio?: number;
  reportUnresolvable?: ToggleOption;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  maxRatio: (value: unknown) => typeof value === 'number' && value > 0,
  reportUnresolvable: isToggleOption,
};

/** `5vw`, `2DVMIN` or `10px + 1.5vh`, but not a container's `5cqw` */
const viewportUnitPattern = /\dv|\d[dls]v/i;

/**
 * Requires a fluid font size to grow enough when a user zooms in. Viewport
 * units don't grow with zoom, so text sized with them may not reach 200% of
 * its size, which WCAG SC 1.4.4 requires.
 *
 * Reports:
 * - a size in `font-size` or `font` that viewport units set or limit on their
 *   own, such as `5vw`, `calc(2vw * 1.5)`, `min(5vw, 3rem)` or a `clamp()` whose
 *   min is in viewport units or `none`, also when it's a `var()` fallback
 * - any other `clamp()` with a viewport unit in its middle argument, whose max
 *   is more than `maxRatio` times its min, also when it's scaled in `calc()` or
 *   is a `var()` fallback
 * - with `reportUnresolvable`, which is on by default, one whose min and max
 *   can't be compared as written, because their units differ or they need
 *   calculating, such as `calc(1rem + 2px)` or `0`
 *
 * Allows:
 * - a size without a viewport unit, which scales with zoom
 * - a size with another part that grows, such as `calc(1rem + 2vw)` or
 *   `max(1rem, 5vw)`, because whether it grows enough depends on the screen
 * - a value that can't be known, such as `calc(5vw * var(--scale))`, or a min
 *   or max such as `var(--min)`, `env()`, SCSS `$min` or a custom function,
 *   whatever `reportUnresolvable` is
 * - a `clamp()` that is only a part of the size, such as
 *   `calc(1rem + clamp(…))` or `min(2rem, clamp(…))`, because its ratio isn't
 *   the size's
 * - the line height in `font`, and custom properties, which may not be sizes
 */
export const noUnsafeFluidFontSize: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { maxRatio = 2.5, reportUnresolvable } = secondaryOptions;
    const unresolvable = toToggle(reportUnresolvable);

    root.walkDecls(/^font(?:-size)?$/i, (decl) => {
      if (
        !viewportUnitPattern.test(decl.value) ||
        !isStandardSyntaxDeclaration(decl)
      ) {
        return;
      }

      const valueOffset = getValueOffset(decl);
      const viewportSize = findViewportFontSize(decl);

      if (viewportSize) {
        const { end, start } = viewportSize;

        report({
          endIndex: valueOffset + end,
          index: valueOffset + start,
          message: messages.viewportSize,
          messageArgs: [getValueSource(decl).slice(start, end)],
          node: decl,
          result,
          ruleName: name,
        });

        // It's the whole size, so a `clamp()` in it is part of the same problem
        return;
      }

      for (const clamp of getFontSizeClamps(decl)) {
        const problem = findClampProblem({ clamp, maxRatio });
        const position = {
          endIndex: valueOffset + clamp.end,
          index: valueOffset + clamp.start,
          node: decl,
          result,
          ruleName: name,
        };

        if (problem?.kind === 'exceeds-ratio') {
          report({
            ...position,
            message: messages.exceedsRatio,
            messageArgs: [problem.min, problem.max, maxRatio],
          });
        }

        if (problem?.kind === 'unresolvable' && unresolvable.isEnabled) {
          report({
            ...position,
            message: messages.unresolvable,
            messageArgs: [getValueSource(decl).slice(clamp.start, clamp.end)],
            severity: unresolvable.severity,
          });
        }
      }
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});
