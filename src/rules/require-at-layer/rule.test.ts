import { messages, name } from './meta';

/* Test with supportedLayerNames option */
testRule({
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
      code: 'div { color: red; }',
      description: 'not wrapped in a @layer rule',
      message: messages.notWrapped('ds.components'),
    },
    {
      code: '@layer components { div { color: red; } }',
      description: 'wrapped in unsupported layer name',
      message: messages.unsupportedName('components', 'ds.components'),
    },
    {
      code: '@media (min-width: 768px) { div { color: red; } }',
      description: 'wrapped in @media but not @layer',
      message: messages.notWrapped('ds.components'),
    },
    {
      code: 'div { color: red; background: white; @layer { font-size: 16px; } }',
      description: 'non-root level layer',
      message: messages.notWrapped('ds.components'),
    },
  ],
});

/* Test without supportedLayerNames (any layer name accepted) */
testRule({
  config: [true],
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
  ],

  reject: [
    {
      code: 'div { color: red; }',
      description: 'not wrapped in any @layer rule',
      message: messages.notWrapped(''),
    },
    {
      code: '@media (min-width: 768px) { div { color: red; } }',
      description: 'wrapped in @media but not @layer',
      message: messages.notWrapped(''),
    },
  ],
});

/* Test with multiple supported layer names */
testRule({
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
      code: '@layer theme { div { color: red; } }',
      description: 'wrapped in unsupported layer name',
      message: messages.unsupportedName('theme', 'ds.components, ds.utilities'),
    },
  ],
});

/* Nested layers are compared by their full name */
testRule({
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
      code: '@layer ds { @layer utilities { div { color: red; } } }',
      description:
        'a nested layer is ds.utilities, which is not supported even though ds is',
      message: messages.unsupportedName('ds.utilities', 'ds, ds.components'),
    },
    {
      code: '@layer ds { @layer { div { color: red; } } }',
      description: 'an anonymous layer inside a supported layer',
      message: messages.unsupportedName('', 'ds, ds.components'),
    },
  ],
});

testRule({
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

testStandardOptions({
  reject: {
    code: 'div { color: red; }',
    message: messages.notWrapped(''),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'color: red', selector: 'div', wrap: '@layer components' },
  // Each difference from the flat form is fixed in the rule's Milestone 4 audit
  differences: {
    accept: {
      'Condition inside the rule':
        'It judges rules, not declarations, so a declaration in a nested `@layer` is reported',
    },
    reject: {
      '`@layer` inside a rule':
        'It judges rules, not declarations, so a declaration in a nested `@layer` is reported',
      'Rule, `@supports`, then `&`':
        'It also reports the parent rule, which has no declarations of its own',
      'Less mixin':
        'It also reports the mixin definition, which only a preprocessor outputs',
    },
  },
  reject: { body: 'color: red', selector: 'div' },
  ruleName: name,
});
