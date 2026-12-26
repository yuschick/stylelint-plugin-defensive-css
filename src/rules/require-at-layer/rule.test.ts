import { messages, name } from './meta';

/* Test with supportedLayerNames option */
testRule({
  caseVariants: true,
  config: [true, { supportedLayerNames: ['ds.components'] }],
  ruleName: name,

  accept: [
    {
      code: '@layer ds.components { div { color: red; } }',
      description: 'wrapped in supported layer name',
    },
    {
      code: '@layer ds.components { @media (min-width: 768px) { div { color: red; } } }',
      description: 'wrapped in supported layer with nested @media',
    },
    {
      code: '@layer ds.components { div { &:hover { color: blue; } } }',
      description: 'nested rule inside supported layer',
    },
  ],

  reject: [
    {
      code: '«div» { color: red; }',
      description: 'not wrapped in a @layer rule',
      message: messages.notWrapped('ds.components'),
    },
    {
      code: '@layer components { «div» { color: red; } }',
      description: 'wrapped in unsupported layer name',
      message: messages.unsupportedName('components', 'ds.components'),
    },
    {
      code: '@media (min-width: 768px) { «div» { color: red; } }',
      description: 'wrapped in @media but not @layer',
      message: messages.notWrapped('ds.components'),
    },
    {
      code: 'div { color: red; background: white; @layer { font-size: 16px; } }',
      description: 'styles outside and inside an unsupported layer',
      warnings: [
        { message: messages.notWrapped('ds.components') },
        { message: messages.unsupportedName('', 'ds.components') },
      ],
    },
  ],
});

/* Test without supportedLayerNames (any layer name accepted) */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '@layer components { div { color: red; } }',
      description: 'wrapped in any @layer',
    },
    {
      code: '@layer utilities { .sr-only { position: absolute; } }',
      description: 'wrapped in another @layer name',
    },
    {
      code: 'div { @layer components { color: red; } }',
      description: 'A layer inside the rule.',
    },
    {
      code: 'div { @media print { @layer components { color: red; } } }',
      description: 'A layer inside a condition in the rule.',
    },
    {
      code: '@layer a { div { color: red; & p { color: blue; } } }',
      description: 'A nested rule in a layered rule.',
    },
    {
      code: 'div {} div { p {} }',
      description: 'Rules without styles.',
    },
    {
      code: '@layer a, b;',
      description: 'A layer statement.',
    },
    {
      code: '@layer a { @keyframes fade { from { opacity: 0; } } }',
      description: 'Keyframes in a layer.',
    },
    {
      code: '@font-face { font-family: A; } @page { margin: 0; }',
      description: 'At-rules that hold descriptors, not styles.',
    },
    {
      code: 'div { /* color: red; */ }',
      description: 'A declaration in a comment.',
    },
    {
      code: '@mixin a { div { color: red; } }',
      description: 'An SCSS mixin, which may be included in a layer.',
    },
    {
      code: '@include a { div { color: red; } }',
      description: 'An SCSS block, which the mixin may put in a layer.',
    },
    {
      code: '%a { color: red; }',
      description: 'An SCSS placeholder.',
    },
    {
      code: '.a() { color: red; } .a() { .b { color: red; } }',
      description: 'A Less mixin, which may be called in a layer.',
    },
    {
      code: 'div { $size: 1px; theme.$gap: 2px; }',
      description: 'SCSS variables, which are not output.',
    },
  ],

  reject: [
    {
      code: '«div» { color: red; }',
      description: 'not wrapped in any @layer rule',
      message: messages.notWrapped(''),
    },
    {
      code: '@media (min-width: 768px) { «div» { color: red; } }',
      description: 'wrapped in @media but not @layer',
      message: messages.notWrapped(''),
    },
    {
      code: '.p { «& div» { color: red; } }',
      description: 'A nested rule, without its parent, which has no styles.',
      message: messages.notWrapped(''),
    },
    {
      code: '«.p» { color: red; «&:hover» { color: blue; } }',
      description: 'Each rule with styles, as in the flat form.',
      warnings: [
        { message: messages.notWrapped('') },
        { message: messages.notWrapped('') },
      ],
    },
    {
      code: '«.a» { color: red; @media print { color: blue; } }',
      description: 'One report for styles in several blocks.',
      message: messages.notWrapped(''),
    },
    {
      code: '«.a» { color: red; @layer b { color: blue; } }',
      description: 'Styles beside a layer inside the rule.',
      message: messages.notWrapped(''),
    },
    {
      code: '«.a» { @media print { color: red; } }',
      description: 'Styles in a condition inside the rule.',
      message: messages.notWrapped(''),
    },
    {
      code: '@layer a { .b { color: red; } } «.b» { color: red; }',
      description: 'A rule after a layer.',
      message: messages.notWrapped(''),
    },
    {
      code: '@layer a; «.b» { color: red; }',
      description: 'A layer statement, which wraps nothing.',
      message: messages.notWrapped(''),
    },
    {
      code: '«.a /* note */, .b» { color: red; }',
      description: 'The range of a list with a comment.',
      message: messages.notWrapped(''),
    },
    {
      code: '«@keyframes fade» { from { opacity: 0; } to { opacity: 1; } }',
      description: 'Keyframes, reported once.',
      message: messages.notWrapped(''),
    },
    {
      code: '«@-webkit-keyframes /* a */ fade» { from { opacity: 0; } }',
      description: 'Prefixed keyframes with a comment.',
      message: messages.notWrapped(''),
    },
    {
      code: '@scope (.card) { «img» { color: red; } }',
      description: 'A rule in a scope.',
      message: messages.notWrapped(''),
    },
    {
      code: '«:root» { --size: 1px; }',
      description: 'A custom property.',
      message: messages.notWrapped(''),
    },
    {
      code: '«.a» { color: $color; }',
      description: 'A value only a preprocessor can resolve.',
      message: messages.notWrapped(''),
    },
  ],
});

/* Test with multiple supported layer names */
testRule({
  caseVariants: true,
  config: [true, { supportedLayerNames: ['ds.components', 'ds.utilities'] }],
  ruleName: name,

  accept: [
    {
      code: '@layer ds.components { div { color: red; } }',
      description: 'wrapped in first supported layer',
    },
    {
      code: '@layer ds.utilities { .sr-only { position: absolute; } }',
      description: 'wrapped in second supported layer',
    },
  ],

  reject: [
    {
      code: '@layer theme { «div» { color: red; } }',
      description: 'wrapped in unsupported layer name',
      message: messages.unsupportedName('theme', 'ds.components, ds.utilities'),
    },
  ],
});

/* Nested layers are compared by their full name */
testRule({
  caseVariants: true,
  config: [true, { supportedLayerNames: ['ds', 'ds.components'] }],
  ruleName: name,

  accept: [
    {
      code: '@layer ds { @layer components { div { color: red; } } }',
      description: 'a nested layer whose full name is supported',
    },
    {
      code: '@LAYER ds.components { div { color: red; } }',
      description: 'an uppercase @LAYER with a supported name',
    },
    {
      code: '@layer ds { @media (min-width: 40em) { div { color: red; } } }',
      description: 'a condition inside a supported layer',
    },
    {
      code: '@layer $layer { div { color: red; } }',
      description: 'a preprocessor variable the plugin cannot read',
    },
  ],

  reject: [
    {
      code: '@layer ds { @layer utilities { «div» { color: red; } } }',
      description:
        'a nested layer is ds.utilities, which is not supported even though ds is',
      message: messages.unsupportedName('ds.utilities', 'ds, ds.components'),
    },
    {
      code: '@layer ds { @layer { «div» { color: red; } } }',
      description: 'an anonymous layer inside a supported layer',
      message: messages.unsupportedName('', 'ds, ds.components'),
    },
    {
      code: 'div { @layer a { color: red; } @layer b { color: red; } }',
      description: 'Each unsupported layer inside one rule.',
      warnings: [
        { message: messages.unsupportedName('a', 'ds, ds.components') },
        { message: messages.unsupportedName('b', 'ds, ds.components') },
      ],
    },
    {
      code: '@layer a { «@keyframes fade» { from { opacity: 0; } } }',
      description: 'Keyframes in an unsupported layer.',
      message: messages.unsupportedName('a', 'ds, ds.components'),
    },
    {
      code: '@layer Ds { «div» { color: red; } }',
      description: 'A layer name in another letter case.',
      message: messages.unsupportedName('Ds', 'ds, ds.components'),
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true],
  ruleName: name,

  accept: [
    {
      code: '@LAYER base { div { color: red; } }',
      description: 'an uppercase @LAYER',
    },
    {
      code: '@layer { div { color: red; } }',
      description: 'an anonymous layer, when no names are required',
    },
  ],
});

/* A single layer name, without a list */
testRule({
  config: [true, { supportedLayerNames: 'base' }],
  ruleName: name,

  accept: [
    {
      code: '@layer base { div { color: red; } }',
      description: 'wrapped in the one supported layer',
    },
  ],

  reject: [
    {
      code: '@layer bas { div { color: red; } }',
      description: 'a layer name that is only part of the supported one',
      message: messages.unsupportedName('bas', 'base'),
    },
  ],
});

testStandardOptions({
  invalidOptions: [{ supportedLayerNames: [true] }],
  reject: {
    code: 'div { color: red; }',
    message: messages.notWrapped(''),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'color: red', selector: 'div', wrap: '@layer components' },
  reject: { body: 'color: red', selector: 'div' },
  ruleName: name,
});
