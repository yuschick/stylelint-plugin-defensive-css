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
      code: '.m1 { transition: «0.3s»; }',
      description:
        'transition: with only a duration set should fail as it applies to all properties',
      message: messages.transition('all'),
    },
    {
      code: '.m2 { transition: «all» 0.3s; }',
      description: 'transition: all is motion-causing',
      message: messages.transition('all'),
    },
    {
      code: '.m3 { transition: «transform» 0.3s, «width» 0.5s; }',
      description: 'mixed safe and unsafe transitions',
      warnings: [
        { message: messages.transition('transform') },
        { message: messages.transition('width') },
      ],
    },
    {
      code: '.m4 { transition: .5s «transform»; }',
      description: 'transition with decimal duration without leading zero',
      message: messages.transition('transform'),
    },
    {
      code: '.m5 { transition: «all» 0.3s ease; }',
      description: 'transition without prefers-reduced-motion',
      message: messages.transition('all'),
    },
    {
      code: '.m6 { scroll-behavior: «smooth»; }',
      description: 'scroll behavior smooth without prefers-reduced-motion',
      message: messages.scrollBehavior,
    },
    {
      code: '.m7 { background-attachment: «fixed»; }',
      description: 'background attachment fixed without prefers-reduced-motion',
      message: messages.backgroundAttachment,
    },
    {
      code: '.m8 { background: url(fixed.jpg) «fixed», linear-gradient(#000, #fff); }',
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
      code: '.m10 { view-transition-name: «slide»; }',
      description: 'view-transition-name without prefers-reduced-motion',
      message: messages.viewTransition,
    },
    {
      code: '.m11 { transition: «transform» 0.3s; }',
      description: 'transition without prefers-reduced-motion',
      message: messages.transition('transform'),
    },
    {
      code: '.m12 { animation: «slide 1s ease»; }',
      description: 'animation without prefers-reduced-motion',
      message: messages.animation,
    },
    {
      code: '.m13 { animation-duration: «0.5s»; }',
      description: 'animation-duration without prefers-reduced-motion',
      message: messages.animationDuration,
    },
    {
      code: `
        @media (min-width: 768px) {
          .m14 { transition: «transform» 0.3s; }
        }
      `,
      description: 'transition in media query without prefers-reduced-motion',
      message: messages.transition('transform'),
    },
    {
      code: '.m15 { animation: «slide 1s», «fade 0.5s»; }',
      description: 'multiple animations without prefers-reduced-motion',
      warnings: [
        { message: messages.animation },
        { message: messages.animation },
      ],
    },
    {
      code: `
        .parent {
          .m16 {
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
          .m17 { transition: «all» 10s ease; }
        }
      `,
      description:
        'transition with duration inside prefers-reduced-motion: reduce (anti-pattern)',
      message: messages.transition('all'),
    },
    {
      code: `
        @media (prefers-reduced-motion: reduce) {
          .m18 { animation: «slide 2s ease»; }
        }
      `,
      description:
        'animation with duration inside prefers-reduced-motion: reduce (anti-pattern)',
      message: messages.animation,
    },
    {
      code: `
        @media (prefers-reduced-motion: reduce) {
          .m19 { animation-duration: «1s»; }
        }
      `,
      description:
        'animation-duration inside prefers-reduced-motion: reduce (anti-pattern)',
      message: messages.animationDuration,
    },
    {
      code: `
      @media not (prefers-reduced-motion: no-preference) {
        .m20 { animation: «slide-in 1s ease-in-out»; }
      }
    `,
      description:
        'animation inside not (prefers-reduced-motion: no-preference) - equivalent to reduce (anti-pattern)',
      message: messages.animation,
    },
    {
      code: `
      @media not (prefers-reduced-motion: no-preference) {
        .m21 { transition: «transform» 0.5s; }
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
      code: '@media (prefers-reduced-motion) { .m22 { animation: «slide 1s»; } }',
      description: 'the boolean form means reduce',
      message: messages.animation,
    },
    {
      code: '@media (prefers-reduced-motion: no-preference), print { .m23 { animation: «slide 1s»; } }',
      description: 'a query list where one query has no guard',
      message: messages.animation,
    },
    {
      code: '@media (prefers-reduced-motion: no-preference) or (min-width: 40em) { .m24 { animation: «slide 1s»; } }',
      description: 'a guard that another condition can stand in for',
      message: messages.animation,
    },
    {
      code: '@supports (animation-timeline: view()) { .m25 { animation: «slide 1s»; } }',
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
      code: '.p { transition: border-style 1s, border-inline-start-style 1s allow-discrete, outline-style 1s, column-rule-style 1s, text-decoration-style 1s; }',
      description: 'line styles, which switch without moving',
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
      code: '.m27 { transition: «transform» 1s 0s; }',
      description: 'a duration without a delay',
      message: messages.transition('transform'),
    },
    {
      code: '.m28 { transition: «transform» 1.5e3ms; }',
      description: 'a duration in scientific notation',
      message: messages.transition('transform'),
    },
    {
      code: '.m29 { transition: cubic-bezier(0.4, 0, 0.2, 1) 1s «width»; }',
      description: 'an easing function before the property',
      message: messages.transition('width'),
    },
    {
      code: '.m30 { transition: «1s cubic-bezier(0.4, 0, 0.2, 1)»; }',
      description: 'every property, with an easing function',
      message: messages.transition('all'),
    },
    {
      code: '.m31 { transition: allow-discrete 1s «translate»; }',
      description: 'a behavior before the property',
      message: messages.transition('translate'),
    },
    {
      code: '.m32 { transition: «transform» 1s var(--easing); }',
      description: 'an unknown part after what is certain',
      message: messages.transition('transform'),
    },
    {
      code: '.m33 { transition: var(--transition), «left» 1s; }',
      description: 'a known transition beside an unknown one',
      message: messages.transition('left'),
    },
    {
      code: '.m34 { transition: «-webkit-transform» 1s; }',
      description: 'a prefixed property',
      message: messages.transition('-webkit-transform'),
    },
    {
      code: '.m35 { transition: «background-colors» 1s; }',
      description: 'a longer name than a safe property',
      message: messages.transition('background-colors'),
    },
    {
      code: '.m36 { animation: fade 0s, «slide 1s ease-in-out»; }',
      description: 'only the animation with a duration',
      message: messages.animation,
    },
    {
      code: '.m37 { animation-duration: 0s, «200ms»; }',
      description: 'only the positive duration',
      message: messages.animationDuration,
    },
    {
      code: '.m38 { background: url(a.png) no-repeat, url(b.png) «fixed» center; }',
      description: 'the layer that is fixed',
      message: messages.backgroundAttachment,
    },
    {
      code: '.m39 { background-attachment: scroll, «fixed»; }',
      description: 'the layer that is fixed, in the longhand',
      message: messages.backgroundAttachment,
    },
    {
      code: '.m40 { view-transition-name: «match-element»; }',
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
      code: '.m41 { transition: «transform» 1s $easing; }',
      description: 'an SCSS easing after what is certain',
      message: messages.transition('transform'),
    },
  ],
});

/* Motion can also be turned off for reduced motion */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.p { transition: transform 1s; @media (prefers-reduced-motion: reduce) { transition: none; } }',
      description: 'a transition turned off in the same rule',
    },
    {
      code: '.p { transition: transform 1s; } @media (prefers-reduced-motion: reduce) { .p { transition: none; } }',
      description: 'a transition turned off in a later rule',
    },
    {
      code: '.p { .q { transition: transform 1s; } } @media (prefers-reduced-motion) { .p .q { transition: none; } }',
      description: 'a nested rule turned off by its flat selector',
    },
    {
      code: '.p, .q { transition: transform 1s; } @media (prefers-reduced-motion: reduce) { .q, .p { transition: none; } }',
      description: 'every selector of a list turned off',
    },
    {
      code: '.p { transition: transform 1s; @media not (prefers-reduced-motion: no-preference) { transition: opacity 1s; } }',
      description: 'a transition replaced by one that moves nothing',
    },
    {
      code: '.p { transition: transform 1s; @media (prefers-reduced-motion: reduce) { transition-duration: 0.01ms; } }',
      description: 'a duration too short to see',
    },
    {
      code: '.p { transition: transform 1s; @media (prefers-reduced-motion: reduce) { transition-property: opacity; } }',
      description: 'a property that moves nothing',
    },
    {
      code: '.p { transition: transform 1s; @media (prefers-reduced-motion: reduce) { transition: var(--transition); } }',
      description: 'a transition replaced by an unknown one',
    },
    {
      code: '.p { animation: slide 1s; @media (prefers-reduced-motion: reduce) { animation: none; } }',
      description: 'an animation turned off',
    },
    {
      code: '.p { animation: slide 1s; @media (prefers-reduced-motion: reduce) { animation-name: none; } }',
      description: 'an animation turned off by its name',
    },
    {
      code: '.p { animation-duration: 1s; @media (prefers-reduced-motion: reduce) { animation-duration: 1ms; } }',
      description: 'an animation duration too short to see',
    },
    {
      code: '.p { animation: slide 1s; @media (prefers-reduced-motion: reduce) { animation-play-state: paused; } }',
      description: 'a paused animation',
    },
    {
      code: '.p { background: url(a.png) fixed; @media (prefers-reduced-motion: reduce) { background-attachment: scroll; } }',
      description: 'a fixed background turned off by the longhand',
    },
    {
      code: 'html { scroll-behavior: smooth; } @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }',
      description: 'smooth scrolling turned off',
    },
    {
      code: '.p { view-transition-name: card; @media (prefers-reduced-motion: reduce) { view-transition-name: none; } }',
      description: 'a view transition name turned off',
    },
    {
      code: '@view-transition { navigation: auto; } @media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }',
      description: 'view transitions turned off',
    },
    {
      code: '.p:before { transition: transform 1s; } .q::after { transition: transform 1s; } @media (prefers-reduced-motion: reduce) { .p::before { transition: none; } .q:AFTER { transition: none; } }',
      description:
        'a pseudo-element turned off with the other spelling of its colons',
    },
    {
      code: '.p::first-line { transition: transform 1s; } @media (prefers-reduced-motion: reduce) { *:first-line { transition: none !important; } }',
      description: 'an `!important` reset of a legacy `:first-line`',
    },
    {
      code: '@media (prefers-reduced-motion: reduce) { *, *::before, ::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } } .p { transition: transform 1s; scroll-behavior: smooth; } .p:hover { animation: slide 1s; } .p::before { transition: transform 1s; } .p:after { transition: transform 1s; }',
      description: 'an `!important` reset of every element, before or after',
    },
    {
      code: '.p { transition: transform 1s; @media (min-width: 40em) { @media (prefers-reduced-motion: reduce) { transition: none; } } @media (prefers-reduced-motion: reduce) and (width < 40em) { transition: none; } }',
      description: 'conditions that may cover every case together',
    },
    {
      code: '.p { animation: slide 1s; } @media (prefers-reduced-motion: reduce) { .p { display: none; } }',
      description: 'a hidden element',
    },
    {
      code: '@media (prefers-reduced-motion: reduce) { .p { display: none; } } .p { transition: transform 1s; }',
      description: 'an element hidden before its transition is set',
    },
    {
      code: '.p { display: flex; } .p:before { animation-duration: 1s; } @media (prefers-reduced-motion: reduce) { .p { display: none; } }',
      description: 'a pseudo-element of a hidden element',
    },
    {
      code: '@keyframes move { to { scale: 2; } } .p { animation: move linear; animation-timeline: view(); @media (prefers-reduced-motion: reduce) { display: none; } }',
      description: 'a scroll-driven animation of a hidden element',
    },
  ],

  reject: [
    {
      code: '@media (prefers-reduced-motion: reduce) { .a { transition: none; } } .a { transition: «transform» 1s; }',
      description: 'a transition turned off before it is set',
      message: messages.transition('transform'),
    },
    {
      code: '.k { display: none; animation: «slide 1s»; } .k.open { display: block; }',
      description: 'an element that is hidden until something shows it',
      message: messages.animation,
    },
    {
      code: '.l { animation: «slide 1s»; } @media (prefers-reduced-motion: reduce) { .l { display: none; } } .l { display: block; }',
      description: 'a hidden element that a later declaration shows',
      message: messages.animation,
    },
    {
      code: '.m { animation: «slide 1s»; @media (prefers-reduced-motion: reduce) and (min-width: 40em) { display: none; } }',
      description: 'an element hidden under a narrower condition',
      message: messages.animation,
    },
    {
      code: '.n { animation: «slide 1s»; } @media (prefers-reduced-motion: reduce) { .n { display: block; } .n::before { display: none; } }',
      description: 'an element whose pseudo-element is hidden',
      message: messages.animation,
    },
    {
      code: '.b { transition: «transform» 1s !important; @media (prefers-reduced-motion: reduce) { transition: none; } }',
      description: 'an `!important` transition the other can’t override',
      message: messages.transition('transform'),
    },
    {
      code: '.c, .d { transition: «transform» 1s; } @media (prefers-reduced-motion: reduce) { .c { transition: none; } }',
      description: 'one selector of a list left on',
      message: messages.transition('transform'),
    },
    {
      code: '.e { transition: «transform» 1s; } @media (prefers-reduced-motion: reduce) { .e:hover { transition: none; } }',
      description: 'a transition turned off for another selector',
      message: messages.transition('transform'),
    },
    {
      code: '.f { transition: «transform» 1s; @media (prefers-reduced-motion: reduce) and (min-width: 40em) { transition: none; } }',
      description: 'a transition turned off under a narrower condition',
      message: messages.transition('transform'),
    },
    {
      code: '.g { transition: «transform» 1s; @media (prefers-reduced-motion: no-preference) { transition: none; } }',
      description: 'a transition turned off for the wrong preference',
      message: messages.transition('transform'),
    },
    {
      code: '.h { transition: transform 1s; @media (prefers-reduced-motion: reduce) { transition: «transform» 0.1s; } }',
      description: 'a shorter transition for reduced motion',
      message: messages.transition('transform'),
    },
    {
      code: '.i { animation: «slide 1s»; @media (prefers-reduced-motion: reduce) { animation-name: fade; } }',
      description: 'an animation that only changes its name',
      message: messages.animation,
    },
    {
      code: '.j { animation: «slide 1s»; @media (prefers-reduced-motion: reduce) { transition: none; } }',
      description: 'only the transition turned off',
      message: messages.animation,
    },
  ],
});

/* A reset applies to the whole file, so these are apart from the cases above */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  reject: [
    {
      code: '.k { transition: «transform» 1s !important; } @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }',
      description: 'an `!important` transition a reset can’t override',
      message: messages.transition('transform'),
    },
    {
      code: '.l { scroll-behavior: «smooth»; } @media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto; } }',
      description: 'a reset without `!important`, which any selector overrides',
      message: messages.scrollBehavior,
    },
    {
      code: '.m::before { animation: «slide 1s»; } @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }',
      description: 'a reset that leaves out pseudo-elements',
      message: messages.animation,
    },
  ],
});

/* The longhands of `transition` are judged together */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.p { transition-duration: 1s; }',
      description: 'a duration whose property is set elsewhere',
    },
    {
      code: '.p { transition-property: transform; }',
      description: 'a property without a duration',
    },
    {
      code: '.p { transition-property: transform; } .q { transition-duration: 1s; }',
      description: 'a property and a duration of different elements',
    },
    {
      code: '.p { transition-property: opacity, color; transition-duration: 1s; }',
      description: 'properties that move nothing',
    },
    {
      code: '.p { transition-property: transform, opacity; transition-duration: 0s, 1s; }',
      description: 'a duration for only the safe property',
    },
    {
      code: '.p { transition-property: transform; transition-duration: var(--duration); }',
      description: 'an unknown duration',
    },
    {
      code: '.p { transition-property: var(--property), transform; transition-duration: 1s, 0s; }',
      description: 'an unknown property, which may shift the durations',
    },
    {
      code: '.p { transition-property: inherit; transition-duration: 1s; }',
      description: 'a property taken from the parent',
    },
    {
      code: '.p { transition-property: transform; transition: opacity 1s; }',
      description: 'a property the later shorthand resets',
    },
    {
      code: '.p { transition-property: transform; @media (prefers-reduced-motion: no-preference) { transition-duration: 1s; } }',
      description: 'a guarded duration',
    },
    {
      code: '.p { transition-property: transform; transition-duration: 1s; @media (prefers-reduced-motion: reduce) { transition: none; } }',
      description: 'longhands turned off by the shorthand',
    },
    {
      code: '.p { @media (width < 30em) { transition-property: transform; } @media (width > 60em) { transition-duration: 1s; } }',
      description: 'conditions that may never apply together',
    },
  ],

  reject: [
    {
      code: '.a { transition-property: «transform»; transition-duration: 1s; }',
      description: 'a property and a duration',
      message: messages.transition('transform'),
    },
    {
      code: '.b { transition-duration: 300ms; transition-property: opacity, «left», «all»; }',
      description: 'a duration first, which applies to every property',
      warnings: [
        { message: messages.transition('left') },
        { message: messages.transition('all') },
      ],
    },
    {
      code: '.c { transition-property: opacity, «top», color, «width»; transition-duration: 0s, 1s; }',
      description: 'durations that repeat for the remaining properties',
      warnings: [
        { message: messages.transition('top') },
        { message: messages.transition('width') },
      ],
    },
    {
      code: '.d { transition-property: «transform»; } .d { transition-duration: 1s; }',
      description: 'longhands in two rules for the same selector',
      message: messages.transition('transform'),
    },
    {
      code: '.e { transition-property: «transform»; @media (min-width: 40em) { transition-duration: 1s; } }',
      description: 'a duration under a narrower condition',
      message: messages.transition('transform'),
    },
    {
      code: '.f { transition: opacity 1s; transition-property: «transform»; }',
      description: 'a property that takes the shorthand’s duration',
      message: messages.transition('transform'),
    },
    {
      code: '.g { transition: «transform» 0s; transition-duration: 1s; }',
      description: 'a shorthand whose duration a longhand sets',
      message: messages.transition('transform'),
    },
    {
      code: '.h { transition-property: var(--property), «transform»; transition-duration: 1s; }',
      description: 'one duration, which applies beside an unknown property',
      message: messages.transition('transform'),
    },
  ],
});

/* Scroll-driven animations, which need no duration */
const keyframes =
  '@keyframes move { to { translate: 0 1rem; } } @keyframes fade { from { opacity: 0; } }';

testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: `${keyframes} a { animation: fade linear; animation-timeline: view(); }`,
      description: 'a scroll-driven fade',
    },
    {
      code: `${keyframes} a { animation: missing linear; animation-timeline: view(); }`,
      description: 'keyframes in another file',
    },
    {
      code: `${keyframes} a { animation: move linear; }`,
      description: 'an animation without a duration or a timeline',
    },
    {
      code: `${keyframes} a { animation-timeline: view(); }`,
      description: 'a timeline without an animation',
    },
    {
      code: `${keyframes} a { animation-timeline: view(); animation: move linear; }`,
      description: 'a timeline the later shorthand resets',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: auto; }`,
      description: 'the default timeline',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: none; }`,
      description: 'no timeline',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: var(--timeline); }`,
      description: 'an unknown timeline',
    },
    {
      code: `${keyframes} a { animation: move 0s linear; animation-timeline: view(); }`,
      description: 'a duration of zero',
    },
    {
      code: `${keyframes} a { animation: move var(--duration); animation-timeline: view(); }`,
      description: 'an unknown duration, which may be zero',
    },
    {
      code: `${keyframes} a { animation: move, fade; animation-timeline: auto, view(); }`,
      description: 'a timeline that plays only the fade',
    },
    {
      code: `${keyframes} a { animation: move, var(--more); animation-timeline: view(), scroll(); }`,
      description: 'an unknown animation, which may shift the timelines',
    },
    {
      code: `${keyframes} @media (prefers-reduced-motion: no-preference) { a { animation: move linear; animation-timeline: view(); } }`,
      description: 'a guarded scroll-driven animation',
    },
    {
      code: `${keyframes} a { animation: move linear; @media (prefers-reduced-motion: no-preference) { animation-timeline: view(); } }`,
      description: 'a guarded timeline',
    },
    {
      code: `${keyframes} a { animation-timeline: view(); @media (prefers-reduced-motion: no-preference) { animation-name: move; } }`,
      description: 'a guarded animation name',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: view(); @media (prefers-reduced-motion: reduce) { animation: none; } }`,
      description: 'a scroll-driven animation turned off',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: view(); @media (prefers-reduced-motion: reduce) { animation-timeline: auto; } }`,
      description: 'a timeline turned off',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: view(); @media (prefers-reduced-motion: reduce) { animation-duration: 0s; } }`,
      description: 'a scroll-driven animation turned off by a duration of zero',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: view(); @media (prefers-reduced-motion: reduce) { animation-play-state: paused; } }`,
      description: 'a paused scroll-driven animation',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: view(); @media (prefers-reduced-motion: reduce) { animation-name: fade; } }`,
      description: 'a scroll-driven animation replaced by a fade',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: view(); } @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }`,
      description: 'an `!important` reset of every element',
    },
    {
      code: `${keyframes} a { animation: guarded linear; animation-timeline: view(); } @media (prefers-reduced-motion: no-preference) { @keyframes guarded { to { left: 0; } } }`,
      description: 'guarded keyframes',
    },
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: view(); } @media (prefers-reduced-motion: reduce) { @keyframes move { from { opacity: 0; } } }`,
      description: 'keyframes replaced for reduced motion',
    },
    {
      code: `${keyframes} a { animation: hue linear; animation-timeline: view(); } @keyframes hue { from { animation-timing-function: ease; background-color: red; --x: 1; } }`,
      description: 'keyframes that only change color',
    },
  ],

  reject: [
    {
      code: `${keyframes} a { animation: move linear; animation-timeline: «view()»; }`,
      description: 'a scroll-driven animation without a duration',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} b { animation: move linear; animation-timeline: «scroll(root block)»; }`,
      description: 'a scroll() timeline',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} c { animation: move linear; animation-timeline: «--gallery»; }`,
      description: 'a named timeline',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} d { animation-name: move; ANIMATION-TIMELINE: «VIEW()»; }`,
      description: 'an animation-name, in any letter case',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} e { animation: fade, move; animation-timeline: «view()»; }`,
      description: 'a timeline that repeats for the remaining animations',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} f { animation: fade, move; animation-timeline: view(), «scroll()»; }`,
      description: 'only the timeline that moves something',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} g { animation: «move 1s linear»; animation-timeline: view(); }`,
      description: 'a duration, which is reported once',
      warnings: [{ message: messages.animation }],
    },
    {
      code: `${keyframes} h { animation: move 1ms linear; animation-timeline: «view()»; }`,
      description: 'a duration too short to see, which scrolling stretches',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} i { animation: move 1s linear; animation-timeline: «view()»; } @media (prefers-reduced-motion: reduce) { i { animation-duration: 0.01ms; } }`,
      description: 'a reset that stops only an animation over time',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} j { animation: move linear; @supports (animation-timeline: view()) { animation-timeline: «view()»; } }`,
      description: 'a timeline inside @supports',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} k { animation: move linear; animation-timeline: view(); @media (prefers-reduced-motion: reduce) { animation-timeline: «scroll()»; } }`,
      description: 'only the timeline that plays for reduced motion',
      message: messages.scrollAnimation,
    },
    {
      code: `${keyframes} l { animation: grow linear; animation-timeline: «view()»; } @keyframes grow { to { opacity: 1; scale: 2; } }`,
      description: 'keyframes that fade and move',
      message: messages.scrollAnimation,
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
