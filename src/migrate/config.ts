import { isObject } from '@package-utils/is-object';

type Options = Record<string, unknown>;

interface OptionChange {
  /** What changed, and anything the project may still have to do */
  change: string;
  options: Options;
}

interface OptionMigration {
  /** The entry in `migrations/v3.json` */
  id: string;
  /** The change, or nothing when the options don't need it */
  migrate: (options: Options) => OptionChange | undefined;
  ruleNames: string[];
}

interface MigratedValue {
  changes: string[];
  value: unknown;
}

/** The rename's entry in `migrations/v3.json` */
const RENAME_ID = 'no-unsafe-fluid-font-size-rename';

const oldRuleName = 'defensive-css/no-unsafe-clamp-font-size';
const newRuleName = 'defensive-css/no-unsafe-fluid-font-size';

const optionMigrations: OptionMigration[] = [
  {
    id: 'fix-option',
    migrate({ fix, ...options }) {
      if (fix === undefined) {
        return undefined;
      }

      return fix === false
        ? {
            change: 'replaced `fix: false` with `disableFix: true`.',
            options: { ...options, disableFix: true },
          }
        : { change: 'removed `fix`.', options };
    },
    ruleNames: [
      'defensive-css/no-list-style-none',
      'defensive-css/require-dynamic-viewport-height',
      'defensive-css/require-grid-minmax',
    ],
  },
  {
    id: 'require-scrollbar-gutter-x-option',
    migrate({ x, ...options }) {
      return x === undefined ? undefined : { change: 'removed `x`.', options };
    },
    ruleNames: ['defensive-css/require-scrollbar-gutter'],
  },
  {
    id: 'require-system-font-fallback-strict',
    migrate: (options) =>
      withoutStrict({
        followUp:
          "To keep requiring a generic family, turn on Stylelint's `font-family-no-missing-generic-family-keyword`.",
        options,
      }),
    ruleNames: ['defensive-css/require-system-font-fallback'],
  },
  {
    id: 'require-pure-selectors-strict',
    migrate: (options) =>
      withoutStrict({
        followUp:
          "To keep rejecting every element, turn on Stylelint's `selector-max-type` with `0`.",
        options,
      }),
    ruleNames: ['defensive-css/require-pure-selectors'],
  },
  {
    id: 'require-pure-selectors-ignore-attribute-selectors',
    migrate({ ignoreAttributeSelectors, ...options }) {
      if (ignoreAttributeSelectors === undefined) {
        return undefined;
      }

      return {
        change:
          'renamed `ignoreAttributeSelectors` to `ignoreAttributeModifiers`.',
        // As in v2, the new name wins when a config has both
        options: {
          ignoreAttributeModifiers: ignoreAttributeSelectors,
          ...options,
        },
      };
    },
    ruleNames: ['defensive-css/require-pure-selectors'],
  },
];

/** What `migrateConfig()` handles: entries of `migrations/v3.json`, by ID */
export const migratedEntries = [
  { id: RENAME_ID, ruleNames: [oldRuleName] },
  ...optionMigrations.map(({ id, ruleNames }) => ({ id, ruleNames })),
];

function withoutStrict({
  followUp,
  options: { strict, ...options },
}: {
  followUp: string;
  options: Options;
}): OptionChange | undefined {
  if (strict === undefined) {
    return undefined;
  }

  return {
    // Without `strict: true`, the check was off, so nothing is lost
    change:
      strict === true ? `removed \`strict\`. ${followUp}` : 'removed `strict`.',
    options,
  };
}

// `[true, { … }]` with its options updated, or any other value as it is
function migrateSetting({
  ruleName,
  setting,
}: {
  ruleName: string;
  setting: unknown;
}): MigratedValue {
  if (!Array.isArray(setting)) {
    return { changes: [], value: setting };
  }

  const items: unknown[] = setting;
  const [primary, secondary] = items;

  if (!isObject(secondary)) {
    return { changes: [], value: setting };
  }

  let options = secondary;
  const changes: string[] = [];

  for (const { migrate, ruleNames } of optionMigrations) {
    const migrated = ruleNames.includes(ruleName)
      ? migrate(options)
      : undefined;

    if (migrated) {
      options = migrated.options;
      changes.push(`${ruleName}: ${migrated.change}`);
    }
  }

  if (changes.length === 0) {
    return { changes, value: setting };
  }

  return {
    changes,
    value: Object.keys(options).length === 0 ? primary : [primary, options],
  };
}

function migrateRules(rules: Record<string, unknown>): MigratedValue {
  const changes: string[] = [];
  const entries = Object.entries(rules).flatMap(([ruleName, setting]) => {
    if (ruleName !== oldRuleName) {
      const migrated = migrateSetting({ ruleName, setting });

      changes.push(...migrated.changes);

      return [[ruleName, migrated.value]];
    }

    // A config that already has the new name keeps that setting
    const isReplaced = newRuleName in rules;

    changes.push(
      `${oldRuleName}: ${isReplaced ? 'removed, because the config already has' : 'renamed to'} \`${newRuleName}\`. Rename it in any \`stylelint-disable\` comments too.`,
    );

    return isReplaced ? [] : [[newRuleName, setting]];
  });

  return { changes, value: Object.fromEntries(entries) };
}

/**
 * A Stylelint config with every change from v2 to v3 that needs no judgment,
 * in its own rules and those of its overrides, and a line about each change.
 */
export function migrateConfig(config: unknown): MigratedValue {
  if (!isObject(config)) {
    return { changes: [], value: config };
  }

  const migrated = { ...config };
  const changes: string[] = [];

  if (isObject(config.rules)) {
    const rules = migrateRules(config.rules);

    changes.push(...rules.changes);
    migrated.rules = rules.value;
  }

  if (Array.isArray(config.overrides)) {
    migrated.overrides = config.overrides.map((override: unknown) => {
      const { changes: overrideChanges, value } = migrateConfig(override);

      changes.push(...overrideChanges);

      return value;
    });
  }

  return { changes, value: migrated };
}
