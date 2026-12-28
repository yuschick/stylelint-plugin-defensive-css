import type { Attribute, Selector } from 'postcss-selector-parser';

import { isUsed } from './pseudo-classes';

interface GetUsedAttributesOptions {
  /** The attribute to look for, in lowercase */
  name: string;
  selector: Selector;
}

/**
 * The places where `selector` requires the attribute `name`, in any letter
 * case and with any value, such as `[readonly]` or `[aria-disabled="true"]`.
 *
 * Functions such as `:not()` and `:is()` are read as in
 * `getUsedPseudoClasses()`, so `:not([readonly])` doesn't use `readonly`.
 *
 * @example
 * getUsedAttributes({ name: 'readonly', selector }).length > 0;
 */
export function getUsedAttributes({
  name,
  selector,
}: GetUsedAttributesOptions): Attribute[] {
  const attributes: Attribute[] = [];

  selector.walkAttributes((attribute) => {
    if (attribute.attribute.toLowerCase() === name && isUsed(attribute)) {
      attributes.push(attribute);
    }
  });

  return attributes;
}
