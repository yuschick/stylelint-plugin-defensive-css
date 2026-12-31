/**
 * Every discrete media feature the module evaluates, with all of its values.
 * The first value is the one that is false in a boolean context, so `(hover)`
 * means any value but `none`.
 * https://drafts.csswg.org/mediaqueries-4/#mq-boolean-context
 *
 * A feature not listed here is still parsed, but treated as independent.
 */
export const mediaFeatures = {
  'any-hover': ['none', 'hover'],
  'forced-colors': ['none', 'active'],
  hover: ['none', 'hover'],
  'prefers-reduced-motion': ['no-preference', 'reduce'],
} as const satisfies Record<string, readonly [string, ...string[]]>;

/** A media feature the module evaluates, such as `hover` */
export type MediaFeatureName = keyof typeof mediaFeatures;

/**
 * A media feature value a rule requires, such as
 * `{ feature: 'hover', value: 'hover' }` for `(hover: hover)`. A misspelled
 * feature, or a value the feature can't take, fails to compile.
 */
export type MediaFeatureGuard = {
  [Feature in MediaFeatureName]: {
    capability?: never;
    feature: Feature;
    isSupported?: never;
    value: (typeof mediaFeatures)[Feature][number];
  };
}[MediaFeatureName];

/** Whether `name`, already lowercased, is a media feature the module evaluates */
export function isMediaFeatureName(name: string): name is MediaFeatureName {
  return Object.hasOwn(mediaFeatures, name);
}
