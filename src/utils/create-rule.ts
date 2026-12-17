import type { Root } from 'postcss';
import type {
  PostcssResult,
  Rule,
  RuleMessages,
  RuleMeta,
  RuleOptionsPossible,
} from 'stylelint';
import stylelint from 'stylelint';

/**
 * Secondary options that Stylelint accepts and applies for every rule, so a
 * rule never validates them
 */
type StylelintOptionName =
  'disableFix' | 'message' | 'reportDisables' | 'severity' | 'url';

/**
 * The accepted values of each of a rule's own secondary options, in the shape
 * of `validateOptions()`. Every option must be listed.
 */
export type PossibleOptions<SecondaryOptions> = {
  [
    Option in Exclude<keyof SecondaryOptions, StylelintOptionName>
  ]-?: RuleOptionsPossible[];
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
                actual: secondaryOptions,
                optional: true,
                possible: possibleOptions,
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
