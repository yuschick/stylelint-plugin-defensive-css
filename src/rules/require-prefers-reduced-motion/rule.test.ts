import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '@view-transition { navigation: none; }',
      description: 'view-transition is allowed when set to none',
    },
    {
      code: 'button{ transition: color 1s ease; }',
      description: 'simple transition color is allowed',
    },
    {
      code: 'button{ transition: color 1s ease, opacity 1s ease; }',
      description: 'complex transition with color and opacity is allowed',
    },
    {
      code: `
        @media (prefers-reduced-motion: no-preference) {
          .box { transition: transform 0.3s; }
        }
      `,
      description: 'transition inside prefers-reduced-motion media query',
    },
    {
      code: `
        @media (prefers-reduced-motion: no-preference) {
          .box { animation: slide 1s ease; }
        }
      `,
      description: 'animation inside prefers-reduced-motion media query',
    },
    {
      code: `
        @media not (prefers-reduced-motion: reduce) {
          .box { animation: rotate 10s ease; }
        }
      `,
      description:
        'animation inside not (prefers-reduced-motion: reduce) media query',
    },
    {
      code: `
        @media not (prefers-reduced-motion: reduce) {
          .box { animation: rotate 10s ease; }
        }
      `,
      description:
        'animation inside not (prefers-reduced-motion: reduce) media query',
    },
    {
      code: 'button { transition: color 1s ease; }',
      description: 'transition color is allowed',
    },
    {
      code: '.box { transition: transform 0s; }',
      description: 'instant transition (0s)',
    },
    {
      code: '.box { transition: none; }',
      description: 'no transition',
    },
    {
      code: '.box { animation: none; }',
      description: 'no animation',
    },
    {
      code: '.box { animation-duration: 0s; }',
      description: 'zero animation duration',
    },
    {
      code: '.box { transition-duration: 0ms; }',
      description: 'zero transition duration in milliseconds',
    },
    {
      code: '.box { color: blue; }',
      description: 'no animation or transition properties',
    },
    {
      code: `
        @media (prefers-reduced-motion: no-preference) {
          @media (min-width: 768px) {
            .box { transition: transform 0.3s; }
          }
        }
      `,
      description: 'nested media queries with prefers-reduced-motion',
    },
    {
      code: '.box { transition: all 0s ease; }',
      description: 'transition shorthand with 0s duration',
    },
    {
      code: '.box { transition: color 0s, opacity 0s; }',
      description: 'multiple transitions with all 0s durations',
    },
    {
      code: '.box { animation-name: fadeIn; }',
      description: 'animation-name alone (no duration specified)',
    },
    {
      code: '.box { transition-property: opacity; }',
      description: 'transition-property alone (no duration specified)',
    },
    {
      code: '.box { animation-timing-function: ease; }',
      description: 'animation-timing-function alone (no duration specified)',
    },
    {
      code: '.box { transition-timing-function: ease-in-out; }',
      description: 'transition-timing-function alone (no duration specified)',
    },
    {
      code: '.box { transition-delay: 1s; }',
      description: 'transition-delay alone (no duration that creates motion)',
    },
    {
      code: '.box { animation-delay: 0.5s; }',
      description: 'animation-delay alone (no duration that creates motion)',
    },
    {
      code: `
        @media (prefers-reduced-motion: no-preference) {
          .parent {
            .child {
              transition: transform 0.3s;
            }
          }
        }
      `,
      description: 'nested selector inside prefers-reduced-motion',
    },
    {
      code: `
        @media not (prefers-reduced-motion: reduce) {
          .parent {
            .child {
              transition: transform 0.3s;
            }
          }
        }
      `,
      description:
        'nested selector inside not (prefers-reduced-motion: reduce)',
    },
    {
      code: `
        @media (prefers-reduced-motion: reduce) {
          .box { transition: none; }
        }
      `,
      description:
        'transition: none inside prefers-reduced-motion: reduce (removing motion)',
    },
    {
      code: `
        @media (prefers-reduced-motion: reduce) {
          .box { animation: none; }
        }
      `,
      description:
        'animation: none inside prefers-reduced-motion: reduce (removing motion)',
    },
    {
      code: `
        @media (prefers-reduced-motion: reduce) {
          .box { transition-duration: 0s; }
        }
      `,
      description: 'instant duration inside prefers-reduced-motion: reduce',
    },
    {
      code: `
        @media not (prefers-reduced-motion: reduce) {
          .box { transition-duration: 2s; }
        }
      `,
      description: 'non-zero duration outside prefers-reduced-motion: reduce',
    },
    {
      code: `
        @media not (prefers-reduced-motion: reduce) {
          .box { scroll-behavior: smooth; }
        }
      `,
      description:
        'scroll behavior smooth outside prefers-reduced-motion: reduce',
    },
    {
      code: `
        @media not (prefers-reduced-motion: reduce) {
          .box { background-attachment: fixed; }
        }
      `,
      description:
        'background attachment fixed outside prefers-reduced-motion: reduce',
    },
    {
      code: `
        @media not (prefers-reduced-motion: reduce) {
          .box { background: url(fixed.jpg) fixed, linear-gradient(#000, #fff); }
        }
      `,
      description:
        'multiple background shorthand values with fixed attachment outside prefers-reduced-motion: reduce',
    },
    {
      code: '.box { transition: color 1s, opacity 0.5s, background-color 2s; }',
      description: 'multiple safe transitions',
    },
  ],

  reject: [
    {
      code: '.box { transition: «0.3s»; }',
      description:
        'transition: with only a duration set should fail as it applies to all properties',
      message: messages.transition('all'),
    },
    {
      code: '.box { transition: «all» 0.3s; }',
      description: 'transition: all is motion-causing',
      message: messages.transition('all'),
    },
    {
      code: '.box { transition: «transform» 0.3s, «width» 0.5s; }',
      description: 'mixed safe and unsafe transitions',
      warnings: [
        { message: messages.transition('transform') },
        { message: messages.transition('width') },
      ],
    },
    {
      code: '.box { transition: .5s «transform»; }',
      description: 'transition with decimal duration without leading zero',
      message: messages.transition('transform'),
    },
    {
      code: 'div { transition: «all» 0.3s ease; }',
      description: 'transition without prefers-reduced-motion',
      message: messages.transition('all'),
    },
    {
      code: 'div { scroll-behavior: «smooth»; }',
      description: 'scroll behavior smooth without prefers-reduced-motion',
      message: messages.scrollBehavior,
    },
    {
      code: 'div { background-attachment: «fixed»; }',
      description: 'background attachment fixed without prefers-reduced-motion',
      message: messages.backgroundAttachment,
    },
    {
      code: 'div { background: url(fixed.jpg) «fixed», linear-gradient(#000, #fff); }',
      description:
        'multiple background shorthand values with fixed attachment without prefers-reduced-motion',
      message: messages.backgroundAttachment,
    },
    {
      code: '@view-transition { navigation: «auto»; }',
      description: 'view-transition without prefers-reduced-motion',
      message: messages.viewTransition,
    },
    {
      code: 'body { view-transition-name: «slide»; }',
      description: 'view-transition-name without prefers-reduced-motion',
      message: messages.viewTransition,
    },
    {
      code: '.box { transition: «transform» 0.3s; }',
      description: 'transition without prefers-reduced-motion',
      message: messages.transition('transform'),
    },
    {
      code: '.box { animation: «slide 1s ease»; }',
      description: 'animation without prefers-reduced-motion',
      message: messages.animation,
    },
    {
      code: '.box { animation-duration: «0.5s»; }',
      description: 'animation-duration without prefers-reduced-motion',
      message: messages.animationDuration,
    },
    {
      code: `
        @media (min-width: 768px) {
          .box { transition: «transform» 0.3s; }
        }
      `,
      description: 'transition in media query without prefers-reduced-motion',
      message: messages.transition('transform'),
    },
    {
      code: '.box { animation: «slide 1s», «fade 0.5s»; }',
      description: 'multiple animations without prefers-reduced-motion',
      warnings: [
        { message: messages.animation },
        { message: messages.animation },
      ],
    },
    {
      code: `
        .parent {
          .child {
            transition: «transform» 0.3s, color 0.3s ease, «scale» 0.3s ease;
          }
        }
      `,
      description: 'nested selector without prefers-reduced-motion',
      warnings: [
        { message: messages.transition('transform') },
        { message: messages.transition('scale') },
      ],
    },
    {
      code: `
        @media (prefers-reduced-motion: reduce) {
          .box { transition: «all» 10s ease; }
        }
      `,
      description:
        'transition with duration inside prefers-reduced-motion: reduce (anti-pattern)',
      message: messages.transition('all'),
    },
    {
      code: `
        @media (prefers-reduced-motion: reduce) {
          .box { animation: «slide 2s ease»; }
        }
      `,
      description:
        'animation with duration inside prefers-reduced-motion: reduce (anti-pattern)',
      message: messages.animation,
    },
    {
      code: `
        @media (prefers-reduced-motion: reduce) {
          .box { animation-duration: «1s»; }
        }
      `,
      description:
        'animation-duration inside prefers-reduced-motion: reduce (anti-pattern)',
      message: messages.animationDuration,
    },
    {
      code: `
      @media not (prefers-reduced-motion: no-preference) {
        .animated { animation: «slide-in 1s ease-in-out»; }
      }
    `,
      description:
        'animation inside not (prefers-reduced-motion: no-preference) - equivalent to reduce (anti-pattern)',
      message: messages.animation,
    },
    {
      code: `
      @media not (prefers-reduced-motion: no-preference) {
        .animated { transition: «transform» 0.5s; }
      }
    `,
      description:
        'transition inside not (prefers-reduced-motion: no-preference) - equivalent to reduce (anti-pattern)',
      message: messages.transition('transform'),
    },
  ],
});

/* Conditions are evaluated, not matched as text */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '@media not all and (prefers-reduced-motion: reduce) { .a { animation: slide 1s; } }',
      description:
        'not all and (prefers-reduced-motion: reduce) is no-preference',
    },
    {
      code: '@media (PREFERS-REDUCED-MOTION: NO-PREFERENCE) { .a { animation: slide 1s; } }',
      description: 'feature names and values in any letter case',
    },
    {
      code: '@media (prefers-reduced-motion: no-preference) and (min-width: 40em) { .a { animation: slide 1s; } }',
      description: 'a guard combined with another condition',
    },
    {
      code: '@media (min-width: 40em) { @media (prefers-reduced-motion: no-preference) { .a { animation: slide 1s; } } }',
      description: 'a guard nested inside another @media',
    },
    {
      code: '@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) { .a { animation: slide 1s; } } }',
      description: 'a guard outside an @supports',
    },
    {
      code: '.a { @media (prefers-reduced-motion: no-preference) { animation: slide 1s; } }',
      description: 'a guard nested inside the rule',
    },
    {
      code: '@media (prefers-reduced-motion: no-preference) and (prefers-reduced-motion: reduce) { .a { animation: slide 1s; } }',
      description: 'a condition that can never apply',
    },
    {
      code: '@include motion-safe { .a { animation: slide 1s; } }',
      description: 'an unknown at-rule may supply the guard',
    },
    {
      code: '@media (--motion-ok) { .a { animation: slide 1s; } }',
      description: 'a custom media query may supply the guard',
    },
  ],

  reject: [
    {
      code: '@media (prefers-reduced-motion) { .a { animation: «slide 1s»; } }',
      description: 'the boolean form means reduce',
      message: messages.animation,
    },
    {
      code: '@media (prefers-reduced-motion: no-preference), print { .a { animation: «slide 1s»; } }',
      description: 'a query list where one query has no guard',
      message: messages.animation,
    },
    {
      code: '@media (prefers-reduced-motion: no-preference) or (min-width: 40em) { .a { animation: «slide 1s»; } }',
      description: 'a guard that another condition can stand in for',
      message: messages.animation,
    },
    {
      code: '@supports (animation-timeline: view()) { .a { animation: «slide 1s»; } }',
      description: 'an @supports alone is not a guard',
      message: messages.animation,
    },
    {
      code: '@VIEW-TRANSITION { navigation: «auto»; }',
      description: '@view-transition in any letter case',
      message: messages.viewTransition,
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
      code: '.p { transition: transform 0s 1s; }',
      description: 'a delay without a duration',
    },
    {
      code: '.p { transition: opacity 1s cubic-bezier(0.4, 0, 0.2, 1); }',
      description: 'commas inside an easing function',
    },
    {
      code: '.p { transition: cubic-bezier(0.4, 0, 0.2, 1) 1s opacity; }',
      description: 'an easing function first',
    },
    {
      code: '.p { transition: opacity 1s linear(0, 0.5 20%, 1); }',
      description: 'a linear() easing',
    },
    {
      code: '.p { transition: display 1s allow-discrete, overlay 1s allow-discrete, visibility 1s, content-visibility 1s; }',
      description: 'discrete properties, which switch without moving',
    },
    {
      code: '.p { transition: none 1s; }',
      description: 'a transition of no property',
    },
    {
      code: '.p { transition: border-inline-color 1s, border-block-start-color 1s, caret-color 1s; }',
      description: 'any color property, logical ones included',
    },
    {
      code: '.p { transition: -webkit-backdrop-filter 1s; }',
      description: 'a prefixed safe property',
    },
    {
      code: '.p { transition: --angle 1s; }',
      description: 'a custom property, which may drive anything',
    },
    {
      code: '.p { transition: var(--transition); }',
      description: 'an unknown transition',
    },
    {
      code: '.p { transition: var(--property) 1s; }',
      description: 'an unknown property',
    },
    {
      code: '.p { transition: 1s var(--rest); }',
      description: 'an unknown part, which may name a property',
    },
    {
      code: '.p { transition: transform var(--duration, 1s); }',
      description: 'an unknown duration',
    },
    {
      code: '.p { transition: transform var(--duration) 1s; }',
      description: 'a time that may be the delay after an unknown duration',
    },
    {
      code: '.p { transition: transform calc(1s * 0); }',
      description: 'a calculated duration',
    },
    {
      code: '.p { transition: inherit; }',
      description: 'a CSS-wide keyword',
    },
    {
      code: '.p { animation: slide 0s 1s; }',
      description: 'a delayed animation without a duration',
    },
    {
      code: '.p { animation: slide1s; }',
      description: 'a name that ends like a duration',
    },
    {
      code: '.p { animation: fade-2s 0s; }',
      description: 'a name with a duration in it',
    },
    {
      code: '.p { animation: var(--animation); }',
      description: 'an unknown animation',
    },
    {
      code: '.p { animation-duration: var(--duration); }',
      description: 'an unknown animation duration',
    },
    {
      code: '.p { animation-duration: auto; }',
      description: 'an automatic duration',
    },
    {
      code: '.p { background: var(--fixed); }',
      description: 'a custom property named after the keyword',
    },
    {
      code: '.p { background: url("fixed.png"); }',
      description: 'the keyword in a string',
    },
    {
      code: '.p { background: image-set(url(fixed.png) 1x); }',
      description: 'the keyword in a nested URL',
    },
    {
      code: '.p { background: url(a.png) /* fixed */; }',
      description: 'the keyword in a comment',
    },
    {
      code: '.p { --transition: transform 1s; }',
      description: 'a custom property that holds a transition',
    },
    {
      code: '.p { scroll-behavior: auto; }',
      description: 'automatic scrolling',
    },
    {
      code: '.p { view-transition-name: var(--name); }',
      description: 'an unknown view transition name',
    },
    {
      code: '.p { view-transition-name: initial; }',
      description: 'a view transition name reset to none',
    },
    {
      code: '.p { navigation: auto; }',
      description: 'navigation outside @view-transition',
    },
  ],

  reject: [
    {
      code: '.a { transition: «transform» 1s 0s; }',
      description: 'a duration without a delay',
      message: messages.transition('transform'),
    },
    {
      code: '.a { transition: «transform» 1.5e3ms; }',
      description: 'a duration in scientific notation',
      message: messages.transition('transform'),
    },
    {
      code: '.a { transition: cubic-bezier(0.4, 0, 0.2, 1) 1s «width»; }',
      description: 'an easing function before the property',
      message: messages.transition('width'),
    },
    {
      code: '.a { transition: «1s cubic-bezier(0.4, 0, 0.2, 1)»; }',
      description: 'every property, with an easing function',
      message: messages.transition('all'),
    },
    {
      code: '.a { transition: allow-discrete 1s «translate»; }',
      description: 'a behavior before the property',
      message: messages.transition('translate'),
    },
    {
      code: '.a { transition: «transform» 1s var(--easing); }',
      description: 'an unknown part after what is certain',
      message: messages.transition('transform'),
    },
    {
      code: '.a { transition: var(--transition), «left» 1s; }',
      description: 'a known transition beside an unknown one',
      message: messages.transition('left'),
    },
    {
      code: '.a { transition: «-webkit-transform» 1s; }',
      description: 'a prefixed property',
      message: messages.transition('-webkit-transform'),
    },
    {
      code: '.a { transition: «background-colors» 1s; }',
      description: 'a longer name than a safe property',
      message: messages.transition('background-colors'),
    },
    {
      code: '.a { animation: fade 0s, «slide 1s ease-in-out»; }',
      description: 'only the animation with a duration',
      message: messages.animation,
    },
    {
      code: '.a { animation-duration: 0s, «200ms»; }',
      description: 'only the positive duration',
      message: messages.animationDuration,
    },
    {
      code: '.a { background: url(a.png) no-repeat, url(b.png) «fixed» center; }',
      description: 'the layer that is fixed',
      message: messages.backgroundAttachment,
    },
    {
      code: '.a { background-attachment: scroll, «fixed»; }',
      description: 'the layer that is fixed, in the longhand',
      message: messages.backgroundAttachment,
    },
    {
      code: '.a { view-transition-name: «match-element»; }',
      description: 'a generated view transition name',
      message: messages.viewTransition,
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
      code: '.p { transition: $transition; }',
      description: 'an SCSS variable',
    },
    {
      code: '.p { transition: $property 1s; }',
      description: 'an SCSS property',
    },
    {
      code: '.p { transition: transform $duration; }',
      description: 'an SCSS duration',
    },
    {
      code: '.p { transition: transform 1s * $speed; }',
      description: 'a duration SCSS calculates',
    },
    {
      code: '.p { animation: @animation; }',
      description: 'a Less variable',
    },
    {
      code: '.p { view-transition-name: $name; }',
      description: 'an SCSS view transition name',
    },
  ],

  reject: [
    {
      code: '.a { transition: «transform» 1s $easing; }',
      description: 'an SCSS easing after what is certain',
      message: messages.transition('transform'),
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.box { transition: 0.3s; }',
    message: messages.transition('all'),
  },
  ruleName: name,
});

testNesting({
  accept: {
    body: 'transition: all 0.3s',
    selector: '.box',
    wrap: '@media (prefers-reduced-motion: no-preference)',
  },
  reject: { body: 'transition: all 0.3s', selector: '.box' },
  ruleName: name,
});
