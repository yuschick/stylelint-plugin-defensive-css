import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';

import { noFixedSizesPlugin } from '.';
import { messages, name } from './meta';

/* Test recommended at-rules behavior (default) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '@media (min-width: 125rem) { .class { width: 10rem; } }',
      description: 'media query with width rem value',
    },
    {
      code: '@container (min-width: 125rem) { .class { width: 10rem; } }',
      description: 'container query with width rem value',
    },
    {
      code: '@media (prefers-reduced-motion: reduce) { .class { width: 10rem; } }',
      description: 'media query with prefers-reduced-motion',
    },
    {
      code: '@media (width >= 48rem) { .class { width: 10rem; } }',
      description: 'range syntax with rem (>=)',
    },
    {
      code: '@media (width < 64rem) { .class { width: 10rem; } }',
      description: 'range syntax with rem (<)',
    },
    {
      code: '@media (48rem <= width <= 64rem) { .class { width: 10rem; } }',
      description: 'range syntax with rem (between)',
    },
    {
      code: '@media (min-resolution: 192dpi) { .class { width: 10rem; } }',
      description: 'resolution with dpi (not dimensional, allowed)',
    },
    {
      code: '@media (min-resolution: 2dppx) { .class { width: 10rem; } }',
      description: 'resolution with dppx (not dimensional, allowed)',
    },
  ],

  reject: [
    {
      code: '@media (min-width: «125px») and (max-width: «500px») { .class { width: «10px»; } }',
      description: 'media query with width px value',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('@media') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@media (min-width: «125px») and (max-width: 120rem) { .class { width: «10px»; } }',
      description: 'media query with mixed width values',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@media (min-width: 125rem) and (max-width: «120px») { .class { width: «10px»; } }',
      description: 'media query with mixed width values',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@container (min-width: «125px») { .class { width: «10px»; } }',
      description: 'container query with mixed width values',
      warnings: [
        { message: messages.rejected('@container') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@container (min-width: 125rem) and (max-width: «120px») { .class { width: «10px»; } }',
      description: 'container query with mixed width values',
      warnings: [
        { message: messages.rejected('@container') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@media (width >= «768px») { .class { width: «10px»; } }',
      description: 'range syntax with px (>=)',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@media (width < «1024px») { .class { width: «10px»; } }',
      description: 'range syntax with px (<)',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@media («768px» <= width <= «1024px») { .class { width: «10px»; } }',
      description: 'range syntax with px (between)',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('@media') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@media («768px» <= width) { .class { width: «10px»; } }',
      description: 'range syntax with px on left side',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('width') },
      ],
    },
    {
      code: '@media (width >= 48rem) and (height >= «600px») { .class { width: «10px»; } }',
      description: 'mixed range syntax with one px value',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('width') },
      ],
    },
  ],
});

/* Test recommended property values behavior (default) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { width: 10rem; }',
      description: 'width rem value',
    },
    {
      code: '.class { min-width: 100px; }',
      description: 'min-width px value',
    },
    {
      code: '.class { margin: 1rem 1.5em; }',
      description: 'margin with non-px values',
    },
    {
      code: '.box { width: 50%; }',
      description: 'width with percentage',
    },
    {
      code: '.box { height: 100vh; }',
      description: 'height with viewport unit',
    },
    {
      code: '.box { margin: 1rem 2rem; }',
      description: 'margin with all rem values',
    },
    {
      code: '.box { padding: 0; }',
      description: 'padding with 0',
    },
    {
      code: '.box { padding: 0px; }',
      description: 'padding with 0px',
    },
    {
      code: '.box { width: var(--width); }',
      description: 'width with custom property',
    },
    {
      code: '.box { min-width: 100px; }',
      description: 'min-width with px (not in config, allowed)',
    },
    {
      code: '.box { min-height: 200px; }',
      description: 'min-height with px (not in config, allowed)',
    },
    {
      code: '.box { gap: 0; }',
      description: 'gap with 0',
    },
    {
      code: '.box { padding: 1rem 2rem 3rem 4rem; }',
      description: 'padding with all rem values (4 values)',
    },
    {
      code: '.box { display: grid; grid-template-columns: 1fr 2fr; }',
      description: 'grid display with fractional units',
    },
    {
      code: '.box { display: grid; grid: 1fr 2fr / 2fr 1fr; }',
      description: 'grid shorthand with fractional units',
    },
  ],

  reject: [
    {
      code: '.class { width: «10px»; }',
      description: 'width px value',
      message: messages.rejected('width'),
    },
    {
      code: '.class { margin: «10px» 1rem «15px» 1rem; }',
      description: 'margin px value',
      warnings: [
        { message: messages.rejected('margin') },
        { message: messages.rejected('margin') },
      ],
    },
    {
      code: '.box { margin: «10px» «20px»; }',
      description: 'margin with all px values',
      warnings: [
        { message: messages.rejected('margin') },
        { message: messages.rejected('margin') },
      ],
    },
    {
      code: '.box { padding: «10px» «20px» «30px» «40px»; }',
      description: 'padding with all px values (4 values)',
      warnings: [
        { message: messages.rejected('padding') },
        { message: messages.rejected('padding') },
        { message: messages.rejected('padding') },
        { message: messages.rejected('padding') },
      ],
    },
    {
      code: '.box { padding: 1rem 2rem «10px» 1rem; }',
      description: 'padding with mixed units including px',
      message: messages.rejected('padding'),
    },
    {
      code: '.box { margin: 0 «20px»; }',
      description: 'margin with 0 and px',
      message: messages.rejected('margin'),
    },
    {
      code: '.box { gap: «16px»; }',
      description: 'gap with px',
      message: messages.rejected('gap'),
    },
    {
      code: '.box { line-height: «24px»; }',
      description: 'line-height with px',
      message: messages.rejected('line-height'),
    },
    {
      code: '.box { grid-template-columns: «24px» 1fr; }',
      description: 'grid-template-columns with px',
      message: messages.rejected('grid-template-columns'),
    },
    {
      code: '.box { grid: «24px» 1fr / 1fr 2fr; }',
      description: 'grid shorthand with px',
      message: messages.rejected('grid'),
    },
  ],
});

/* Test recommended property function values behavior (default) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { width: clamp(100px, 50vi, 500px); }',
      description: 'clamp with px, vi, px values',
    },
    {
      code: '.class { width: calc(100% - calc(25px * 2)); }',
      description: 'calc with percentage and px values',
    },
    {
      code: '.class { width: calc(100% - 25px); }',
      description: 'calc with percentage and px',
    },
    {
      code: '.class { width: min(500px, 100%); }',
      description: 'min with px and percentage',
    },
    {
      code: '.class { width: min(500px, 50vw); }',
      description: 'min with px and vw',
    },
    {
      code: '.class { width: max(300px, 50%); }',
      description: 'max with px and percentage',
    },
    {
      code: '.class { width: max(300px, 20rem); }',
      description: 'max with px and rem',
    },
    {
      code: '.class { width: clamp(200px, 50%, 800px); }',
      description: 'clamp with px, percentage, px',
    },
    {
      code: '.grid { grid-template-columns: repeat(3, 1fr); }',
      description: 'repeat with fr',
    },
    {
      code: '.grid { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }',
      description: 'repeat with minmax containing fr',
    },
    {
      code: '.grid { grid-template-columns: minmax(100px, 1fr); }',
      description: 'minmax with px and fr',
    },
    {
      code: '.grid { grid-template-columns: minmax(10%, 500px); }',
      description: 'minmax with percentage and px',
    },
    {
      code: '.box { transform: translate(10px, 2rem); }',
      description: 'translate with px and rem',
    },
    {
      code: '.box { transform: translateX(50%); }',
      description: 'translateX with percentage',
    },
    {
      code: '.box { transform: translateY(2rem); }',
      description: 'translateY with rem',
    },
    {
      code: '.box { padding: calc(1rem + 10px); }',
      description: 'calc with rem and px',
    },
    {
      code: '.box { width: calc(100vw - 20px); }',
      description: 'calc with vw and px',
    },
  ],

  reject: [
    {
      code: '.class { width: «calc(25px - calc(10px * 2))»; }',
      description: 'width with calc px values',
      message: messages.rejected('width'),
    },
    {
      code: '.class { width: «calc(25px * 2)»; }',
      description: 'calc with only px',
      message: messages.rejected('width'),
    },
    {
      code: '.class { width: «min(500px, 800px)»; }',
      description: 'min with only px values',
      message: messages.rejected('width'),
    },
    {
      code: '.class { width: «max(300px, 600px)»; }',
      description: 'max with only px values',
      message: messages.rejected('width'),
    },
    {
      code: '.class { width: «clamp(200px, 400px, 800px)»; }',
      description: 'clamp with only px values',
      message: messages.rejected('width'),
    },
    {
      code: '.grid { grid-template-columns: repeat(3, «100px»); }',
      description: 'repeat with only px',
      message: messages.rejected('grid-template-columns'),
    },
    {
      code: '.grid { grid-template-columns: «minmax(100px, 500px)»; }',
      description: 'minmax with only px values',
      message: messages.rejected('grid-template-columns'),
    },
    {
      code: '.box { padding: «calc(10px + 5px)»; }',
      description: 'calc with only px in padding',
      message: messages.rejected('padding'),
    },
  ],
});

/* Test custom property function values behavior */
testRule({
  caseVariants: true,
  config: [
    true,
    { properties: { transform: true, translate: true }, severity: 'error' },
  ],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { translate: 1rem -1rem; }',
      description: 'translate with rem values',
    },
    {
      code: '.class { transform: translate(100%, -25%); }',
      description: 'translate with percentage values',
    },
  ],

  reject: [
    {
      code: '.class { translate: «10px» «20px»; }',
      description: 'translate with px values',
      warnings: [
        { message: messages.rejected('translate') },
        { message: messages.rejected('translate') },
      ],
    },
    {
      code: '.class { transform: «translate(10px, 20px)»; }',
      description: 'transform with px values',
      message: messages.rejected('transform'),
    },
  ],
});

/* Test additional critical properties */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { font-size: 1.5rem; }',
      description: 'font-size with rem',
    },
    {
      code: '.class { height: 50vh; }',
      description: 'height with vh',
    },
    {
      code: '.class { block-size: 100%; }',
      description: 'block-size with percentage',
    },
    {
      code: '.class { inline-size: 80vw; }',
      description: 'inline-size with vw',
    },
    {
      code: '.class { max-width: 100%; }',
      description: 'max-width with percentage',
    },
    {
      code: '.class { max-height: 90vh; }',
      description: 'max-height with vh',
    },
    {
      code: '.class { grid-template-rows: 1fr auto 2fr; }',
      description: 'grid-template-rows with fr and auto',
    },
  ],

  reject: [
    {
      code: '.class { font-size: «16px»; }',
      description: 'font-size with px',
      message: messages.rejected('font-size'),
    },
    {
      code: '.class { height: «200px»; }',
      description: 'height with px',
      message: messages.rejected('height'),
    },
    {
      code: '.class { block-size: «150px»; }',
      description: 'block-size with px',
      message: messages.rejected('block-size'),
    },
    {
      code: '.class { inline-size: «300px»; }',
      description: 'inline-size with px',
      message: messages.rejected('inline-size'),
    },
    {
      code: '.class { max-width: «1200px»; }',
      description: 'max-width with px',
      message: messages.rejected('max-width'),
    },
    {
      code: '.class { max-height: «600px»; }',
      description: 'max-height with px',
      message: messages.rejected('max-height'),
    },
    {
      code: '.class { grid-template-rows: «100px» auto «200px»; }',
      description: 'grid-template-rows with px',
      warnings: [
        { message: messages.rejected('grid-template-rows') },
        { message: messages.rejected('grid-template-rows') },
      ],
    },
  ],
});

/* Test spacing properties (individual sides) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { padding-top: 1rem; }',
      description: 'padding-top with rem',
    },
    {
      code: '.class { margin-bottom: 2em; }',
      description: 'margin-bottom with em',
    },
    {
      code: '.class { padding-inline-start: 1.5rem; }',
      description: 'padding-inline-start with rem',
    },
    {
      code: '.class { margin-block-end: 2rem; }',
      description: 'margin-block-end with rem',
    },
    {
      code: '.class { row-gap: 1rem; }',
      description: 'row-gap with rem',
    },
    {
      code: '.class { column-gap: 2em; }',
      description: 'column-gap with em',
    },
  ],

  reject: [
    {
      code: '.class { padding-left: «20px»; }',
      description: 'padding-left with px',
      message: messages.rejected('padding-left'),
    },
    {
      code: '.class { margin-top: «15px»; }',
      description: 'margin-top with px',
      message: messages.rejected('margin-top'),
    },
    {
      code: '.class { padding-block-start: «10px»; }',
      description: 'padding-block-start with px',
      message: messages.rejected('padding-block-start'),
    },
    {
      code: '.class { margin-inline-end: «25px»; }',
      description: 'margin-inline-end with px',
      message: messages.rejected('margin-inline-end'),
    },
    {
      code: '.class { row-gap: «12px»; }',
      description: 'row-gap with px',
      message: messages.rejected('row-gap'),
    },
    {
      code: '.class { column-gap: «16px»; }',
      description: 'column-gap with px',
      message: messages.rejected('column-gap'),
    },
  ],
});

/* Test typography properties */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { line-height: 1.5; }',
      description: 'line-height with unitless value',
    },
    {
      code: '.class { line-height: 1.5em; }',
      description: 'line-height with em',
    },
    {
      code: '.class { letter-spacing: 0.05em; }',
      description: 'letter-spacing with em',
    },
    {
      code: '.class { word-spacing: 0.25rem; }',
      description: 'word-spacing with rem',
    },
  ],

  reject: [
    {
      code: '.class { line-height: «24px»; }',
      description: 'line-height with px',
      message: messages.rejected('line-height'),
    },
    {
      code: '.class { letter-spacing: «2px»; }',
      description: 'letter-spacing with px',
      message: messages.rejected('letter-spacing'),
    },
    {
      code: '.class { word-spacing: «4px»; }',
      description: 'word-spacing with px',
      message: messages.rejected('word-spacing'),
    },
  ],
});

/* Test edge cases and special values */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { width: auto; }',
      description: 'width with auto keyword',
    },
    {
      code: '.class { height: fit-content; }',
      description: 'height with fit-content keyword',
    },
    {
      code: '.class { width: max-content; }',
      description: 'width with max-content keyword',
    },
    {
      code: '.class { width: min-content; }',
      description: 'width with min-content keyword',
    },
    {
      code: '.class { width: var(--custom-width); }',
      description: 'width with CSS custom property',
    },
    {
      code: '.class { padding: var(--spacing-md); }',
      description: 'padding with CSS custom property',
    },
    {
      code: '.class { margin: 0; }',
      description: 'margin with zero (no unit)',
    },
    {
      code: '.class { padding: 0px; }',
      description: 'padding with 0px',
    },
    {
      code: '.class { width: calc(var(--width) - 20px); }',
      description: 'calc with custom property and px',
    },
  ],

  reject: [
    {
      code: '.class { width: «fit-content(200px)»; }',
      description: 'fit-content function with px argument',
      message: messages.rejected('width'),
    },
  ],
});

/* Test disabling properties via config */
testRule({
  caseVariants: true,
  config: [true, { properties: { margin: false, width: false } }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { width: 100px; }',
      description: 'width with px when disabled',
    },
    {
      code: '.class { margin: 20px 30px; }',
      description: 'margin with px when disabled',
    },
  ],

  reject: [
    {
      code: '.class { height: «100px»; }',
      description: 'height still validated when width is disabled',
      message: messages.rejected('height'),
    },
    {
      code: '.class { padding: «20px»; }',
      description: 'padding still validated when margin is disabled',
      message: messages.rejected('padding'),
    },
  ],
});

/* Test per-property severity levels */
testRule({
  caseVariants: true,
  config: [
    true,
    {
      properties: {
        padding: [true, { severity: 'error' }],
        width: [true, { severity: 'warning' }],
      },
    },
  ],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { width: 50%; }',
      description: 'width with percentage',
    },
    {
      code: '.class { padding: 1rem; }',
      description: 'padding with rem',
    },
  ],

  reject: [
    {
      code: '.class { width: «100px»; }',
      description: 'width with px as a warning',
      message: messages.rejected('width'),
    },
    {
      code: '.class { padding: «20px»; }',
      description: 'padding with px as an error',
      message: messages.rejected('padding'),
    },
  ],
});

/* Test at-rule configuration */
testRule({
  caseVariants: true,
  config: [true, { 'at-rules': { '@media': false } }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '@media (min-width: 768px) { .class { width: 10rem; } }',
      description: 'media query with px when disabled',
    },
  ],

  reject: [
    {
      code: '@container (min-width: «768px») { .class { width: 10rem; } }',
      description: 'container query still validated when media is disabled',
      message: messages.rejected('@container'),
    },
  ],
});

/* Values are read as CSS reads them */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { grid-template-columns: repeat(2, auto); }',
      description: 'a function without any length',
    },
    {
      code: '.a { width: calc(1 * 2); }',
      description: 'a calculation without a unit',
    },
    {
      code: '.a { grid-template-columns: minmax(100px, auto); }',
      description: 'a minimum that can grow',
    },
    {
      code: '.a { grid-template-columns: minmax(100px, max-content); }',
      description: 'a minimum that grows with its content',
    },
    {
      code: '.a { width: max(10px, env(safe-area-inset-left)); }',
      description: 'a minimum beside an unknown value',
    },
    {
      code: '.a { width: calc(100px - var(--gap)); }',
      description: 'a calculation with an unknown value',
    },
    {
      code: '.a { width: calc-size(auto, size + 10px); }',
      description: 'a size that starts from the content',
    },
    {
      code: '.a { width: calc(100% - (2 * 10px)); }',
      description: 'parentheses in a flexible calculation',
    },
    {
      code: '.a { width: var(--width, 10px); }',
      description: 'a fallback',
    },
    {
      code: '.a { width: var(--width-10px); }',
      description: 'a custom property name that ends in px',
    },
    {
      code: '.a { --width: 10px; }',
      description: 'a custom property',
    },
    {
      code: '.a { grid-template-columns: [start-10px] 1fr; }',
      description: 'a line name',
    },
    {
      code: '.a { width: 1rem /* 16px */; }',
      description: 'a comment',
    },
    {
      code: '.a { margin: 0.0px -0px; }',
      description: 'zero in other forms',
    },
    {
      code: '.a { max-width: 10rem; min-width: 10px; }',
      description: 'a property the rule leaves out',
    },
    {
      code: '@media (min-width: 0px) { .a { color: red; } }',
      description: 'a zero breakpoint',
    },
    {
      code: '@media (width < calc(10rem + 100px)) { .a { color: red; } }',
      description: 'a flexible calculation in a condition',
    },
    {
      code: '@container style(--width: 10px) { .a { color: red; } }',
      description: 'a style query, which compares a custom property',
    },
    {
      code: '@container card-10px (width > 10rem) { .a { color: red; } }',
      description: 'a container name that ends in px',
    },
    {
      code: '@supports (width: 10px) { .a { color: red; } }',
      description: 'an at-rule that sizes nothing',
    },
  ],

  reject: [
    {
      code: '.a { margin: «10px» calc(1rem + 1px); }',
      description: 'a fixed length beside a flexible function',
      message: messages.rejected('margin'),
    },
    {
      code: '.a { grid-template-columns: «100px» repeat(2, 1fr); }',
      description: 'a fixed track beside a flexible one',
      message: messages.rejected('grid-template-columns'),
    },
    {
      code: '.a { grid-template-columns: repeat(2, «100px» 1fr); }',
      description: 'a fixed track that repeats',
      message: messages.rejected('grid-template-columns'),
    },
    {
      code: '.a { grid-template-columns: repeat(auto-fit, «minmax(100px, 200px)»); }',
      description: 'a fixed range that repeats',
      message: messages.rejected('grid-template-columns'),
    },
    {
      code: '.a { margin: var(--margin) «10px»; }',
      description: 'a fixed length beside an unknown value',
      message: messages.rejected('margin'),
    },
    {
      code: '.a { margin: «-10px» «.5px» «1e1px»; }',
      description: 'numbers in other forms',
      warnings: [
        { message: messages.rejected('margin') },
        { message: messages.rejected('margin') },
        { message: messages.rejected('margin') },
      ],
    },
    {
      code: '.a { width: «10px» /* 1rem calc() */; }',
      description: 'flexible units in a comment',
      message: messages.rejected('width'),
    },
    {
      code: '.a { width: «calc((10px + 5px) * 2)»; }',
      description: 'parentheses in a fixed calculation',
      message: messages.rejected('width'),
    },
    {
      code: '.a { width: «10px» !important; }',
      description: 'an `!important` value',
      message: messages.rejected('width'),
    },
    {
      code: '.a { scroll-margin-inline: «10px»; }',
      description: 'a logical property',
      message: messages.rejected('scroll-margin-inline'),
    },
    {
      code: '.a { scroll-padding-block-start: «10px»; }',
      description: 'one side of a logical property',
      message: messages.rejected('scroll-padding-block-start'),
    },
    {
      code: '@media (width < «calc(100px + 20px)») { .a { color: red; } }',
      description: 'a fixed calculation in a condition',
      message: messages.rejected('@media'),
    },
    {
      code: '@media not all and (min-width: «100px»), print and (width < «50px») { .a { color: red; } }',
      description: 'every breakpoint of a query list',
      warnings: [
        { message: messages.rejected('@media') },
        { message: messages.rejected('@media') },
      ],
    },
    {
      code: '@container card (width > «100px») { .a { color: red; } }',
      description: 'a named container',
      message: messages.rejected('@container'),
    },
    {
      code: '.a { @media (min-width: «100px») { color: red; } }',
      description: 'a condition nested in a rule',
      message: messages.rejected('@media'),
    },
    {
      code: '.a { @media /* 1rem */ (min-width: «100px») { color: red; } }',
      description: 'a comment before the condition',
      message: messages.rejected('@media'),
    },
    {
      code: '@media(min-width: «100px») { .a { color: red; } }',
      description: 'a condition without a space before it',
      message: messages.rejected('@media'),
    },
  ],
});

/* Values only a preprocessor can read */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { width: calc(100px - $gap); }',
      description: 'an SCSS variable in a calculation',
    },
    {
      code: '.a { width: calc(100px - @gap); }',
      description: 'a Less variable in a calculation',
    },
    {
      code: '.a { width: rem-calc(10px); }',
      description: 'a function that ends in calc',
    },
    {
      code: '.a { width: rem(10px); }',
      description: 'a function that converts a length',
    },
    {
      code: '.a { $width: 10px; }',
      description: 'an SCSS variable',
    },
    {
      code: '.a { width: clamp(10px, fluid(20px), 30px); }',
      description: 'an unknown function inside a known one',
    },
  ],

  reject: [
    {
      code: '.a { margin: «10px» $gap; }',
      description: 'a fixed length beside an SCSS variable',
      message: messages.rejected('margin'),
    },
  ],
});

/* Properties and at-rules can be turned on without a severity */
testRule({
  caseVariants: true,
  config: [
    true,
    {
      'at-rules': { '@media': [true, {}] },
      properties: {
        'border-top-width': true,
        transform: [true, {}],
        width: true,
      },
    },
  ],
  parsers: ['scss', 'less'],
  ruleName: name,

  reject: [
    {
      code: '.a { border-top-width: «1px»; }',
      description: 'a property that is off by default',
      message: messages.rejected('border-top-width'),
    },
    {
      code: '.a { transform: «translate(10px, 0)» rotate(1deg); }',
      description: 'an array without a severity',
      message: messages.rejected('transform'),
    },
    {
      code: '.a { width: «10px»; }',
      description: 'a property that is already on',
      message: messages.rejected('width'),
    },
    {
      code: '@media (min-width: «100px») { .a { color: red; } }',
      description: 'an at-rule with an array without a severity',
      message: messages.rejected('@media'),
    },
  ],
});

describe('severity', () => {
  async function getSeverities(secondaryOptions: Record<string, unknown>) {
    const { results } = await stylelint.lint({
      code: '@media (min-width: 1px) { .a { width: 1px; margin: 1px; } }',
      config: {
        plugins: [noFixedSizesPlugin],
        rules: { [name]: [true, secondaryOptions] },
      },
    });

    return results[0]?.warnings.map(({ severity }) => severity);
  }

  it('is the same for every property and at-rule by default', async () => {
    expect(await getSeverities({})).toEqual(['error', 'error', 'error']);
  });

  it('comes from the rule unless a property or at-rule has its own', async () => {
    expect(
      await getSeverities({
        'at-rules': { '@media': [true, { severity: 'error' }] },
        properties: { margin: true, width: [true, { severity: 'error' }] },
        severity: 'warning',
      }),
    ).toEqual(['error', 'error', 'warning']);
  });
});

describe('options', () => {
  it.each([
    [{ properties: { constructor: true } }],
    [{ properties: { 'min-width': true } }],
    [{ properties: { width: 'error' } }],
    [{ 'at-rules': { '@page': true } }],
    [{ 'at-rules': null }],
  ])('rejects %j', async (secondaryOptions) => {
    const { results } = await stylelint.lint({
      code: '',
      config: {
        plugins: [noFixedSizesPlugin],
        rules: { [name]: [true, secondaryOptions] },
      },
    });

    expect(results[0]?.invalidOptionWarnings).toHaveLength(1);
  });
});

testStandardOptions({
  reject: {
    code: '.a { width: 10px; }',
    message: messages.rejected('width'),
  },
  ruleName: name,
  toggles: {
    'at-rules.@media': '@media (min-width: 100px) { .a { color: red; } }',
    'properties.border-width': '.a { border-width: 10px; }',
    'properties.width': '.a { width: 10px; }',
  },
});

testNesting({
  accept: {
    body: 'width: 10rem',
    selector: '.class',
    wrap: '@media (min-width: 125rem)',
  },
  reject: {
    body: 'width: 10px',
    selector: '.class',
    wrap: '@media (min-width: 125px) and (max-width: 500px)',
  },
  ruleName: name,
});
