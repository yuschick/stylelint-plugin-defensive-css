/**
 * @author Daniel Yuschick
 * @fileoverview Rule to enforce safe use of the clamp() function for font sizes
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { checkForCustomProperty } from '@package-utils/css';
import type { SeverityProps } from '@package-utils/types';
import { severityOption } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { messages, meta, name } from './meta';
import { parseClampArguments } from './utils';

const { report, validateOptions } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  maxRatio?: number;
  reportUnresolvable?: boolean | [boolean, SeverityProps];
}

export const noUnsafeClampFontSize: Rule = (
  primaryOption,
  secondaryOptions: SecondaryOptions = {},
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
        possible: {
          ...severityOption,
          maxRatio: [
            (value: unknown) => typeof value === 'number' && value > 0,
          ],
          reportUnresolvable: [(value: unknown) => validateBasicOption(value)],
        },
      },
    );

    if (!hasValidOptions) {
      return;
    }

    const { severity = 'error', maxRatio = 2.5 } = secondaryOptions;

    const reportUnresolvableOption =
      secondaryOptions.reportUnresolvable ?? true;
    const shouldReportUnresolvable = Array.isArray(reportUnresolvableOption)
      ? reportUnresolvableOption[0]
      : reportUnresolvableOption;
    const unresolvableSeverity = Array.isArray(reportUnresolvableOption)
      ? reportUnresolvableOption[1].severity || severity
      : severity;

    const dimensionPattern = /^\s*(\d*\.?\d+)\s*([a-z%]+)\s*$/i;
    const viewportUnitPattern = /(^|[^a-z-])[dsl]?v(?:w|h|min|max|i|b)\b/i;

    root.walkDecls(/^font(-size)?$/, (decl) => {
      /**
       * 1. Check if the font size is defined using the clamp() function.
       * If not, return early.
       */
      const clampArgs = parseClampArguments(decl.value);

      if (!clampArgs) {
        return;
      }

      /**
       * 2. Extract min, preferred and max values from the clamp() function.
       * If the preferred value isn't sized with a viewport unit, return early.
       */
      const [min, preferred, max] = clampArgs;
      const hasPreferredViewportUnit = viewportUnitPattern.test(preferred);

      if (!hasPreferredViewportUnit) {
        return;
      }

      /**
       * 3. Check if min or max contains var() — if so, skip entirely.
       */
      if (checkForCustomProperty(min)[0] || checkForCustomProperty(max)[0]) {
        return;
      }

      /**
       * 4. Parse numeric value and unit from min and max.
       * If they cannot be parsed, report as unresolvable.
       */
      const minMatch = min.match(dimensionPattern);
      const maxMatch = max.match(dimensionPattern);

      if (!minMatch || !maxMatch) {
        if (shouldReportUnresolvable) {
          report({
            message: messages.unresolvable(decl.value),
            node: decl,
            result,
            ruleName: name,
            severity: unresolvableSeverity,
          });
        }

        return;
      }

      const [, minNumber = '', rawMinUnit = ''] = minMatch;
      const [, maxNumber = '', rawMaxUnit = ''] = maxMatch;
      const minValue = parseFloat(minNumber);
      const minUnit = rawMinUnit.trim().toLowerCase();
      const maxValue = parseFloat(maxNumber);
      const maxUnit = rawMaxUnit.trim().toLowerCase();

      /**
       * 5. Check if the min and max values have the same units.
       * If they don't, the ratio can't be determined — report as unresolvable.
       */
      if (minUnit !== maxUnit) {
        if (shouldReportUnresolvable) {
          report({
            message: messages.unresolvable(decl.value),
            node: decl,
            result,
            ruleName: name,
            severity: unresolvableSeverity,
          });
        }

        return;
      }

      /**
       * 6. Since min and max share the same unit, compare their ratio to maxRatio.
       * If it exceeds maxRatio, report.
       */
      const ratio = minValue > 0 ? maxValue / minValue : Infinity;

      if (ratio > maxRatio) {
        report({
          message: messages.exceedsRatio(
            `${minValue}${minUnit}`,
            `${maxValue}${maxUnit}`,
            maxRatio,
          ),
          node: decl,
          result,
          ruleName: name,
          severity,
        });
      }
    });
  };
};

noUnsafeClampFontSize.ruleName = name;
noUnsafeClampFontSize.messages = messages;
noUnsafeClampFontSize.meta = meta;
