/**
 * Lints code for the shared test helpers, and finds the rule they test.
 */

import type { Config, LintResult, Plugin, Rule } from 'stylelint';
import stylelint from 'stylelint';

import { toRegisteredRule } from './registered-rule';

interface LintWithConfigOptions {
  code: string;
  config: Config;
  customSyntax?: string;
  fix?: boolean;
}

/** The result for `code`, with the code as it is after any fix */
export async function lintWithConfig(
  options: LintWithConfigOptions,
): Promise<LintResult & { fixedCode: string }> {
  const { results } = await stylelint.lint(options);
  const [result] = results;
  const postcssResult = result?._postcssResult;

  if (!result || !postcssResult) {
    throw new TypeError('Stylelint returned no result');
  }

  return {
    ...result,
    // Read from the PostCSS result, because `code` and `output` differ
    // between the supported Stylelint major versions
    fixedCode: postcssResult.root.toString(postcssResult.opts.syntax),
  };
}

interface GetRuleOptions {
  plugins: Plugin[];
  ruleName: string;
}

/** The rule registered as `ruleName`. Throws without one. */
export function getRule({ plugins, ruleName }: GetRuleOptions): Rule {
  const registered = plugins
    .map(toRegisteredRule)
    .find((candidate) => candidate.ruleName === ruleName);

  if (!registered) {
    throw new Error(`${ruleName} is not registered`);
  }

  return registered.rule;
}
