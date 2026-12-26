import type { Severity } from 'stylelint';

import { isObject } from './is-object';
import type { SeverityProps } from './types';

/**
 * A rule's own on/off option, such as `columns`, with a severity of its own if
 * it needs one
 */
export type ToggleOption = boolean | [boolean, SeverityProps];

const severities: Severity[] = ['error', 'warning'];

/**
 * Whether `value` is a `ToggleOption`. Give it to `possibleOptions` as a
 * function, not in an array, so it judges the whole value.
 *
 * @example
 * const possibleOptions: PossibleOptions<SecondaryOptions> = {
 *   columns: isToggleOption,
 * };
 */
export function isToggleOption(value: unknown): value is ToggleOption {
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

/** What a `ToggleOption` says, whichever form it's written in */
export interface Toggle extends SeverityProps {
  isEnabled: boolean;
}

/**
 * Reads an on/off option, which is on when it isn't set. Pass its `severity`
 * to `report()` as it is: when it's `undefined`, the problem takes the rule's.
 *
 * @example
 * const { isEnabled, severity } = toToggle(secondaryOptions.columns);
 */
export function toToggle(option: ToggleOption = true): Toggle {
  const [isEnabled, { severity }] = Array.isArray(option)
    ? option
    : [option, {}];

  return { isEnabled, severity };
}

function isSeverity(value: unknown): value is Severity {
  return severities.some((severity) => severity === value);
}
