import { messages, name } from './meta';

/* Test recommended at-rules behavior (default) */
testRule({
  config: [true],
  ruleName: name,

  accept: [
    {
      code: '.class { height: 100dvh; }',
      description: 'dynamic viewport height (dvh)',
    },
    {
      code: '.class { block-size: 100dvb; }',
      description: 'dynamic viewport block-size (dvb)',
    },
    {
      code: '.class { height: 100svh; }',
      description: 'small viewport height (svh)',
    },
    {
      code: '.class { height: 100lvh; }',
      description: 'large viewport height (lvh)',
    },
    {
      code: '.class { height: 50vh; }',
      description: 'non-100 viewport height',
    },
    {
      code: '.class { height: 75vb; }',
      description: 'non-100 viewport block-size',
    },
    {
      code: '.class { width: 100vw; }',
      description: 'width property (not validated)',
    },
    {
      code: '.class { inline-size: 100vi; }',
      description: 'inline-size property (not validated)',
    },
    {
      code: '.class { height: calc(100dvh - 20px); }',
      description: 'calc with dynamic viewport height',
    },
    {
      code: '.class { height: 100%; }',
      description: 'percentage height',
    },
    {
      code: '.class { height: 100rem; }',
      description: 'rem units',
    },
    {
      code: '.class { min-height: 100vh; }',
      description: 'min-height is not validated by default',
    },
    {
      code: '.class { min-block-size: 100vb; }',
      description: 'min-block-size is not validated by default',
    },
    {
      code: '.hero { height: 100vh; height: 100dvh; }',
      description: '100vh fallback followed by 100dvh in the same rule',
    },
    {
      code: '.hero { block-size: 100vb; block-size: 100dvb; }',
      description: '100vb fallback followed by 100dvb in the same rule',
    },
    {
      code: '.hero { height: 100vh; color: red; height: 100svh; }',
      description:
        '100vh fallback followed by a small viewport unit later in the rule',
    },
    {
      code: '.hero { max-height: calc(100vh - 2rem); max-height: calc(100dvh - 2rem); }',
      description:
        'calc() fallback followed by a dynamic calc() in the same rule',
    },
    {
      code: '.hero { height: 100vh; } @supports (height: 100dvh) { .hero { height: 100dvh; } }',
      description:
        '100vh fallback paired with an @supports block for the same selector',
    },
    {
      code: '@supports not (height: 100dvh) { .hero { height: 100vh; } }',
      description:
        '100vh inside an @supports not query for dynamic viewport units',
    },
    {
      code: '.hero { height: 100vh; @supports (height: 100dvh) { height: 100dvh; } }',
      description: '100vh fallback paired with a nested @supports block',
    },
  ],

  reject: [
    {
      code: '.class { height: 100vh; }',
      description: 'height with 100vh',
      message: messages.rejected('height'),
    },
    {
      code: '.class { block-size: 100vb; }',
      description: 'block-size with 100vb',
      message: messages.rejected('block-size'),
    },
    {
      code: '.class { max-height: 100vh; }',
      description: 'max-height with 100vh',
      message: messages.rejected('max-height'),
    },
    {
      code: '.class { max-block-size: 100vb; }',
      description: 'max-block-size with 100vb',
      message: messages.rejected('max-block-size'),
    },
    {
      code: '.class { height: 100VH; }',
      description: 'height with 100VH (uppercase)',
      message: messages.rejected('height'),
    },
    {
      code: '.class { height: calc(100vh - 20px); }',
      description: 'calc with 100vh',
      message: messages.rejected('height'),
    },
    {
      code: '.class { block-size: clamp(100vb, 50vb, 100vb); }',
      description: 'clamp with 100vb',
      message: messages.rejected('block-size'),
    },
    {
      code: '.hero { height: 100dvh; height: 100vh; }',
      description:
        '100vh declared after 100dvh overrides it and is not a fallback',
      message: messages.rejected('height'),
    },
    {
      code: '.hero { height: 100vh; min-height: 100dvh; }',
      description:
        'a dynamic unit on a different property is not a fallback pair',
      message: messages.rejected('height'),
    },
    {
      code: '.hero { height: 100vh; } @supports (height: 100dvh) { .other { height: 100dvh; } }',
      description:
        '@supports block for a different selector is not a fallback pair',
      message: messages.rejected('height'),
    },
    {
      code: '.hero { height: 100vh; } @supports (display: grid) { .hero { height: 100dvh; } }',
      description:
        '@supports block unrelated to dynamic viewport units is not a fallback pair',
      message: messages.rejected('height'),
    },
    {
      code: '.class { height: 100vh; block-size: 100vb; }',
      description: 'multiple properties with static viewport units',
      warnings: [
        {
          message: messages.rejected('height'),
        },
        {
          message: messages.rejected('block-size'),
        },
      ],
    },
  ],
});

testRule({
  config: [true],
  fix: true,
  ruleName: name,

  accept: [
    {
      code: '.class { height: 100dvh; }',
      description: 'dynamic viewport height (dvh)',
    },
    {
      code: '.hero { height: 100vh; height: 100dvh; }',
      description: '100vh fallback is not rewritten when followed by 100dvh',
    },
    {
      code: '.hero { height: 100vh; } @supports (height: 100dvh) { .hero { height: 100dvh; } }',
      description: '100vh fallback is not rewritten when paired with @supports',
    },
  ],

  reject: [
    {
      code: '.class { height: 100vh; }',
      fixed: '.class { height: 100dvh; }',
      description: 'fix 100vh to 100dvh',
      message: messages.rejected('height'),
    },
    {
      code: '.class { block-size: 100vb; }',
      fixed: '.class { block-size: 100dvb; }',
      description: 'fix 100vb to 100dvb',
      message: messages.rejected('block-size'),
    },
    {
      code: '.class { height: 100VH; }',
      fixed: '.class { height: 100dvh; }',
      description: 'fix uppercase 100VH to 100dvh',
      message: messages.rejected('height'),
    },
    {
      code: '.class { height: calc(100vh - 20px); }',
      fixed: '.class { height: calc(100dvh - 20px); }',
      description: 'fix 100vh inside calc',
      message: messages.rejected('height'),
    },
    {
      code: '.class { block-size: clamp(100vb, 50vb, 100vb); }',
      fixed: '.class { block-size: clamp(100dvb, 50vb, 100dvb); }',
      description: 'fix multiple 100vb inside clamp',
      message: messages.rejected('block-size'),
    },
    {
      code: '.class { height: 100vh; block-size: 100vb; }',
      fixed: '.class { height: 100dvh; block-size: 100dvb; }',
      description: 'fix multiple properties',
      warnings: [
        {
          message: messages.rejected('height'),
        },
        {
          message: messages.rejected('block-size'),
        },
      ],
    },
  ],
});

testRule({
  config: [
    true,
    {
      properties: {
        'block-size': [true, { severity: 'warning' }],
        height: false,
      },
    },
  ],
  ruleName: name,

  accept: [
    {
      code: '.class { height: 100vb; }',
      description:
        'fixed viewport height with manual disable of height property check',
    },
  ],

  reject: [
    {
      code: '.class { block-size: 100vh; }',
      description: 'block-size with 100vh warning',
      message: messages.rejected('block-size'),
    },
  ],
});

/* min-* properties can be opted into */
testRule({
  config: [
    true,
    { properties: { 'min-block-size': true, 'min-height': true } },
  ],
  fix: true,
  ruleName: name,

  reject: [
    {
      code: '.class { min-height: 100vh; }',
      fixed: '.class { min-height: 100dvh; }',
      description: 'min-height is validated when enabled',
      message: messages.rejected('min-height'),
    },
    {
      code: '.class { min-block-size: 100vb; }',
      fixed: '.class { min-block-size: 100dvb; }',
      description: 'min-block-size is validated when enabled',
      message: messages.rejected('min-block-size'),
    },
  ],
});

/* Stylelint's `disableFix` reports the problem without fixing it */
testRule({
  config: [true, { disableFix: true }],
  fix: true,
  ruleName: name,

  reject: [
    {
      code: '.class { height: 100vh; }',
      description: 'is left unchanged with disableFix',
      message: messages.rejected('height'),
      unfixable: true,
    },
  ],
});

/* `@supports` conditions are evaluated, not matched as text */
testRule({
  config: [true],
  ruleName: name,

  accept: [
    {
      code: '.hero { height: 100vh; } @supports (min-height: 100dvh) and (not (display: grid)) { .hero { height: 100dvh; } }',
      description:
        'a `not` that negates another test still leaves the pair guarded by dynamic viewport units',
    },
    {
      code: '@supports (display: grid) and (not (height: 100dvh)) { .hero { height: 100vh; } }',
      description: '100vh where dynamic viewport units are unsupported',
    },
    {
      code: '@supports not ((height: 100dvh) or (height: 100svh)) { .hero { height: 100vh; } }',
      description: '100vh where no dynamic viewport unit is supported',
    },
    {
      code: '@SUPPORTS NOT (HEIGHT: 100DVH) { .hero { height: 100vh; } }',
      description: 'a negated @supports in uppercase',
    },
    {
      code: '@supports not (width: 100dvw) { .hero { height: 100vh; } }',
      description:
        'any dynamic viewport unit tests the same support, such as dvw',
    },
    {
      code: '.hero { height: 100vh; } @supports (height: 1svh) { .hero { height: 100dvh; } }',
      description: 'a pair guarded by a small viewport unit test',
    },
    {
      code: '@include legacy-browsers { .hero { height: 100vh; } }',
      description: 'a condition the plugin cannot read may be the guard',
    },
  ],

  reject: [
    {
      code: '@supports (height: 100dvh) and (not (display: grid)) { .hero { height: 100vh; } }',
      description:
        '100vh where dynamic viewport units are supported, though the condition contains `not`',
      message: messages.rejected('height'),
    },
    {
      code: '.hero { height: 100vh; } @supports not (height: 100dvh) { .hero { height: 100dvh; } }',
      description:
        'a redeclaration where dynamic viewport units are unsupported is not a fallback pair',
      message: messages.rejected('height'),
    },
    {
      code: '.hero { height: 100vh; @supports (height: 100dvh) or (display: grid) { height: 100dvh; } }',
      description:
        'a nested redeclaration that also applies without dynamic viewport units',
      message: messages.rejected('height'),
    },
  ],
});

testNesting({
  accept: { body: 'height: 100dvh', selector: '.class' },
  reject: { body: 'height: 100vh', selector: '.class' },
  ruleName: name,
});
