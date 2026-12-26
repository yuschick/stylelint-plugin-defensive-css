import type { Severity } from 'stylelint';

import { severityOption } from './types';

/**
 * Whether `value` is a form a rule's own on/off option accepts: a boolean,
 * `[boolean, { severity }]`, or `{ severity }` alone
 */
export function validateBasicOption(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return true;
  }

  if (Array.isArray(value)) {
    const entries: unknown[] = value;
    const [enabled, severityProps] = entries;

    return (
      entries.length === 2 &&
      typeof enabled === 'boolean' &&
      isObject(severityProps) &&
      (!('severity' in severityProps) || isSeverity(severityProps.severity))
    );
  }

  if (!isObject(value)) {
    return false;
  }

  return 'severity' in value
    ? isSeverity(value.severity)
    : Object.keys(value).length === 0;
}

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSeverity(value: unknown): value is Severity {
  return severityOption.severity.some((severity) => severity === value);
}
