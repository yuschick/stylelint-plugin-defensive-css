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
import type { ToggleOption } from '@package-utils/toggle-option';
import { isToggleOption, toToggle } from '@package-utils/toggle-option';
import type { SeverityProps } from '@package-utils/types';

import { messages, meta, name } from './meta';
import { findAreaLines } from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  columns?: ToggleOption;
  rows?: ToggleOption;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  columns: isToggleOption,
  rows: isToggleOption,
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
 * - a track at the edge of a grid area, which names its line, whether the
 *   areas are in the same shorthand or in a `grid-template-areas` that applies
 *   wherever the tracks do. A line that every area spans still needs a name,
 *   as in `"head head" 40px / [a] 1fr [b] 1fr`.
 * - a row in a shorthand that follows an area string, as in `"head" 40px`
 * - `none`, `subgrid` and CSS-wide keywords, which size no tracks
 * - implicit tracks, which can't have names: `grid-auto-columns`,
 *   `grid-auto-rows` and the sizes beside `auto-flow`
 * - an axis turned off with the `columns` or `rows` option
 * - a value the plugin can't read, such as `var(--columns)`, and a track right
 *   after one, which may end with a name
 * - a track without a name beside something that may set areas, such as
 *   `@include grid` or `grid-template-areas: var(--areas)`
 */
export const requireNamedGridLines: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const axisToggles = {
      columns: toToggle(secondaryOptions.columns),
      rows: toToggle(secondaryOptions.rows),
    };

    if (!axisToggles.columns.isEnabled && !axisToggles.rows.isEnabled) {
      return;
    }

    root.walkDecls(/^grid(?:-template(?:-(?:columns|rows))?)?$/i, (decl) => {
      if (!isStandardSyntaxDeclaration(decl)) {
        return;
      }

      const valueOffset = getValueOffset(decl);
      const valueSource = getValueSource(decl);

      for (const { axis, end, start, startLine } of getGridTracks({
        areaLines: findAreaLines(decl),
        decl,
      })) {
        const { isEnabled, severity } = axisToggles[axis];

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
