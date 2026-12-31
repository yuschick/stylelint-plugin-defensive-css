import type { Declaration } from 'postcss';

import type { Condition, Guard } from '@package-lib/css-context';
import {
  getCondition,
  getCoverage,
  getElementKeys,
} from '@package-lib/css-context';
import { normalizeProperty } from '@package-utils/property';

import { hasDynamicViewportHeight } from './utils';

interface IsStaticViewportFallbackOptions {
  decl: Declaration;
  /** The declarations after `decl` in the file that may override it */
  laterDecls: readonly Declaration[];
}

const supported: Guard = {
  capability: 'dynamic-viewport-units',
  isSupported: true,
};
const unsupported: Guard = { ...supported, isSupported: false };

/**
 * Whether a static viewport height is only a fallback, so it never applies
 * where the browser supports dynamic viewport units: its own condition rules
 * them out, such as `@supports not (height: 100dvh)`, or a later dynamic
 * value for the same property and element overrides it.
 *
 * An override in an `@supports` that requires the unit always counts, even
 * when it tests something else too, because it shows the pair is deliberate.
 *
 * It's also true when the plugin can't tell, such as inside an `@include`
 * (`RULE-04`).
 */
export function isStaticViewportFallback({
  decl,
  laterDecls,
}: IsStaticViewportFallbackOptions): boolean {
  const prop = normalizeProperty(decl.prop);
  const overrides = laterDecls
    .filter(
      (laterDecl) =>
        normalizeProperty(laterDecl.prop) === prop &&
        (laterDecl.important || !decl.important) &&
        hasDynamicViewportHeight(laterDecl),
    )
    .map((laterDecl) => ({
      condition: getCondition(laterDecl),
      elementKeys: getElementKeys(laterDecl),
    }));
  const condition = getCondition(decl);

  // Each selector of a list needs an override of its own
  return getElementKeys(decl).every((elementKey) => {
    const overrideConditions = overrides
      .filter(({ elementKeys }) => elementKeys.includes(elementKey))
      .map((override) => override.condition);

    return (
      overrideConditions.some(isSupportRequired) ||
      getCoverage({
        condition,
        within: [unsupported, ...overrideConditions],
      }) !== 'not-covered'
    );
  });
}

function isSupportRequired(condition: Condition): boolean {
  return getCoverage({ condition, within: [supported] }) === 'covered';
}
