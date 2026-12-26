import type { Severity } from 'stylelint';

type FixedSizeOption = boolean | [boolean, { severity?: Severity }];

/** Sizes that decide whether a layout fits its screen */
const sizeProperties = [
  'block-size',
  'font-size',
  'height',
  'inline-size',
  'grid',
  'grid-template-columns',
  'grid-template-rows',
  'max-block-size',
  'max-height',
  'max-inline-size',
  'max-width',
  'width',
];

/** Space inside and between boxes */
const spacingProperties = [
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'padding-inline',
  'padding-block',
  'padding-inline-start',
  'padding-inline-end',
  'padding-block-start',
  'padding-block-end',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'margin-inline',
  'margin-block',
  'margin-inline-start',
  'margin-inline-end',
  'margin-block-start',
  'margin-block-end',
  'gap',
  'row-gap',
  'column-gap',
  'scroll-margin',
  'scroll-margin-top',
  'scroll-margin-right',
  'scroll-margin-bottom',
  'scroll-margin-left',
  'scroll-padding',
  'scroll-padding-top',
  'scroll-padding-right',
  'scroll-padding-bottom',
  'scroll-padding-left',
  'scroll-margin-block',
  'scroll-margin-block-start',
  'scroll-margin-block-end',
  'scroll-margin-inline',
  'scroll-margin-inline-start',
  'scroll-margin-inline-end',
  'scroll-padding-block',
  'scroll-padding-block-start',
  'scroll-padding-block-end',
  'scroll-padding-inline',
  'scroll-padding-inline-start',
  'scroll-padding-inline-end',
];

/** Space between lines, letters and words */
const typographyProperties = ['line-height', 'letter-spacing', 'word-spacing'];

/** Details where a fixed size is often deliberate */
const decorativeProperties = [
  'border',
  'border-width',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-inline-width',
  'border-block-width',
  'border-inline-start-width',
  'border-inline-end-width',
  'border-block-start-width',
  'border-block-end-width',
  'border-radius',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
  'border-start-start-radius',
  'border-start-end-radius',
  'border-end-start-radius',
  'border-end-end-radius',
  'box-shadow',
  'column-rule-width',
  'outline',
  'outline-width',
  'outline-offset',
  'text-shadow',
  'text-decoration-thickness',
  'text-underline-offset',
];

/** Offsets, which are often small and deliberate */
const positioningProperties = [
  'top',
  'right',
  'bottom',
  'left',
  'inset',
  'inset-inline',
  'inset-block',
  'inset-inline-start',
  'inset-inline-end',
  'inset-block-start',
  'inset-block-end',
  'translate',
  'transform',
];

interface ToOptionsOptions<Option> {
  option: Option;
  properties: readonly string[];
}

function toOptions<Option extends FixedSizeOption>({
  option,
  properties,
}: ToOptionsOptions<Option>): Record<string, Option> {
  return Object.fromEntries(properties.map((prop) => [prop, option]));
}

/** Every property the rule can check, and whether it does by default */
export const defaultProperties: Readonly<Record<string, boolean>> = {
  ...toOptions({
    option: true,
    properties: [
      ...sizeProperties,
      ...spacingProperties,
      ...typographyProperties,
    ],
  }),
  ...toOptions({
    option: false,
    properties: [...decorativeProperties, ...positioningProperties],
  }),
};

/** Every at-rule the rule can check, and whether it does by default */
export const defaultAtRules: Readonly<Record<string, boolean>> = {
  '@container': true,
  '@media': true,
};

/**
 * The `strict` preset's `properties`: every one of them, as a warning unless a
 * fixed size can break a layout
 */
export const strictProperties: Record<string, FixedSizeOption> = {
  ...toOptions<FixedSizeOption>({
    option: [true, { severity: 'warning' }],
    properties: Object.keys(defaultProperties),
  }),
  ...toOptions({ option: true, properties: sizeProperties }),
};
