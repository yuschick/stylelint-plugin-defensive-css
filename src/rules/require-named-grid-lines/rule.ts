/**
 * @author Daniel Yuschick
 * @fileoverview Rule to require named grid lines in grid templates.
 * @license MIT
 */

import type { Rule, Severity } from 'stylelint';
import stylelint from 'stylelint';

import type { SeverityProps } from '@package-utils/types';
import { severityOption } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { messages, meta, name } from './meta';
import {
  isValueInvalidForLineNames,
  parseGridShorthand,
  shouldSkipRowsValidation,
} from './utils';

const { report, validateOptions } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  columns?: boolean | [boolean, SeverityProps];
  rows?: boolean | [boolean, SeverityProps];
}

export const requireNamedGridLines: Rule = (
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
          columns: [(value: unknown) => validateBasicOption(value)],
          rows: [(value: unknown) => validateBasicOption(value)],
        },
      },
    );

    if (!hasValidOptions) {
      return;
    }

    // Default both to true
    const shouldValidateColumns = secondaryOptions.columns !== false;
    const shouldValidateRows = secondaryOptions.rows !== false;

    // If both are disabled, nothing to check
    if (!shouldValidateColumns && !shouldValidateRows) {
      return;
    }

    const { severity } = secondaryOptions;
    const columnsSeverity: Severity | undefined = Array.isArray(
      secondaryOptions.columns,
    )
      ? secondaryOptions.columns[1].severity
      : severity;
    const rowsSeverity: Severity | undefined = Array.isArray(
      secondaryOptions.rows,
    )
      ? secondaryOptions.rows[1].severity
      : severity;

    root.walkDecls((decl) => {
      const { prop, value } = decl;

      // Check grid-template-columns
      if (prop === 'grid-template-columns' && shouldValidateColumns) {
        if (isValueInvalidForLineNames(value)) {
          report({
            message: messages.rejected(decl.prop + ': ' + decl.value),
            node: decl,
            result,
            ruleName: name,
            severity: columnsSeverity,
            word: decl.value,
          });
        }
        return;
      }

      // Check grid-template-rows
      if (prop === 'grid-template-rows' && shouldValidateRows) {
        if (isValueInvalidForLineNames(value)) {
          report({
            message: messages.rejected(decl.prop + ': ' + decl.value),
            node: decl,
            result,
            ruleName: name,
            severity: rowsSeverity,
            word: decl.value,
          });
        }
        return;
      }

      // Check grid shorthand
      if (prop === 'grid') {
        const parsed = parseGridShorthand(value);

        if (!parsed) {
          return;
        }

        const { rows: rowsValue, columns: colsValue } = parsed;
        let hasInvalidRows = false;
        let hasInvalidColumns = false;

        // Validate rows
        if (shouldValidateRows) {
          const shouldSkipRows = shouldSkipRowsValidation(rowsValue);

          if (!shouldSkipRows && isValueInvalidForLineNames(rowsValue)) {
            hasInvalidRows = true;
          }
        }

        // Validate columns
        if (shouldValidateColumns && isValueInvalidForLineNames(colsValue)) {
          hasInvalidColumns = true;
        }

        // Report if either is invalid
        if (hasInvalidRows || hasInvalidColumns) {
          report({
            message: messages.rejected(decl.prop + ': ' + decl.value),
            node: decl,
            result,
            ruleName: name,
            word: decl.value,
          });
        }
      }
    });
  };
};

requireNamedGridLines.ruleName = name;
requireNamedGridLines.messages = messages;
requireNamedGridLines.meta = meta;
