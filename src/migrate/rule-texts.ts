interface GetRuleTextsOptions {
  /** With its namespace, such as `defensive-css/require-flex-wrap` */
  ruleName: string;
  text: string;
}

/**
 * What follows each mention of a rule in a config that isn't JSON, up to the
 * next of the plugin's rules. It may run past the rule's own options, so a
 * match in it is only a hint.
 */
export function getRuleTexts({
  ruleName,
  text,
}: GetRuleTextsOptions): string[] {
  const namespace = 'defensive-css/';
  const shortName = ruleName.slice(namespace.length);

  return text
    .split(namespace)
    .slice(1)
    .filter(
      (ruleText) =>
        ruleText.startsWith(shortName) &&
        !/^[\w-]/.test(ruleText.slice(shortName.length)),
    )
    .map((ruleText) => ruleText.slice(shortName.length));
}
