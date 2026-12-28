import { messages, name } from './meta';

/* Placement with `position-area` */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.tip { position-area: top; position-try-fallbacks: flip-block; }',
      description: 'a fallback that flips to the other side',
    },
    {
      code: '.tip { position-area: top; position-try-fallbacks: --below, bottom; }',
      description: 'a list of fallbacks',
    },
    {
      code: '.tip { position-area: top; position-try: most-height flip-block; }',
      description: 'the shorthand',
    },
    {
      code: '.tip { position-try-fallbacks: flip-block; position-area: top; }',
      description: 'the fallback before the placement',
    },
    {
      code: '.tip { position-area: top; position-try-fallbacks: none; }',
      description: 'none, which is an explicit choice',
    },
    {
      code: '.tip { position-area: top; position-try: none; }',
      description: 'none in the shorthand',
    },
    {
      code: '.tip { position-area: top; position-try-fallbacks: var(--fallbacks); }',
      description: 'fallbacks from a custom property',
    },
    {
      code: '.overlay { position-area: center; }',
      description: 'an element on top of its anchor',
    },
    {
      code: '.overlay { position-area: center center; }',
      description: 'the center in both axes',
    },
    {
      code: '.overlay { position-area: span-top; }',
      description: 'an area that includes the anchor',
    },
    {
      code: '.overlay { position-area: span-all span-inline-end; }',
      description: 'an area that includes the anchor in both axes',
    },
    {
      code: '.tip { position-area: none; }',
      description: 'no area',
    },
    {
      code: '.tip { position-area: inherit; }',
      description: 'an area from the parent, which is unknown',
    },
    {
      code: '.tip { position-area: var(--area); }',
      description: 'an unknown area',
    },
    {
      code: '.tip { position-area: var(--area, top); }',
      description: 'an unknown area with a fallback value',
    },
    {
      code: '.tip { position-anchor: --button; }',
      description: 'an anchor without a placement',
    },
    {
      code: '.tip { width: anchor-size(width); }',
      description: 'only a size from the anchor',
    },
    {
      code: '.tip { justify-self: anchor-center; }',
      description: 'only an alignment with the anchor',
    },
    {
      code: '.tip { --position-area: top; }',
      description: 'a custom property with a similar name',
    },
    {
      code: '.tip { /* position-area: top; */ color: red; }',
      description: 'a comment',
    },
    {
      code: '@position-try --below { position-area: bottom; }',
      description: 'a fallback itself',
    },
    {
      code: '@keyframes move { to { position-area: top; } }',
      description: 'a keyframe, which is not an element',
    },
  ],

  reject: [
    {
      code: '.tip { «position-area: top»; }',
      description: 'one side',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: bottom span-right»; }',
      description: 'one side, aligned to an edge of the anchor',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: center right»; }',
      description: 'beside the anchor in the second value',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: block-start»; }',
      description: 'a logical side',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: end span-start»; }',
      description: 'a side without an axis',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: self-inline-end»; }',
      description: "a side in the element's own writing mode",
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: y-start»; }',
      description: 'a side by its coordinate',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: self-x-end»; }',
      description: "a coordinate in the element's own writing mode",
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: x-self-end»; }',
      description: 'the older spelling of a coordinate',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: /* above */ top» !important; }',
      description: 'a comment and an important value',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: top»; position-try-order: most-height; }',
      description: 'an order without fallbacks, which does nothing',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: top»; position-visibility: no-overflow; }',
      description: 'hiding the element instead of moving it',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip, .menu { «position-area: top»; }',
      description: 'a selector list, once',
      message: messages.rejected('.tip, .menu'),
    },
  ],
});

/* Placement with `anchor()` */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.menu { top: anchor(bottom); position-try-fallbacks: flip-block; }',
      description: 'a fallback',
    },
    {
      code: '.indicator { top: anchor(top); right: anchor(right); bottom: anchor(bottom); left: anchor(left); }',
      description: 'an indicator that covers its anchor',
    },
    {
      code: '.indicator { inset: anchor(inside); }',
      description: 'the shorthand of an indicator that covers its anchor',
    },
    {
      code: '.indicator { inset: anchor(top) anchor(right) anchor(bottom) anchor(left); }',
      description: 'each near side in the shorthand',
    },
    {
      code: '.indicator { inset-block: anchor(start) anchor(end); }',
      description: 'the near sides of an axis',
    },
    {
      code: '.indicator { inset-inline: anchor(self-start) anchor(self-end); }',
      description: "the near sides in the element's own writing mode",
    },
    {
      code: '.indicator { bottom: anchor(bottom); height: 2px; }',
      description: 'an underline inside its anchor',
    },
    {
      code: '.badge { left: anchor(center); }',
      description: 'the center of the anchor',
    },
    {
      code: '.badge { top: anchor(25%); }',
      description: 'a position along the anchor',
    },
    {
      code: '.indicator { top: anchor(0%); bottom: anchor(100%); }',
      description: 'the near sides as percentages',
    },
    {
      code: '.tip { top: anchor(calc(50% + 50%)); }',
      description: 'a calculated side, which is not read',
    },
    {
      code: '.tip { top: anchor(var(--side)); }',
      description: 'an unknown side',
    },
    {
      code: '.tip { top: var(--top, anchor(bottom)); }',
      description: 'an unknown inset with a fallback value',
    },
    {
      code: '.tip { inset: var(--top) anchor(left); }',
      description: 'an unknown part, which may be several values',
    },
    {
      code: '.indicator { top: anchor(--tab top, anchor(--list bottom)); }',
      description: 'a far side only when the first anchor is missing',
    },
    {
      code: '.tip { inset: auto auto auto auto anchor(right); }',
      description: 'too many values, which browsers discard',
    },
    {
      code: '.tip { margin-top: anchor(bottom); }',
      description: 'a property that does not accept anchor()',
    },
    {
      code: '.tip { top: 100%; }',
      description: 'an inset without an anchor',
    },
    {
      code: '.tip { background: url("anchor(bottom)"); }',
      description: 'a string',
    },
  ],

  reject: [
    {
      code: '.menu { «top: anchor(bottom)»; left: anchor(left); }',
      description: 'below the anchor',
      message: messages.rejected('.menu'),
    },
    {
      code: '.tip { «bottom: anchor(--button top)»; }',
      description: 'above a named anchor',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «bottom: anchor(top --button)»; }',
      description: 'the name after the side',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «bottom: anchor(var(--name) top)»; }',
      description: 'an unknown name, which does not change the side',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «left: anchor(right, 50%)»; }',
      description: 'a fallback value, which is only for a missing anchor',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «right: anchor(left)»; }',
      description: 'to the left of the anchor',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «top: anchor(outside)»; }',
      description: 'the far side, whichever it is',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «top: anchor(100%)»; }',
      description: 'the far side as a percentage',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «bottom: anchor(0%)»; }',
      description: 'the far side of the end edge as a percentage',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «bottom: calc(anchor(top) + 8px)»; }',
      description: 'a gap',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «bottom: calc((anchor(top) + var(--gap)) * 1)»; }',
      description: 'an unknown gap, in parentheses',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «top: max(1rem, anchor(bottom))»; }',
      description: 'a limit',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «inset-block-start: anchor(end)»; }',
      description: 'a logical inset',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «inset-inline-end: anchor(self-start)»; }',
      description: 'a logical inset at the end',
      message: messages.rejected('.tip'),
    },
    {
      code: '.menu { «inset: anchor(bottom) auto auto anchor(left)»; }',
      description: 'the first value of the shorthand',
      message: messages.rejected('.menu'),
    },
    {
      code: '.menu { «inset: auto anchor(right)»; }',
      description: 'a second value, which sets the left edge too',
      message: messages.rejected('.menu'),
    },
    {
      code: '.menu { «inset: auto auto anchor(top)»; }',
      description: 'the third value of the shorthand',
      message: messages.rejected('.menu'),
    },
    {
      code: '.menu { «inset-inline: auto anchor(left)»; }',
      description: 'the end of an axis',
      message: messages.rejected('.menu'),
    },
    {
      code: '.tip { «bottom: anchor(top)»; left: anchor(right); }',
      description: 'two placements in one block, once',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: top»; bottom: anchor(top); }',
      description: 'both ways to place an element, once',
      message: messages.rejected('.tip'),
    },
  ],
});

/* Where the fallback applies */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.tip { position-try-fallbacks: flip-block; @media (width > 40em) { position-area: top; } }',
      description: 'a fallback that always applies',
    },
    {
      code: '.tip { position-try-fallbacks: flip-block; &.top { position-area: top; } }',
      description: 'a fallback from the parent of a rule that narrows it',
    },
    {
      code: '.tip { position-area: top; & { position-try-fallbacks: flip-block; } }',
      description: 'a fallback in a nested rule for the same element',
    },
    {
      code: '@supports (position-area: top) { .tip { position-area: top; position-try-fallbacks: flip-block; } }',
      description: 'both under the same condition',
    },
  ],

  reject: [
    {
      code: '.tip { «position-area: top»; @media (width > 40em) { position-try-fallbacks: flip-block; } }',
      description: 'a fallback only under a condition',
      message: messages.rejected('.tip'),
    },
    {
      code: '.tip { «position-area: top»; @media (width > 40em) { «position-area: right»; } }',
      description: 'a placement in each of two conditions',
      warnings: [
        { message: messages.rejected('.tip') },
        { message: messages.rejected('.tip') },
      ],
    },
    {
      code: '.tip { position-try-fallbacks: flip-block; .arrow { «position-area: top»; } }',
      description: 'a fallback on another element',
      message: messages.rejected('.arrow'),
    },
    {
      code: '.tip { position-try-fallbacks: flip-block; &::before { «position-area: top»; } }',
      description: 'a fallback on the element of a pseudo-element',
      message: messages.rejected('&::before'),
    },
    {
      code: '.tip { position-try-fallbacks: flip-block; } .tip--top { «position-area: top»; }',
      description: 'a fallback in a separate rule, which may not style it',
      message: messages.rejected('.tip--top'),
    },
  ],
});

/* The `ignore` option */
testRule({
  config: [true, { ignore: ['.underline', '/\\.tip--/'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.underline { top: anchor(bottom); height: 2px; }',
      description: 'an exact selector',
    },
    {
      code: '.page { .tip--top { @media (width > 40em) { position-area: top; } } }',
      description: 'a nested selector, compared as its flat form',
    },
    {
      code: '.underline, .tip--top { position-area: bottom; }',
      description: 'a list where every selector is ignored',
    },
  ],

  reject: [
    {
      code: '.tabs { .underline { «position-area: bottom»; } }',
      description: 'a flat selector that differs from the exact string',
      message: messages.rejected('.underline'),
    },
    {
      code: '.underline, .menu { «position-area: bottom»; }',
      description: 'a list where one selector is not ignored',
      message: messages.rejected('.underline, .menu'),
    },
  ],
});

/* What only a preprocessor can read */
testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: '.tip { position-area: $top; }',
      description: 'an SCSS variable',
    },
    {
      code: '.tip { bottom: anchor($top); }',
      description: 'an SCSS variable as the side',
    },
    {
      code: '.tip { inset: $top anchor(left); }',
      description: 'an SCSS variable, which may be several values',
    },
    {
      code: '.tip { bottom: anchor(#{$top}); }',
      description: 'interpolation as the side',
    },
    {
      code: '.tip { position-area: top; @include fallbacks; }',
      description: 'a mixin that may set the fallbacks',
    },
    {
      code: '%tip { position-area: top; }',
      description: 'a placeholder, which styles whatever extends it',
    },
  ],
});

testRule({
  config: [true],
  parsers: ['less'],
  ruleName: name,

  accept: [
    {
      code: '.tip { position-area: @top; }',
      description: 'a Less variable',
    },
    {
      code: '.tip { bottom: anchor(@top); }',
      description: 'a Less variable as the side',
    },
    {
      code: '.tip() { position-area: top; }',
      description: 'a mixin, which styles whatever calls it',
    },
  ],
});

testStandardOptions({
  ignore: '.tip',
  reject: {
    code: '.tip { position-area: top; }',
    message: messages.rejected('.tip'),
  },
  ruleName: name,
});

testNesting({
  pair: ['position-area: top', 'position-try-fallbacks: flip-block'],
  ruleName: name,
});
