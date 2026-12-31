import type { Plugin } from 'stylelint';

import { noAccidentalHoverPlugin } from './rules/no-accidental-hover';
import { noConcatenatedUnitPlugin } from './rules/no-concatenated-unit';
import { noCyclicCustomPropertyPlugin } from './rules/no-cyclic-custom-property';
import { noFixedRootFontSizePlugin } from './rules/no-fixed-root-font-size';
import { noFixedSizesPlugin } from './rules/no-fixed-sizes';
import { noHiddenCaretPlugin } from './rules/no-hidden-caret';
import { noListStyleNonePlugin } from './rules/no-list-style-none';
import { noMixedVendorPrefixesPlugin } from './rules/no-mixed-vendor-prefixes';
import { noUnsafeFluidFontSizePlugin } from './rules/no-unsafe-fluid-font-size';
import { noUnsafeWillChangePlugin } from './rules/no-unsafe-will-change';
import { noUserSelectNonePlugin } from './rules/no-user-select-none';
import { requireAtLayerPlugin } from './rules/require-at-layer';
import { requireBackgroundRepeatPlugin } from './rules/require-background-repeat';
import { requireContainIntrinsicSizePlugin } from './rules/require-contain-intrinsic-size';
import { requireContentAltPlugin } from './rules/require-content-alt';
import { requireCustomPropertyFallbackPlugin } from './rules/require-custom-property-fallback';
import { requireDynamicViewportHeightPlugin } from './rules/require-dynamic-viewport-height';
import { requireFieldSizingLimitsPlugin } from './rules/require-field-sizing-limits';
import { requireFlexWrapPlugin } from './rules/require-flex-wrap';
import { requireFocusVisiblePlugin } from './rules/require-focus-visible';
import { requireForcedColorsFocusPlugin } from './rules/require-forced-colors-focus';
import { requireForcedColorsMaskPlugin } from './rules/require-forced-colors-mask';
import { requireGridMinmaxPlugin } from './rules/require-grid-minmax';
import { requireIfElsePlugin } from './rules/require-if-else';
import { requireNamedGridLinesPlugin } from './rules/require-named-grid-lines';
import { requireOverscrollBehaviorPlugin } from './rules/require-overscroll-behavior';
import { requirePositionTryPlugin } from './rules/require-position-try';
import { requirePrefersReducedMotionPlugin } from './rules/require-prefers-reduced-motion';
import { requirePureSelectorsPlugin } from './rules/require-pure-selectors';
import { requireScrollbarGutterPlugin } from './rules/require-scrollbar-gutter';
import { requireSystemFontFallbackPlugin } from './rules/require-system-font-fallback';
import { assertNodeVersion } from './utils/node-version';

assertNodeVersion(process.versions.node);

const plugins: Plugin[] = [
  noAccidentalHoverPlugin,
  noConcatenatedUnitPlugin,
  noCyclicCustomPropertyPlugin,
  noFixedRootFontSizePlugin,
  noFixedSizesPlugin,
  noHiddenCaretPlugin,
  noListStyleNonePlugin,
  noMixedVendorPrefixesPlugin,
  noUnsafeFluidFontSizePlugin,
  noUnsafeWillChangePlugin,
  noUserSelectNonePlugin,
  requireAtLayerPlugin,
  requireBackgroundRepeatPlugin,
  requireContainIntrinsicSizePlugin,
  requireContentAltPlugin,
  requireCustomPropertyFallbackPlugin,
  requireDynamicViewportHeightPlugin,
  requireFieldSizingLimitsPlugin,
  requireFlexWrapPlugin,
  requireFocusVisiblePlugin,
  requireForcedColorsFocusPlugin,
  requireForcedColorsMaskPlugin,
  requireGridMinmaxPlugin,
  requireIfElsePlugin,
  requireNamedGridLinesPlugin,
  requireOverscrollBehaviorPlugin,
  requirePositionTryPlugin,
  requirePrefersReducedMotionPlugin,
  requirePureSelectorsPlugin,
  requireScrollbarGutterPlugin,
  requireSystemFontFallbackPlugin,
];

export default plugins;
