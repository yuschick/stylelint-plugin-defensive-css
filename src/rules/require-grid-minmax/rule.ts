/**
 * @author Daniel Yuschick
 * @fileoverview Rule to help prevent grid content blowouts by enforcing the use of minmax() for '1fr' values.
 * @license MIT
 */

import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { matchesIgnorePattern } from '@package-utils/ignore';
import { hasMatchingAncestor } from '@package-utils/traversal';
import type { FixProps, SeverityProps } from '@package-utils/types';
import { fixOption, severityOption } from '@package-utils/types';

import { messages, meta, name } from './meta';

const { report, validateOptions } = stylelint.utils;

interface SecondaryOptions extends SeverityProps, FixProps {
  ignore?: (string | RegExp)[];
}

/* Matches a standalone '1fr' token, but not '11fr' or '2.1fr' */
const rawFrPattern = /(?<![\w.-])1fr\b/gi;

/* Matches the opening of a function whose contents protect '1fr' values */
const protectedFunctionStart = /(?<![\w-])(?:minmax|fit-content)\(/gi;

/**
 * Split a value into alternating unprotected and protected segments, where a protected
 * segment is a complete minmax() or fit-content() call. Parentheses are balanced to any
 * depth, so nested functions such as minmax(min(100%, var(--x)), 1fr) stay intact.
 */
function splitProtectedSegments(
  value: string,
): { protected: boolean; text: string }[] {
  const segments: { protected: boolean; text: string }[] = [];
  let cursor = 0;

  protectedFunctionStart.lastIndex = 0;

  let match: RegExpExecArray | null;

  while ((match = protectedFunctionStart.exec(value))) {
    const start = match.index;
    let depth = 0;
    let end = start + match[0].length - 1;

    for (; end < value.length; end++) {
      if (value[end] === '(') {
        depth++;
      }
      if (value[end] === ')' && --depth === 0) {
        break;
      }
    }

    segments.push({ protected: false, text: value.slice(cursor, start) });
    segments.push({ protected: true, text: value.slice(start, end + 1) });

    cursor = end + 1;
    protectedFunctionStart.lastIndex = cursor;
  }

  segments.push({ protected: false, text: value.slice(cursor) });

  return segments;
}

function hasUnprotectedFr(value: string): boolean {
  return splitProtectedSegments(value).some(
    (segment) =>
      !segment.protected &&
      new RegExp(rawFrPattern.source, 'i').test(segment.text),
  );
}

function replaceUnprotectedFr(value: string): string {
  return splitProtectedSegments(value)
    .map((segment) =>
      segment.protected
        ? segment.text
        : segment.text.replace(rawFrPattern, 'minmax(0, 1fr)'),
    )
    .join('');
}

export const requireGridMinmax: Rule = (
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
          ignore: [
            (value: unknown) => {
              return typeof value === 'string' || value instanceof RegExp;
            },
          ],
          ...severityOption,
          ...fixOption,
        },
      },
    );

    if (!hasValidOptions) {
      return;
    }

    const { ignore = [], severity } = secondaryOptions;

    root.walkDecls(/grid-template-columns|grid-auto-columns/, (decl) => {
      /* Skip the declaration if any ancestor selector should be ignored */
      if (
        hasMatchingAncestor({
          node: decl,
          predicate: (ancestor) => {
            return (
              ancestor.type === 'rule' &&
              matchesIgnorePattern({
                patterns: ignore,
                value: ancestor.selector,
              })
            );
          },
        })
      ) {
        return;
      }

      /* Skip is the value is 'subgrid' */
      if (decl.value === 'subgrid') {
        return;
      }

      /* If no raw '1fr' values exist outside of minmax() or fit-content(), return early */
      if (!hasUnprotectedFr(decl.value)) {
        return;
      }

      /* A raw '1fr' value has been found, report and fix only the unprotected values */
      function fix() {
        decl.value = replaceUnprotectedFr(decl.value);
      }

      report({
        fix,
        message: messages.rejected(),
        node: decl,
        result,
        ruleName: name,
        severity,
      });
    });
  };
};

requireGridMinmax.ruleName = name;
requireGridMinmax.messages = messages;
requireGridMinmax.meta = meta;
