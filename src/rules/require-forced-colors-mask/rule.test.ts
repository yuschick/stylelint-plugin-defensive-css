import { messages, name } from './meta';

/* The paint */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { mask: url(a.svg); background-color: CanvasText; }',
      description: 'a system color',
    },
    {
      code: '.a { mask: url(a.svg); background: ButtonText; }',
      description: 'a system color in the shorthand',
    },
    {
      code: '.a { mask: url(a.svg); background: WindowText; }',
      description: 'a deprecated system color',
    },
    {
      code: '.a { mask: url(a.svg); background: light-dark(CanvasText, ButtonText); }',
      description: 'a system color for each color scheme',
    },
    {
      code: '.a { mask: url(a.svg); background: light-dark(blue, CanvasText); }',
      description:
        'a system color for one color scheme, which may be deliberate',
    },
    {
      code: '.a { mask: url(a.svg); background: url(b.png); }',
      description: 'an image, which forced colors keep',
    },
    {
      code: '.a { mask: url(a.svg); background: url("b.png") blue; }',
      description: 'an image over a color',
    },
    {
      code: '.a { mask: url(a.svg); background-image: image-set("b.png" 1x); }',
      description: 'an image the plugin does not read',
    },
    {
      code: '.a { mask: url(a.svg); background: linear-gradient(blue, blue) CanvasText; }',
      description: 'a gradient over a system color',
    },
    {
      code: '.a { mask: url(a.svg); background-color: CanvasText; background-image: linear-gradient(blue, blue); }',
      description: 'a gradient over a system color, in longhands',
    },
    {
      code: '.a { mask: url(a.svg); background: none; }',
      description: 'no paint',
    },
    {
      code: '.a { mask: url(a.svg); background: transparent; }',
      description: 'a transparent color',
    },
    {
      code: '.a { mask: url(a.svg); background: rgb(0 0 0 / 0%); }',
      description: 'a color without alpha',
    },
    {
      code: '.a { mask: url(a.svg); background: center / cover no-repeat; }',
      description: 'a shorthand without a color',
    },
    {
      code: '.a { mask: url(a.svg); background: inherit; }',
      description: 'a color from elsewhere',
    },
    {
      code: '.a { mask: url(a.svg); background: var(--color); }',
      description: 'an unknown color',
    },
    {
      code: '.a { mask: url(a.svg); background: var(--color, blue); }',
      description: 'an unknown color with a fallback',
    },
    {
      code: '.a { mask: url(a.svg); background: rgb(var(--rgb)); }',
      description: 'a color with an unknown part',
    },
    {
      code: '.a { mask: url(a.svg); background: color-mix(in srgb, var(--color) 50%, transparent); }',
      description: 'an unknown color in a mix',
    },
    {
      code: '.a { mask: url(a.svg); background: linear-gradient(var(--from), blue); }',
      description: 'a gradient with an unknown color',
    },
    {
      code: '.a { mask: url(a.svg); --background-color: blue; }',
      description: 'a custom property with a similar name',
    },
    {
      code: '.a { mask: url(a.svg); /* background: blue; */ }',
      description: 'a comment',
    },
    {
      code: '.a { mask: url(a.svg); color: blue; }',
      description: 'a property that paints no background',
    },
    {
      code: '.a { mask: url(a.svg);  }',
      description: 'a mask without a paint, such as on an image',
    },
  ],

  reject: [
    {
      code: '.color { mask: url(a.svg); «background-color: blue»; }',
      description: 'a color that is replaced',
      message: messages.rejected('.color'),
    },
    {
      code: '.shorthand { mask: url(a.svg); «background: blue»; }',
      description: 'a color in the shorthand',
      message: messages.rejected('.shorthand'),
    },
    {
      code: '.hex { mask: url(a.svg); «background: #00f»; }',
      description: 'a hex color',
      message: messages.rejected('.hex'),
    },
    {
      code: '.function { mask: url(a.svg); «background: rgb(0 0 255 / 50%)»; }',
      description: 'a color function',
      message: messages.rejected('.function'),
    },
    {
      code: '.current { mask: url(a.svg); «background-color: currentColor»; }',
      description: 'currentColor, which Chromium replaces',
      message: messages.rejected('.current'),
    },
    {
      code: '.mix { mask: url(a.svg); «background: color-mix(in srgb, currentColor 50%, transparent)»; }',
      description: 'a mix with currentColor',
      message: messages.rejected('.mix'),
    },
    {
      code: '.contrast { mask: url(a.svg); «background: contrast-color(white)»; }',
      description: 'a contrasting color the browser picks',
      message: messages.rejected('.contrast'),
    },
    {
      code: '.system-mix { mask: url(a.svg); «background: color-mix(in srgb, CanvasText 50%, transparent)»; }',
      description: 'a mix with a system color, which Chromium replaces',
      message: messages.rejected('.system-mix'),
    },
    {
      code: '.scheme { mask: url(a.svg); «background: light-dark(blue, red)»; }',
      description: 'a color for each color scheme',
      message: messages.rejected('.scheme'),
    },
    {
      code: '.gradient { mask: url(a.svg); «background: linear-gradient(blue, blue)»; }',
      description: 'a gradient, which is removed',
      message: messages.rejected('.gradient'),
    },
    {
      code: '.image { mask: url(a.svg); «background-image: repeating-linear-gradient(CanvasText, blue)»; }',
      description: 'a gradient of a system color',
      message: messages.rejected('.image'),
    },
    {
      code: '.position { mask: url(a.svg); «background: center no-repeat blue»; }',
      description: 'a color among other parts',
      message: messages.rejected('.position'),
    },
    {
      code: '.important { mask: url(a.svg); «background: blue» !important; }',
      description: 'an important color, reported without the flag',
      message: messages.rejected('.important'),
    },
  ],
});

/* The mask */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { background: blue; }',
      description: 'no mask',
    },
    {
      code: '.a { mask: none; background: blue; }',
      description: 'a mask that is turned off',
    },
    {
      code: '.a { mask: linear-gradient(black, transparent); background: blue; }',
      description: 'a gradient mask, such as a fade',
    },
    {
      code: '.a { mask: var(--icon); background: blue; }',
      description: 'an unknown mask',
    },
    {
      code: '.a { mask: url(a.svg) center / var(--size); background: blue; }',
      description: 'a mask with an unknown part',
    },
    {
      code: '.a { mask: url(a.svg); mask: none; background: blue; }',
      description: 'a mask turned off later',
    },
    {
      code: '.a { --mask: url(a.svg); background: blue; }',
      description: 'a custom property with a similar name',
    },
    {
      code: '.a { mask-border: url(a.svg) 30; background: blue; }',
      description: 'a mask border',
    },
    {
      code: '@media (width < 30em) { .a { mask: url(a.svg); } } @media (width > 60em) { .a { background: blue; } }',
      description: 'a mask and a color that may never apply together',
    },
  ],

  reject: [
    {
      code: '.prefixed { -webkit-mask: url(a.svg); «background: blue»; }',
      description: 'a prefixed mask',
      message: messages.rejected('.prefixed'),
    },
    {
      code: '.both { -webkit-mask: url(a.svg); mask: url(a.svg); «background: blue»; }',
      description: 'a prefixed and a standard mask, reported once',
      message: messages.rejected('.both'),
    },
    {
      code: '.longhand { mask-image: url("a.svg"); «background: blue»; }',
      description: 'only the image',
      message: messages.rejected('.longhand'),
    },
    {
      code: '.prefixed-longhand { -webkit-mask-image: url(a.svg); «background: blue»; }',
      description: 'a prefixed image',
      message: messages.rejected('.prefixed-longhand'),
    },
    {
      code: '.data { mask: url("data:image/svg+xml,%3Csvg/%3E") center / contain no-repeat; «background: blue»; }',
      description: 'a data URL',
      message: messages.rejected('.data'),
    },
    {
      code: '.set { mask-image: image-set(url(a.png) 1x, url(b.png) 2x); «background: blue»; }',
      description: 'an image set',
      message: messages.rejected('.set'),
    },
    {
      code: '.layers { mask: url(a.svg), linear-gradient(transparent, transparent); «background: blue»; }',
      description: 'a url among other layers',
      message: messages.rejected('.layers'),
    },
    {
      code: '.after { «background: blue»; mask: url(a.svg); }',
      description: 'a mask after the color',
      message: messages.rejected('.after'),
    },
  ],
});

/* Overrides */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { mask: url(a.svg); background: blue; background: CanvasText; }',
      description: 'a system color later in the rule',
    },
    {
      code: '.a { mask: url(a.svg); background: CanvasText !important; background: blue; }',
      description: 'an important system color',
    },
    {
      code: '.a { mask: url(a.svg); background: blue; background: none; }',
      description: 'a paint removed later',
    },
    {
      code: '.a { mask: url(a.svg); background: blue; @media (forced-colors: active) { background: CanvasText; } }',
      description: 'a nested system color',
    },
    {
      code: '.a { mask: url(a.svg); background: blue; @media (forced-colors: active) { background-color: ButtonText; } }',
      description: 'a nested system color in the longhand',
    },
    {
      code: '.a { mask: url(a.svg); background: linear-gradient(blue, blue); @media (forced-colors: active) { background-color: ButtonText; } }',
      description: 'a system color under a gradient',
    },
    {
      code: '.a { mask: url(a.svg); background: blue; @media (forced-colors: active) { mask: none; } }',
      description: 'a mask turned off in forced colors',
    },
    {
      code: '.a { mask: url(a.svg); @media (forced-colors: none) { background: blue; } }',
      description: 'a color only outside forced colors',
    },
    {
      code: '.a { mask: url(a.svg); @media not (forced-colors: active) { background: blue; } }',
      description: 'a color only outside forced colors, with not',
    },
    {
      code: '.a { mask: url(a.svg); background: blue; } @media (forced-colors: active) { .a { background: CanvasText; } }',
      description: 'a separate rule for the same selector',
    },
    {
      code: '@media (forced-colors: active) { .a { background: CanvasText !important; } } .a { mask: url(a.svg); background: blue; }',
      description: 'an earlier separate rule that is important',
    },
    {
      code: '.a, .b { mask: url(a.svg); background: blue; } @media (forced-colors: active) { .a { background: CanvasText; } .b { background: CanvasText; } }',
      description: 'a separate rule for each selector of a list',
    },
    {
      code: '.a { &::before { mask: url(a.svg); background: blue; } } @media (forced-colors: active) { .a:before { background: CanvasText; } }',
      description: 'a separate rule for a nested pseudo-element',
    },
    {
      code: '.a { mask: url(a.svg); &:hover { background: blue; } } @media (forced-colors: active) { .a { forced-color-adjust: none; } }',
      description: 'a separate rule for the parent of a rule that narrows it',
    },
    {
      code: '.a { background: blue; &.b { mask: url(a.svg); background: CanvasText; } }',
      description: 'a narrower rule that sets the mask and a system color',
    },
    {
      code: '@keyframes a { to { mask: url(a.svg); background: blue; } }',
      description: 'a keyframe',
    },
  ],

  reject: [
    {
      code: '.first { mask: url(a.svg); «background: blue»; @media (width > 40em) { background: CanvasText; } }',
      description: 'a system color only on a wide screen',
      message: messages.rejected('.first'),
    },
    {
      code: '.second { background: CanvasText; mask: url(a.svg); «background: blue»; }',
      description: 'a system color that is replaced',
      message: messages.rejected('.second'),
    },
    {
      code: '.third { mask: url(a.svg); background: blue; «background: currentColor»; }',
      description: 'only the last of two colors',
      message: messages.rejected('.third'),
    },
    {
      code: '.fourth { mask: url(a.svg); @media (forced-colors: active) { «background: blue»; } }',
      description: 'a color in forced colors',
      message: messages.rejected('.fourth'),
    },
    {
      code: '@media (forced-colors: active) { .fifth { background: CanvasText; } } .fifth { mask: url(a.svg); «background: blue»; }',
      description: 'an earlier separate rule, which is replaced',
      message: messages.rejected('.fifth'),
    },
    {
      code: '.sixth, .seventh { mask: url(a.svg); «background: blue»; } @media (forced-colors: active) { .sixth { background: CanvasText; } }',
      description: 'a fix for only one selector of a list',
      message: messages.rejected('.sixth, .seventh'),
    },
    {
      code: '.eighth { mask: url(a.svg); } .eighth { «background: blue»; }',
      description: 'a mask in a separate rule',
      message: messages.rejected('.eighth'),
    },
    {
      code: '.ninth { «background: blue»; &.arrow { mask: url(a.svg); } }',
      description: 'a mask on a narrower rule',
      message: messages.rejected('.ninth'),
    },
    {
      code: '.tenth { mask: url(a.svg); background: CanvasText; &:hover { «background: blue»; } }',
      description: 'a color on a narrower rule',
      message: messages.rejected('&:hover'),
    },
    {
      code: '.eleventh { mask: url(a.svg); & { «background: blue»; } }',
      description: 'a nested rule for the same element',
      message: messages.rejected('.eleventh'),
    },
    {
      code: '.twelfth { background: CanvasText; & .icon { mask: url(a.svg); «background: blue»; } }',
      description: 'a system color on an ancestor, which is another element',
      message: messages.rejected('& .icon'),
    },
  ],
});

/* An image as the fallback for browsers without masks */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { background-image: url(a.svg); } @supports (mask: url(a.svg)) { .a { background-image: none; background-color: CanvasText; mask: url(a.svg); } }',
      description: 'a system color where the mask is supported',
    },
  ],

  reject: [
    {
      code: '.icon { background-image: url(a.svg); } @supports (mask: url(a.svg)) { .icon { background: none; «background-color: blue»; mask: url(a.svg); } }',
      description: 'an image that is removed where the mask is supported',
      message: messages.rejected('.icon'),
    },
    {
      code: '.reset { background-color: CanvasText; mask: url(a.svg); background-color: transparent; «background-image: linear-gradient(blue, blue)»; }',
      description: 'a system color that is removed under a gradient',
      message: messages.rejected('.reset'),
    },
  ],
});

/* forced-color-adjust */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { mask: url(a.svg); background: blue; forced-color-adjust: none; }',
      description: 'colors that are kept',
    },
    {
      code: '.a { mask: url(a.svg); background: blue; forced-color-adjust: var(--adjust); }',
      description: 'an unknown adjustment',
    },
    {
      code: '.a { mask: url(a.svg); background: blue; @media (forced-colors: active) { forced-color-adjust: none; } }',
      description: 'colors kept only in forced colors',
    },
    {
      code: '.a { mask: url(a.svg); background: currentColor; forced-color-adjust: preserve-parent-color; }',
      description: 'currentColor from the parent, which every browser keeps',
    },
    {
      code: '.a { mask: url(a.svg); background: color-mix(in srgb, currentColor 50%, transparent); forced-color-adjust: preserve-parent-color; }',
      description: 'a mix with currentColor from the parent',
    },
    {
      code: '.a { forced-color-adjust: none; &::before { mask: url(a.svg); background: blue; } }',
      description: 'a nested pseudo-element, which inherits it',
    },
    {
      code: '.a { forced-color-adjust: none; } .a::before { mask: url(a.svg); background: blue; }',
      description: 'a separate pseudo-element',
    },
    {
      code: '.a::before { mask: url(a.svg); background: blue; } .a { forced-color-adjust: none; }',
      description: 'a pseudo-element before its element',
    },
    {
      code: '.a:after { mask: url(a.svg); background: blue; } .a { forced-color-adjust: none; }',
      description: 'a pseudo-element with one colon',
    },
    {
      code: '.a { forced-color-adjust: none; .icon { mask: url(a.svg); background: blue; } }',
      description: 'a parent the rule is nested in',
    },
    {
      code: '.a { color: red; .icon { mask: url(a.svg); background: blue; } @media (forced-colors: active) { forced-color-adjust: none; } }',
      description: 'a parent that keeps colors in forced colors',
    },
  ],

  reject: [
    {
      code: '.auto { mask: url(a.svg); «background: blue»; forced-color-adjust: auto; }',
      description: 'the default',
      message: messages.rejected('.auto'),
    },
    {
      code: '.reset { mask: url(a.svg); «background: blue»; forced-color-adjust: none; forced-color-adjust: auto; }',
      description: 'colors kept, then replaced again',
      message: messages.rejected('.reset'),
    },
    {
      code: '.preserve { mask: url(a.svg); «background: blue»; forced-color-adjust: preserve-parent-color; }',
      description: 'a color of its own, which Firefox still replaces',
      message: messages.rejected('.preserve'),
    },
    {
      code: '.preserve-gradient { mask: url(a.svg); «background: linear-gradient(currentColor, currentColor)»; forced-color-adjust: preserve-parent-color; }',
      description: 'a gradient of currentColor, which Firefox still removes',
      message: messages.rejected('.preserve-gradient'),
    },
    {
      code: '.host { forced-color-adjust: none; } .host::before { mask: url(a.svg); «background: blue»; forced-color-adjust: auto; }',
      description: 'a pseudo-element that turns it off',
      message: messages.rejected('.host::before'),
    },
    {
      code: '.card { forced-color-adjust: none; } .card .icon { mask: url(a.svg); «background: blue»; }',
      description: 'an ancestor in a separate rule, which is not read',
      message: messages.rejected('.card .icon'),
    },
  ],
});

/* The ignore option */
testRule({
  config: [true, { ignore: ['.divider', /^\.u-/] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.divider { mask: url(a.svg); background: blue; }',
      description: 'an ignored selector',
    },
    {
      code: '.u-wave { mask: url(a.svg); background: blue; }',
      description: 'an ignored utility class',
    },
  ],

  reject: [
    {
      code: '.divider, .icon { mask: url(a.svg); «background: blue»; }',
      description: 'a list with a selector that is not ignored',
      message: messages.rejected('.divider, .icon'),
    },
  ],
});

/* SCSS */
testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: '.a { mask: url(a.svg); background: $color; }',
      description: 'an SCSS variable as the color',
    },
    {
      code: '.a { mask: url(a.svg); background: rgba($color, 0.5); }',
      description: 'an SCSS variable in a color',
    },
    {
      code: '.a { mask: url(a.svg); background: linear-gradient($from, blue); }',
      description: 'an SCSS variable in a gradient',
    },
    {
      code: '.a { mask: url(a.svg); background: color-mix(in srgb, #{$color} 50%, blue); }',
      description: 'interpolation in a color',
    },
    {
      code: '.a { mask: $icon; background: blue; }',
      description: 'an SCSS variable as the mask',
    },
    {
      code: '.a { mask: url(a.svg); background: blue; @include high-contrast { background: CanvasText; } }',
      description: 'a mixin that may hold the fix',
    },
    {
      code: '%icon { mask: url(a.svg); background: blue; }',
      description: 'a placeholder, which styles whatever extends it',
    },
  ],

  reject: [
    {
      code: '.a { mask: url("#{$path}/a.svg"); «background: blue»; }',
      description: 'interpolation inside the url',
      message: messages.rejected('.a'),
    },
  ],
});

/* Less */
testRule({
  config: [true],
  parsers: ['less'],
  ruleName: name,

  accept: [
    {
      code: '.a { mask: url(a.svg); background: @color; }',
      description: 'a Less variable as the color',
    },
    {
      code: '.a { mask: url(a.svg); background: rgba(@color, 0.5); }',
      description: 'a Less variable in a color',
    },
    {
      code: '.icon() { mask: url(a.svg); background: blue; }',
      description: 'a mixin, which styles whatever calls it',
    },
  ],
});

testStandardOptions({
  ignore: '.icon',
  reject: {
    code: '.icon { mask: url(a.svg); background: blue; }',
    message: messages.rejected('.icon'),
  },
  ruleName: name,
});

testNesting({
  pair: [
    'mask: url(a.svg); background-image: linear-gradient(blue, blue)',
    'background-color: CanvasText',
  ],
  ruleName: name,
});
