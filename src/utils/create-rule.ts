import type { Root } from 'postcss';
import type {
  PostcssResult,
  Rule,
  RuleMessages,
  RuleMeta,
  RuleOptionsPossible,
} from 'stylelint';
import stylelint from 'stylelint';

import { isObject } from './validation';

/**
 * Secondary options that Stylelint accepts and applies for every rule, so a
 * rule never validates them
 */
type StylelintOptionName =
  'disableFix' | 'message' | 'reportDisables' | 'severity' | 'url';

/** Whether an option's whole value is one the rule can use */
type OptionTest = (value: unknown) => boolean;

/**
 * The accepted values of each of a rule's own secondary options. Every option
 * must be listed.
 *
 * - An array is for an option that takes one item or a list of them, such as
 *   `ignore`. It holds the possible items, as for `validateOptions()`, and
 *   each item is checked on its own.
 * - A function is for any other option, and is given the whole value, so it
 *   can reject a list, or judge one such as `[true, { severity: 'warning' }]`.
 */
export type PossibleOptions<SecondaryOptions> = {
  [Option in Exclude<keyof SecondaryOptions, StylelintOptionName>]-?:
    OptionTest | RuleOptionsPossible[];
};

/** What a rule receives once its options are valid */
interface LintContext<SecondaryOptions> {
  result: PostcssResult;
  root: Root;
  secondaryOptions: Partial<SecondaryOptions>;
}

interface BaseRuleOptions<SecondaryOptions, Messages extends RuleMessages> {
  lint: (context: LintContext<SecondaryOptions>) => void;
  messages: Messages;
  meta: RuleMeta;
  name: string;
}

// A rule with its own secondary options must say what they accept, and a rule
// without them must not
type CreateRuleOptions<
  SecondaryOptions,
  Messages extends RuleMessages,
> = BaseRuleOptions<SecondaryOptions, Messages> &
  (Exclude<keyof SecondaryOptions, StylelintOptionName> extends never
    ? { possibleOptions?: never }
    : { possibleOptions: PossibleOptions<SecondaryOptions> });

/**
 * Creates a Stylelint rule that validates its options and carries its name,
 * messages and metadata, so the rule itself holds only its CSS logic.
 *
 * The primary option must be `true`. Secondary options are optional. For a
 * rule with its own, any option it doesn't list is rejected, except those
 * Stylelint applies to every rule, such as `severity`. A rule without its own
 * leaves secondary options unchecked, as Stylelint's built-in rules do.
 */
export function createRule<
  SecondaryOptions extends object,
  Messages extends RuleMessages = RuleMessages,
>({
  lint,
  messages,
  meta,
  name,
  possibleOptions,
}: CreateRuleOptions<SecondaryOptions, Messages>): Rule<
  unknown,
  SecondaryOptions | undefined,
  Messages
> {
  const possibleEntries = Object.entries<OptionTest | RuleOptionsPossible[]>(
    possibleOptions ?? {},
  );
  const possible = Object.fromEntries(
    possibleEntries.map(([option, accepted]) => [option, [accepted].flat()]),
  );
  const wholeValueOptions = new Set(
    possibleEntries
      .filter(([, accepted]) => typeof accepted === 'function')
      .map(([option]) => option),
  );

  // The primary option comes straight from the config, until validated
  const rule: Rule<unknown, SecondaryOptions | undefined, Messages> = (
    primaryOption,
    secondaryOptions,
  ) => {
    return (root, result) => {
      // Stylelint reports any secondary options as a misconfiguration when
      // `possible` is empty, before it skips the ones it applies itself
      const hasValidOptions = stylelint.utils.validateOptions(
        result,
        name,
        { actual: primaryOption, possible: [true] },
        ...(possibleOptions
          ? [
              {
                actual: toWholeValues({ secondaryOptions, wholeValueOptions }),
                optional: true,
                possible,
              },
            ]
          : []),
      );

      if (!hasValidOptions) {
        return;
      }

      lint({ result, root, secondaryOptions: secondaryOptions ?? {} });
    };
  };

  rule.ruleName = name;
  rule.messages = messages;
  rule.meta = meta;

  return rule;
}

interface ToWholeValuesOptions {
  /** As written in the config, so it may not be an object */
  secondaryOptions: unknown;
  wholeValueOptions: ReadonlySet<string>;
}

// `validateOptions()` flattens each option by one level and checks the items
// one by one, so an option's own array is wrapped in another to stay whole
function toWholeValues({
  secondaryOptions,
  wholeValueOptions,
}: ToWholeValuesOptions): unknown {
  if (!isObject(secondaryOptions)) {
    return secondaryOptions;
  }

  const entries = Object.entries<unknown>({ ...secondaryOptions });

  // Without one, what isn't a plain object, such as a `RegExp`, is still rejected
  return entries.some(([option]) => wholeValueOptions.has(option))
    ? Object.fromEntries(
        entries.map(([option, value]) => [
          option,
          wholeValueOptions.has(option) ? [value] : value,
        ]),
      )
    : secondaryOptions;
}
