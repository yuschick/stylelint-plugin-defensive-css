import type { Declaration } from 'postcss';
import type { Rule } from 'stylelint';
import stylelint from 'stylelint';

import { getValueOffset } from '@package-lib/css-values';
import { createRule } from '@package-utils/create-rule';
import type { PossibleOptions } from '@package-utils/create-rule';
import { normalizeProperty } from '@package-utils/property';
import type { SeverityProps } from '@package-utils/types';
import { validateBasicOption } from '@package-utils/validation';

import { isStaticViewportFallback } from './fallback';
import { messages, meta, name } from './meta';
import type { Properties } from './utils';
import {
  defaultProperties,
  getFixedValue,
  getStaticViewportHeights,
  isSizeProperty,
} from './utils';

const { report } = stylelint.utils;

interface SecondaryOptions extends SeverityProps {
  properties?: Properties;
}

const possibleOptions: PossibleOptions<SecondaryOptions> = {
  properties: [
    (value: unknown) =>
      typeof value === 'object' &&
      value !== null &&
      !Array.isArray(value) &&
      Object.entries(value).every(
        ([prop, option]) => isSizeProperty(prop) && validateBasicOption(option),
      ),
  ],
};

/**
 * Requires dynamic viewport units for full-height sizes, because `100vh` is
 * taller than the screen on a mobile browser while its address bar shows.
 *
 * Reports:
 * - each `100vh` or `100vb` in `height`, `max-height`, `block-size` and
 *   `max-block-size`, at any depth, such as in `calc()` or a `var()` fallback
 * - the same in `min-height` and `min-block-size`, when `properties` turns
 *   them on
 *
 * Allows:
 * - other viewport sizes, such as `50vh`
 * - a fallback that a later dynamic, small or large unit overrides, wherever
 *   it applies and the unit is supported: in the same rule, or in another for
 *   the same selector, with or without `@supports`
 * - a fallback whose override is in an `@supports` that requires the unit,
 *   even when it tests something else too
 * - a fallback where the unit isn't supported, such as in
 *   `@supports not (height: 100dvh)`
 * - a value in a condition the plugin can't read, such as SCSS `@include` or
 *   `@mixin`, which may be in that `@supports`
 *
 * A `100vh` beside something only a preprocessor can resolve, such as
 * `calc(100vh - $header)`, is reported, because the unit itself is known.
 */
export const requireDynamicViewportHeight: Rule = createRule<SecondaryOptions>({
  lint: ({ result, root, secondaryOptions }) => {
    const properties: Properties = {
      ...defaultProperties,
      ...secondaryOptions.properties,
    };
    const viewportDecls: Declaration[] = [];

    root.walkDecls(/^(?:(?:max|min)-)?(?:block-size|height)$/i, (decl) => {
      if (/v[bh]/i.test(decl.value)) {
        viewportDecls.push(decl);
      }
    });

    for (const [index, decl] of viewportDecls.entries()) {
      const prop = normalizeProperty(decl.prop);
      const option = isSizeProperty(prop) && properties[prop];
      // Without a severity of its own, a property takes the rule's
      const [isEnabled, { severity }] = Array.isArray(option)
        ? option
        : [option, {}];
      const staticHeights = isEnabled ? getStaticViewportHeights(decl) : [];

      if (
        staticHeights.length === 0 ||
        isStaticViewportFallback({
          decl,
          laterDecls: viewportDecls.slice(index + 1),
        })
      ) {
        continue;
      }

      const valueOffset = getValueOffset(decl);

      for (const { end, start } of staticHeights) {
        report({
          endIndex: valueOffset + end,
          // Each fix replaces every static unit, so the ones after the first
          // find nothing left to change
          fix: () => {
            decl.value = getFixedValue(decl);
          },
          index: valueOffset + start,
          message: messages.rejected,
          messageArgs: [decl.prop],
          node: decl,
          result,
          ruleName: name,
          severity,
        });
      }
    }
  },
  messages,
  meta,
  name,
  possibleOptions,
});
