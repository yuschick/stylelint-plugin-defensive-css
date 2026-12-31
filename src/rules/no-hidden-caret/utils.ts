import type { Selector } from 'postcss-selector-parser';

import {
  getUsedAttributes,
  getUsedPseudoClasses,
  toSelectorText,
} from '@package-lib/css-selectors';

/** States that stop typing, or tell assistive technology that it's stopped */
const pseudoClasses = [':disabled', ':read-only'] as const;
/** The opposite states, which `:not()` turns into the ones above */
const editableStates = new Set([':enabled', ':read-write']);
const booleanAttributes = ['disabled', 'readonly'];
const ariaAttributes = ['aria-disabled', 'aria-readonly'];

/**
 * Whether `selector` names a field nobody types in, or something inside a
 * disabled one, such as `input:disabled`, `input:not(:enabled)`, `[readonly]`
 * or `fieldset:disabled input`. `:not(:disabled)` and `[aria-disabled="false"]`
 * don't, and nor does a class such as `.is-disabled`.
 */
export function isUneditable(selector: Selector): boolean {
  return (
    pseudoClasses.some(
      (name) => getUsedPseudoClasses({ name, selector }).length > 0,
    ) ||
    // `:not(.a:enabled)` still matches an enabled field without the class
    getUsedPseudoClasses({ name: ':not', selector }).some(({ nodes }) =>
      nodes.some((excluded) =>
        editableStates.has(toSelectorText(excluded).toLowerCase()),
      ),
    ) ||
    // Any value turns these on, even `disabled="false"`
    booleanAttributes.some(
      (name) => getUsedAttributes({ name, selector }).length > 0,
    ) ||
    ariaAttributes.some((name) =>
      getUsedAttributes({ name, selector }).some(
        ({ value }) => value?.toLowerCase() !== 'false',
      ),
    )
  );
}
