import type { AtRule, Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import {
  getAtRuleName,
  isStandardSyntaxDeclaration,
} from '@package-lib/css-context';
import { getFixedLengths, getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { isObject } from '@package-utils/is-object';
import { normalizeProperty } from '@package-utils/property';
import type { ToggleOption } from '@package-utils/toggle-option';
import { isToggleOption, toToggle } from '@package-utils/toggle-option';
import type { SeverityProps } from '@package-utils/types';

import { defaultAtRules, defaultProperties } from './categories';
import { messages, meta, name } from './meta';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  'at-rules'?: Targets;
  properties?: Targets;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  'at-rules': isTargetsOption(defaultAtRules),
  properties: isTargetsOption(defaultProperties),
};

type Targets = Record<string, ToggleOption>;

/**
 * Disallows sizes in `px`, which stay the same whatever the size of the screen
 * or the reader's font.
 *
 * Reports:
 * - each length in `px` in a property that sizes or spaces a box or its text,
 *   and in the others that `properties` turns on, such as `border-width`
 * - each length in `px` in `@media` and `@container`
 * - a function such as `calc()`, `clamp()` or `minmax()` as one length, when
 *   everything in it is fixed, such as `calc(10px + 5px)`
 *
 * Allows:
 * - a function with anything flexible in it, such as `clamp(200px, 50%, 800px)`
 *   or `minmax(200px, auto)`. A fixed length beside it is still reported, as in
 *   `10px calc(1rem + 1px)`.
 * - zero, such as `0px`
 * - `min-width`, `min-height` and their logical equivalents, which let content
 *   grow
 * - a function with something the plugin can't read, such as `var(--gap)` or
 *   SCSS `$gap`, which may be flexible, and any other function, such as SCSS
 *   `rem(16px)`
 * - a style query, such as `@container style(--gap: 10px)`, which compares a
 *   custom property instead of a size
 */
export const noFixedSizes: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const atRules: Targets = {
      ...defaultAtRules,
      ...secondaryOptions['at-rules'],
    };
    const properties: Targets = {
      ...defaultProperties,
      ...secondaryOptions.properties,
    };

    function reportFixedLengths({
      node,
      option,
      target,
    }: ReportFixedLengthsOptions): void {
      const { isEnabled, severity } = toToggle(option);

      if (!isEnabled) {
        return;
      }

      const valueOffset = getValueOffset(node);

      for (const { end, start } of getFixedLengths(node)) {
        report({
          endIndex: valueOffset + end,
          index: valueOffset + start,
          message: messages.rejected,
          messageArgs: [target],
          node,
          result,
          ruleName: name,
          severity,
        });
      }
    }

    root.walkAtRules(/^(?:container|media)$/i, (atRule) => {
      // Most conditions have no `px`, so skip them before parsing
      if (!/px/i.test(atRule.params)) {
        return;
      }

      reportFixedLengths({
        node: atRule,
        option: atRules[`@${getAtRuleName(atRule)}`],
        target: `@${atRule.name}`,
      });
    });

    root.walkDecls((decl) => {
      const prop = normalizeProperty(decl.prop);

      if (
        !/px/i.test(decl.value) ||
        !Object.hasOwn(properties, prop) ||
        !isStandardSyntaxDeclaration(decl)
      ) {
        return;
      }

      reportFixedLengths({
        node: decl,
        option: properties[prop],
        target: decl.prop,
      });
    });
  },
  messages,
  meta,
  name,
  possibleOptions,
});

interface ReportFixedLengthsOptions {
  node: AtRule | Declaration;
  option?: Targets[string];
  /** The property or at-rule as written, for the message */
  target: string;
}

// Whether an option only turns on or off what the rule can check
function isTargetsOption(
  defaults: Readonly<Record<string, boolean>>,
): (value: unknown) => boolean {
  return (value) =>
    isObject(value) &&
    Object.entries(value).every(
      ([target, option]) =>
        Object.hasOwn(defaults, target) && isToggleOption(option),
    );
}
