import type { Severity } from 'stylelint';

import { severityOption } from './types';

/**
 * Whether `value` is a form a rule's own on/off option accepts: a boolean, or
 * `[boolean, { severity }]`. Give it to `possibleOptions` as a function, not
 * in an array, so it judges the whole value.
 *
 * @example
 * const possibleOptions: PossibleOptions<SecondaryOptions> = {
 *   columns: isToggleOption,
 * };
 */
export function isToggleOption(value: unknown): boolean {
  if (!Array.isArray(value)) {
    return typeof value === 'boolean';
  }

  const entries: unknown[] = value;
  const [isEnabled, severityProps] = entries;

  return (
    entries.length === 2 &&
    typeof isEnabled === 'boolean' &&
    isObject(severityProps) &&
    Object.entries(severityProps).every(
      ([key, severity]) => key === 'severity' && isSeverity(severity),
    )
  );
}

/** Whether `value` is an object with named keys, so not `null` or an array */
export function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSeverity(value: unknown): value is Severity {
  return severityOption.severity.some((severity) => severity === value);
}
