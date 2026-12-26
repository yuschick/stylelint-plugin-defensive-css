import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { isStandardSyntaxDeclaration } from '@package-lib/css-context';
import {
  getGridTracks,
  getValueOffset,
  getValueSource,
} from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import type { SeverityProps } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  columns?: boolean | [boolean, SeverityProps];
  rows?: boolean | [boolean, SeverityProps];
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  columns: [(value: unknown) => validateBasicOption(value)],
  rows: [(value: unknown) => validateBasicOption(value)],
};

/**
 * Requires a named line before each grid track, so items are placed by name
 * and stay in place when tracks are added or reordered.
 *
 * Reports:
 * - each track without a `[name]` right before it, on its own, in
 *   `grid-template-columns`, `grid-template-rows`, `grid` and `grid-template`
 * - a track in `repeat()` that would have no name if the tracks were written
 *   out, such as `2fr` in `repeat(2, [a] 1fr 2fr)`
 *
 * Allows:
 * - a last line without a name, as in `[a] 1fr`
 * - a row in a shorthand that follows an area string, as in `"head" 40px`,
 *   because the area names its lines. The columns still need names, as they do
 *   beside `grid-template-areas`.
 * - `none`, `subgrid` and CSS-wide keywords, which size no tracks
 * - implicit tracks, which can't have names: `grid-auto-columns`,
 *   `grid-auto-rows` and the sizes beside `auto-flow`
 * - an axis turned off with the `columns` or `rows` option
 * - a value the plugin can't read, such as `var(--columns)`, and a track right
 *   after one, which may end with a name
 */
export const requireNamedGridLines: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const axisOptions = {
      columns: toAxisOption(secondaryOptions.columns),
      rows: toAxisOption(secondaryOptions.rows),
    };

    if (!axisOptions.columns.isEnabled && !axisOptions.rows.isEnabled) {
      return;
    }

    root.walkDecls(/^grid(?:-template(?:-(?:columns|rows))?)?$/i, (decl) => {
      if (!isStandardSyntaxDeclaration(decl)) {
        return;
      }

      const valueOffset = getValueOffset(decl);
      const valueSource = getValueSource(decl);

      for (const { axis, end, start, startLine } of getGridTracks(decl)) {
        const { isEnabled, severity } = axisOptions[axis];

        if (!isEnabled || startLine !== 'unnamed') {
          continue;
        }

        report({
          endIndex: valueOffset + end,
          index: valueOffset + start,
          message: messages.rejected,
          messageArgs: [valueSource.slice(start, end), decl.prop],
          node: decl,
          result,
          ruleName: name,
          severity,
        });
      }
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});

interface AxisOption extends SeverityProps {
  isEnabled: boolean;
}

// Without a severity of its own, an axis takes the rule's
function toAxisOption(
  option: boolean | [boolean, SeverityProps] = true,
): AxisOption {
  const [isEnabled, { severity }] = Array.isArray(option)
    ? option
    : [option, {}];

  return { isEnabled, severity };
}
