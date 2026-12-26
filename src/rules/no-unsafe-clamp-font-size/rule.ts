import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { isStandardSyntaxDeclaration } from '@package-lib/css-context';
import {
  getFontSizeClamps,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { messages, meta, name } from './meta';
import { findClampProblem } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  maxRatio?: number;
  reportUnresolvable?: boolean | [boolean, SeverityProps];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  maxRatio: [(value: unknown) => typeof value === 'number' && value > 0],
  reportUnresolvable: [(value: unknown) => validateBasicOption(value)],
};

/**
 * Limits how far apart the min and max of a fluid font size are, because text
 * sized with viewport units may not reach 200% of its size when a user zooms
 * in, which WCAG SC 1.4.4 requires.
 *
 * Reports:
 * - each `clamp()` with a viewport unit in its middle argument, in `font-size`
 *   or `font`, whose max is more than `maxRatio` times its min, also when
 *   it's scaled in `calc()` or is a `var()` fallback
 * - with `reportUnresolvable`, which is on by default, one whose min and max
 *   can't be compared as written, because their units differ or they need
 *   calculating, such as `calc(1rem + 2px)` or `0`
 *
 * Allows:
 * - a `clamp()` without a viewport unit, which scales with zoom
 * - a min or max that can't be known, such as `var(--min)`, `env()`, `none`,
 *   SCSS `$min` or a custom function, whatever `reportUnresolvable` is
 * - a `clamp()` that is only a part of the size, such as
 *   `calc(1rem + clamp(…))` or `min(2rem, clamp(…))`, because its ratio isn't
 *   the size's
 * - the line height in `font`, and custom properties, which may not be sizes
 */
export const noUnsafeClampFontSize: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const { maxRatio = 2.5, reportUnresolvable = true } = secondaryOptions;
    // Without a severity of its own, the option takes the rule's
    const [shouldReportUnresolvable, unresolvableProps] = Array.isArray(
      reportUnresolvable,
    )
      ? reportUnresolvable
      : [reportUnresolvable, {}];

    root.walkDecls(/^font(?:-size)?$/i, (decl) => {
      if (!/clamp\(/i.test(decl.value) || !isStandardSyntaxDeclaration(decl)) {
        return;
      }

      const valueOffset = getValueOffset(decl);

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

        if (problem?.kind === 'unresolvable' && shouldReportUnresolvable) {
          report({
            ...position,
            message: messages.unresolvable,
            messageArgs: [getValueSource(decl).slice(clamp.start, clamp.end)],
            severity: unresolvableProps.severity,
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
