import { isObject } from '@package-utils/is-object';

import { getRuleTexts } from './rule-texts';

/** Rules whose `ignore` strings v2 read as regular expressions */
const ruleNames = [
  'defensive-css/no-user-select-none',
  'defensive-css/require-custom-property-fallback',
  'defensive-css/require-grid-minmax',
  'defensive-css/require-system-font-fallback',
];

/** A string v3 reads as a regular expression, such as `/^a/i`, but not `^a` */
const regexStringPattern = /^\/.*\/i?$/s;

const reason =
  'v2 read a string as a regular expression, and v3 compares its exact text unless it is written as `/regex/`.';

function getOldPatterns(setting: unknown): string[] {
  const secondary: unknown = Array.isArray(setting) ? setting[1] : undefined;

  return isObject(secondary)
    ? [secondary.ignore]
        .flat()
        .filter((pattern) => typeof pattern === 'string')
        .filter((pattern) => !regexStringPattern.test(pattern))
    : [];
}

/**
 * A line for each rule, in a config or its overrides, whose `ignore` holds a
 * string that v3 reads differently. What to write instead depends on what the
 * pattern is for, so nothing is changed.
 */
export function getIgnoreNotes(config: unknown): string[] {
  if (!isObject(config)) {
    return [];
  }

  const { overrides, rules } = config;
  const notes = ruleNames.flatMap((ruleName) => {
    const patterns = isObject(rules) ? getOldPatterns(rules[ruleName]) : [];

    return patterns.length === 0
      ? []
      : [`${ruleName}: \`ignore\` has ${patterns.join(', ')}. ${reason}`];
  });

  return [
    ...notes,
    ...(Array.isArray(overrides) ? overrides.flatMap(getIgnoreNotes) : []),
  ];
}

/** The same for a config that can only be searched as text. */
export function getIgnoreNotesFromText(text: string): string[] {
  return ruleNames
    .filter((ruleName) =>
      getRuleTexts({ ruleName, text }).some((ruleText) =>
        /\bignore\b/.test(ruleText),
      ),
    )
    .map((ruleName) => `${ruleName}: it may have \`ignore\`. ${reason}`);
}
