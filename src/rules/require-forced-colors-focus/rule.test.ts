import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.btn:focus-visible { outline: 2px solid transparent; box-shadow: 0 0 0 2px blue; }',
      description: 'outline: transparent with box-shadow — FCM-safe',
    },
    {
      code: '.btn:focus-visible { outline: 2px solid blue; box-shadow: 0 0 0 4px rgba(0,0,255,0.3); }',
      description: 'visible outline with decorative box-shadow — FCM-safe',
    },
    {
      code: '.btn:focus-visible { outline: 2px solid transparent; }',
      description: 'outline: transparent without box-shadow — FCM-safe',
    },

    {
      code: '.btn:focus-visible { box-shadow: 0 0 0 2px blue; }',
      description:
        'box-shadow without outline removal — default outline remains',
    },
    {
      code: '.btn:focus-visible { color: red; }',
      description: 'focus-visible with no outline or box-shadow declarations',
    },
    {
      code: '.btn:focus { box-shadow: 0 0 0 2px blue; }',
      description: ':focus without outline removal — default outline remains',
    },

    {
      code: '.btn:focus-visible { outline: none; }',
      description:
        'outline removed without box-shadow — no box-shadow indicator to flag',
    },
    {
      code: '.btn:focus-visible { outline: none; border: 2px solid blue; }',
      description:
        'outline removed but border is visible — border survives FCM',
    },

    {
      code: '@media (forced-colors: none) { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'inside forced-colors: none media query — outside FCM',
    },
    {
      code: '@media not (forced-colors: active) { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'inside not (forced-colors: active) — outside FCM',
    },

    {
      code: '.btn { outline: 2px solid transparent; &:focus-visible { outline-color: blue; } }',
      description:
        'nested: parent has transparent outline, focus-visible sets color',
    },
    {
      code: '.btn { outline: 0 solid transparent; &:focus-visible { outline-color: blue; outline-width: 2px; } }',
      description:
        'nested: parent has 0-width outline, focus-visible restores width and color',
    },
    {
      code: '.btn { outline: 2px solid transparent; &:focus-visible { outline-color: blue; box-shadow: 0 0 0 2px blue; } }',
      description:
        'nested: transparent outline with focus-visible color + box-shadow',
    },
    {
      code: '.btn { outline: none; &:focus-visible { outline: 2px solid transparent; box-shadow: 0 0 0 2px blue; } }',
      description:
        'nested: parent removes outline, focus-visible re-applies with transparent',
    },

    {
      code: '.btn:focus-visible { outline: none; outline: 2px solid transparent; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline: none overridden by outline: transparent in same rule',
    },
    {
      code: '.btn:focus-visible { outline: none; outline-style: solid; outline-width: 2px; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline: none overridden by longhand style + width in same rule',
    },

    {
      code: '.btn { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'outline: none with box-shadow outside any focus selector',
    },
    {
      code: '.btn:hover { outline: none; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline: none with box-shadow in :hover — not a focus selector',
    },
    {
      code: '.btn:active { outline: none; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline: none with box-shadow in :active — not a focus selector',
    },
    {
      code: '.btn:focus > .icon { outline: none; box-shadow: 0 0 0 2px blue; }',
      description:
        ':focus > .icon — targets child of focused element, not focus indicator',
    },
    {
      code: '.btn:focus-visible + .sibling { outline: none; box-shadow: 0 0 0 2px blue; }',
      description:
        ':focus-visible + .sibling — targets adjacent sibling, not focus indicator',
    },

    {
      code: '.btn:focus-visible { outline: none; border: 2px solid blue; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline removed but border + box-shadow present — border survives FCM',
    },
    {
      code: '.btn:focus-visible { outline: none; border-width: 2px; border-style: solid; box-shadow: 0 0 0 2px blue; }',
      description: 'outline removed but border long hands present — FCM-safe',
    },
    {
      code: '.btn:focus-visible { outline: none; border-bottom: 2px solid blue; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline removed but border-bottom present — border survives FCM',
    },

    {
      code: '.btn:focus-visible { outline: 0.125rem solid transparent; box-shadow: 0 0 0 2px blue; }',
      description: 'outline with rem width and transparent color — FCM-safe',
    },

    {
      code: '.btn:focus-visible { outline-offset: 2px; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline-offset is not outline removal — default outline remains',
    },

    {
      code: '.btn:focus-visible { outline: none; box-shadow: none; }',
      description:
        'outline and box-shadow both removed — no box-shadow indicator to flag',
    },

    {
      code: '.btn:focus-visible { outline: var(--focus-outline); box-shadow: 0 0 0 2px blue; }',
      description:
        'outline uses var() — cannot resolve statically, benefit of the doubt',
    },
    {
      code: '.btn:focus-visible { outline: inherit; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline: inherit — delegates to cascade, benefit of the doubt',
    },
    {
      code: '.btn:focus-visible { outline: revert; box-shadow: 0 0 0 2px blue; }',
      description:
        'outline: revert — delegates to cascade, benefit of the doubt',
    },

    {
      code: '.a:focus-visible { outline: 2px solid blue; } .b:focus-visible { box-shadow: 0 0 0 2px red; }',
      description:
        'two separate rules — .a has safe outline, .b has box-shadow without outline removal',
    },

    {
      code: '.a { outline: none; } .b:focus-visible { box-shadow: 0 0 0 2px blue; }',
      description:
        'outline removed on unrelated .a should not leak into .b focus rule',
    },

    {
      code: '@media not (forced-colors: active) { .btn { outline: none; &:focus-visible { box-shadow: 0 0 0 2px blue; } } }',
      description: 'nested CSS inside not (forced-colors: active) — safe',
    },
  ],

  reject: [
    {
      code: '.btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline: none with box-shadow in :focus-visible',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline: none with box-shadow in :focus',
      message: messages.rejected('.btn:focus'),
    },
    {
      code: '.btn:focus-visible { outline: 0; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline: 0 with box-shadow in :focus-visible',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '.btn:focus-visible { outline-style: none; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline-style: none with box-shadow',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus-visible { outline-width: 0; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline-width: 0 with box-shadow',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '.btn:focus-visible { outline: 0 solid red; «box-shadow: 0 0 0 2px blue»; }',
      description:
        'outline shorthand with 0 width — invisible even with style and color',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus-visible { outline: 0 none; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline shorthand with 0 width and none style',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn { outline: none; &:focus-visible { «box-shadow: 0 0 0 2px blue»; } }',
      description:
        'nested: parent removes outline, focus-visible uses only box-shadow',
      message: messages.rejected('&:focus-visible'),
    },
    {
      code: '.btn { outline-style: none; &:focus-visible { «box-shadow: 0 0 0 2px blue»; } }',
      description:
        'nested: parent removes outline-style, focus-visible uses only box-shadow',
      message: messages.rejected('&:focus-visible'),
    },

    {
      code: '.btn:focus-visible { outline: 2px solid blue; outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline set then removed — last declaration wins',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus-visible { outline: 2px solid blue; outline-style: none; «box-shadow: 0 0 0 2px blue»; }',
      description: 'visible outline overridden by outline-style: none',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus-visible { outline: 2px solid blue; outline-width: 0; «box-shadow: 0 0 0 2px blue»; }',
      description: 'visible outline overridden by outline-width: 0',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '.a:focus-visible, .b:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description:
        'multiple focus-visible selectors with outline: none + box-shadow',
      message: messages.rejected('.a:focus-visible, .b:focus-visible'),
    },

    {
      code: '@media (min-width: 768px) { .btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; } }',
      description: 'inside non-forced-colors media query — still unsafe',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '@media (forced-colors: active) { .btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; } }',
      description:
        'inside forced-colors: active — box-shadow is still invisible in FCM',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.card { .btn { outline: none; &:focus-visible { «box-shadow: 0 0 0 2px blue»; } } }',
      description:
        'deeply nested: grandparent context, parent removes outline, focus uses box-shadow',
      message: messages.rejected('&:focus-visible'),
    },

    {
      code: '.btn:focus-visible { outline: 2px solid transparent; outline-width: 0; «box-shadow: 0 0 0 2px blue»; }',
      description: 'transparent outline width overridden to 0 by longhand',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '.btn:focus-visible { outline: 0px solid red; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline shorthand with 0px width — invisible',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus-visible { outline-width: 0px; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline-width: 0px — zero with unit',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '.btn:focus-visible { outline-width: 0rem; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline-width: 0rem — zero with rem unit',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus-visible { outline-width: 0em; «box-shadow: 0 0 0 2px blue»; }',
      description: 'outline-width: 0em — zero with em unit',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '.btn { outline-width: 0; &:focus-visible { «box-shadow: 0 0 0 2px blue»; } }',
      description:
        'nested: parent removes outline-width: 0, focus uses box-shadow',
      message: messages.rejected('&:focus-visible'),
    },

    {
      code: '.btn:focus, .btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description:
        'combined :focus, :focus-visible selector with outline: none + box-shadow',
      message: messages.rejected('.btn:focus, .btn:focus-visible'),
    },

    {
      code: '.btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue, 0 4px 8px rgba(0,0,0,0.2)»; }',
      description:
        'outline: none with multi-value box-shadow — still unsafe in FCM',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '@media (forced-colors: active) { .card { .btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; } } }',
      description:
        'deeply nested inside forced-colors: active — box-shadow still invisible',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '@media (min-width: 768px) { @media (hover: hover) { .btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; } } }',
      description: 'nested non-FCM media queries — still unsafe',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.a:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; } .b:focus-visible { outline: 2px solid transparent; box-shadow: 0 0 0 2px blue; }',
      description:
        '.a is flagged — .b has safe outline and should not be flagged',
      message: messages.rejected('.a:focus-visible'),
    },

    {
      code: '.btn:focus-visible { outline: none; border-radius: 4px; «box-shadow: 0 0 0 2px blue»; }',
      description: 'border-radius is not a visible border — not FCM-safe',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus-visible { outline: none; border-spacing: 2px; «box-shadow: 0 0 0 2px blue»; }',
      description: 'border-spacing is not a visible border — not FCM-safe',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '.btn:focus-visible { outline: none; border-image: url(foo) 10; «box-shadow: 0 0 0 2px blue»; }',
      description: 'border-image is forced to none in FCM — not FCM-safe',
      message: messages.rejected('.btn:focus-visible'),
    },

    {
      code: '.btn { outline: none; &:focus-visible { «box-shadow: 0 0 0 2px blue»; & > .icon { color: red; } } }',
      description:
        'only &:focus-visible should be flagged, not nested & > .icon',
      message: messages.rejected('&:focus-visible'),
    },
    {
      code: '.btn:focus-visible:not(.disabled) { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description:
        ':focus-visible:not(.disabled) — chained pseudo should still flag',
      message: messages.rejected('.btn:focus-visible:not(.disabled)'),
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
      code: '@media not all and (forced-colors: active) { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'not all and (forced-colors: active) is forced-colors: none',
    },
    {
      code: '@media (FORCED-COLORS: NONE) { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'feature names and values in any letter case',
    },
    {
      code: '@media not (forced-colors) { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'not (forced-colors) is forced-colors: none',
    },
    {
      code: '@media (forced-colors: none) and (min-width: 40em) { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'a guard combined with another condition',
    },
    {
      code: '@media (forced-colors: none) { @media (min-width: 40em) { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } } }',
      description: 'a guard outside another @media',
    },
    {
      code: '@include no-forced-colors { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'an unknown at-rule may supply the guard',
    },
    {
      code: '@media (--no-forced-colors) { .btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'a custom media query may supply the guard',
    },
  ],

  reject: [
    {
      code: '@media (forced-colors) { .btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; } }',
      description: 'the boolean form means active',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '@media (forced-colors: none), print { .btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; } }',
      description: 'a query list where one query has no guard',
      message: messages.rejected('.btn:focus-visible'),
    },
    {
      code: '@media screen and (min-width: 40em) and (max-width: 60em) { .btn:focus-visible { outline: none; «box-shadow: 0 0 0 2px blue»; } }',
      description: 'several independent conditions are not a guard',
      message: messages.rejected('.btn:focus-visible'),
    },
  ],
});

/* Each declaration is judged where it applies */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.p { &:focus-visible { outline: none; } &:focus { box-shadow: 0 0 0 2px blue; } }',
      description: 'an outline removed in a sibling nested rule',
    },
    {
      code: '.p { outline: none; } .q { &:focus { box-shadow: 0 0 0 2px blue; } }',
      description: 'an outline removed in an unrelated parent',
    },
    {
      code: '.p:focus { outline: none; box-shadow: 0 0 0 2px blue; @media (forced-colors: active) { outline: 2px solid; } }',
      description: 'an outline restored in Forced Colors Mode',
    },
    {
      code: '.p { outline: none; &:focus { box-shadow: 0 0 0 2px blue; @media (forced-colors: active) { outline: 2px solid; } } }',
      description: 'a parent’s removal, restored in Forced Colors Mode',
    },
    {
      code: '.p:focus { outline: none; box-shadow: 0 0 0 2px blue; @media (forced-colors: active) { border: 2px solid; } }',
      description: 'a border added in Forced Colors Mode',
    },
    {
      code: '.p:focus { @media (forced-colors: none) { outline: none; } box-shadow: 0 0 0 2px blue; }',
      description: 'an outline removed only outside Forced Colors Mode',
    },
    {
      code: '.p:focus { outline: none; @media (forced-colors: none) { box-shadow: 0 0 0 2px blue; } }',
      description: 'a box-shadow set only outside Forced Colors Mode',
    },
    {
      code: '.p:focus { @media (width < 30em) { outline: none; } @media (width > 60em) { box-shadow: 0 0 0 2px blue; } }',
      description: 'conditions that may never apply together',
    },
    {
      code: '.p:focus { outline: none; @media (min-width: 40em) { outline: 2px solid; box-shadow: 0 0 0 2px blue; } }',
      description: 'an outline restored wherever the box-shadow applies',
    },
    {
      code: '.p:focus { outline: none; box-shadow: 0 0 0 2px blue; box-shadow: none; }',
      description: 'a box-shadow a later one removes',
    },
    {
      code: '.p:focus { outline: 2px solid transparent !important; outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'an `!important` outline a later removal can’t override',
    },
    {
      code: '.p:focus { outline: none; & { outline: 2px solid transparent; } box-shadow: 0 0 0 2px blue; }',
      description: 'an outline restored in a nested `& {}`',
    },
    {
      code: '.p:focus { forced-color-adjust: none; outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'an element that opts out of forced colors',
    },
    {
      code: '.p:focus { forced-color-adjust: var(--adjust); outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'an element that may opt out of forced colors',
    },
    {
      code: '@keyframes ring { from { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'a keyframe',
    },
  ],

  reject: [
    {
      code: '.a { &:hover { outline: 2px solid blue; } &:focus { outline: none; «box-shadow: 0 0 0 2px blue»; } }',
      description: 'an outline set in a sibling nested rule',
      message: messages.rejected('&:focus'),
    },
    {
      code: '.b { outline: none; @media (min-width: 40em) { &:focus { «box-shadow: 0 0 0 2px blue»; } } }',
      description: 'a parent’s removal, with the focus style in an at-rule',
      message: messages.rejected('&:focus'),
    },
    {
      code: '.c:focus { outline: none; @media (min-width: 40em) { «box-shadow: 0 0 0 2px blue»; } }',
      description: 'a box-shadow in a nested at-rule',
      message: messages.rejected('.c:focus'),
    },
    {
      code: '.d:focus { «box-shadow: 0 0 0 2px blue»; @media (min-width: 40em) { outline: none; } }',
      description: 'an outline removed under a narrower condition',
      message: messages.rejected('.d:focus'),
    },
    {
      code: '.e:focus { outline: none; «box-shadow: 0 0 0 2px blue»; @media (min-width: 40em) { outline: 2px solid; } }',
      description: 'an outline restored under a narrower condition',
      message: messages.rejected('.e:focus'),
    },
    {
      code: '.f:focus { outline: none; «box-shadow: 0 0 0 2px blue»; @media (forced-colors: none) { outline: 2px solid; } }',
      description: 'an outline restored only outside Forced Colors Mode',
      message: messages.rejected('.f:focus'),
    },
    {
      code: '.g:focus { outline: none; box-shadow: 0 0 0 2px red; «box-shadow: 0 0 0 2px blue»; }',
      description: 'only the last box-shadow, which is the one that applies',
      message: messages.rejected('.g:focus'),
    },
    {
      code: '.h:focus { outline: none; «box-shadow: 0 0 0 2px red»; @media (min-width: 40em) { «box-shadow: 0 0 0 4px blue»; } }',
      description: 'each box-shadow that applies somewhere',
      warnings: [
        { message: messages.rejected('.h:focus') },
        { message: messages.rejected('.h:focus') },
      ],
    },
    {
      code: '.i { outline: none !important; &:focus { outline: 2px solid; «box-shadow: 0 0 0 2px blue» !important; } }',
      description: 'an `!important` removal a later outline can’t override',
      message: messages.rejected('&:focus'),
    },
    {
      code: '.j:focus { outline: none; & { «box-shadow: 0 0 0 2px blue»; } }',
      description: 'a box-shadow in a nested `& {}`',
      message: messages.rejected('.j:focus'),
    },
    {
      code: '.k:focus { forced-color-adjust: auto; outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: '`forced-color-adjust: auto` keeps forced colors',
      message: messages.rejected('.k:focus'),
    },
  ],
});

/* Selectors are judged one by one, by the element they style */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.p:not(:focus) { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'an element that isn’t focused',
    },
    {
      code: '.p:focus-within { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: '`:focus-within`, whose own element isn’t focused',
    },
    {
      code: '.p:has(:focus-visible) { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'an element with a focused descendant',
    },
    {
      code: '.p:focus::before { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'a pseudo-element, whose element keeps its own outline',
    },
    {
      code: '.p:focus:after { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'a pseudo-element with a single colon',
    },
    {
      code: '.p:is(:focus > .icon) { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'a child of the focused element inside `:is()`',
    },
    {
      code: '.p:focus { & .icon { outline: none; box-shadow: 0 0 0 2px blue; } }',
      description: 'a nested descendant of the focused element',
    },
    {
      code: '[data-state=":focus"] { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: '`:focus` in an attribute’s value',
    },
  ],

  reject: [
    {
      code: '.a:hover, .a:focus, .a > .b { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: 'only the selectors of a list that target focus',
      message: messages.rejected('.a:focus'),
    },
    {
      code: '.c:is(:hover, :focus-visible) { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: '`:focus-visible` inside `:is()`',
      message: messages.rejected('.c:is(:hover, :focus-visible)'),
    },
    {
      code: ':where(.d:focus) { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: '`:focus` inside `:where()`',
      message: messages.rejected(':where(.d:focus)'),
    },
    {
      code: '.e:FOCUS { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: '`:focus` in any letter case',
      message: messages.rejected('.e:FOCUS'),
    },
    {
      code: '.f:focus.active { outline: none; «box-shadow: 0 0 0 2px blue»; }',
      description: '`:focus` before a class',
      message: messages.rejected('.f:focus.active'),
    },
    {
      code: '.g:focus { outline: none; &.active { «box-shadow: 0 0 0 2px blue»; } }',
      description: '`:focus` in the parent of a rule that narrows it',
      message: messages.rejected('&.active'),
    },
    {
      code: '.h { > .i:focus { outline: none; «box-shadow: 0 0 0 2px blue»; } }',
      description: 'a nested selector with an implied `&`',
      message: messages.rejected('> .i:focus'),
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
      code: '.p:focus { outline: none; outline: var(--ring); box-shadow: 0 0 0 2px blue; }',
      description: 'an unknown outline over a removed one',
    },
    {
      code: '.p:focus { outline: calc(1px * 0) solid; box-shadow: 0 0 0 2px blue; }',
      description: 'a calculated width',
    },
    {
      code: '.p:focus { outline: 2px var(--none, none); box-shadow: 0 0 0 2px blue; }',
      description: '`none` as a fallback',
    },
    {
      code: '.p:focus { outline: 2px solid; outline-color: none; box-shadow: 0 0 0 2px blue; }',
      description: 'a property that doesn’t remove the outline',
    },
    {
      code: '.p:focus { outline: 0.5px solid; box-shadow: 0 0 0 2px blue; }',
      description: 'a width that starts with a zero',
    },
    {
      code: '.p:focus { outline: none; box-shadow: unset; }',
      description: 'a box-shadow reset to `none`',
    },
    {
      code: '.p:focus { outline: none; box-shadow: 0; }',
      description: 'an invalid box-shadow, which draws nothing',
    },
    {
      code: '.p:focus { outline: inherit; box-shadow: 0 0 0 2px blue; }',
      description: 'an outline taken from the parent',
    },
    {
      code: '.p:focus { outline: none; --box-shadow: 0 0 0 2px blue; }',
      description: 'a custom property',
    },
    {
      code: '.p:focus { outline: none; border-inline-end: 2px solid blue; box-shadow: 0 0 0 2px blue; }',
      description: 'a visible logical border',
    },
    {
      code: '.p:focus { outline: none; border-width: 0 0 2px; box-shadow: 0 0 0 2px blue; }',
      description: 'a border visible on one side',
    },
    {
      code: '.p:focus { outline: none; border: 2px solid transparent; box-shadow: 0 0 0 2px blue; }',
      description: 'a transparent border, which forced colors make visible',
    },
    {
      code: '.p:focus { outline: none; border-bottom: 2px solid transparent; box-shadow: 0 0 0 2px blue; }',
      description: 'a transparent border on one side',
    },
    {
      code: '.p:focus { outline: none; border-color: Highlight; box-shadow: 0 0 0 2px blue; }',
      description: 'a system color, which forced colors keep',
    },
    {
      code: '.p:focus { outline: none; border-color: blue blue Highlight; box-shadow: 0 0 0 2px blue; }',
      description: 'a system color on one side',
    },
    {
      code: '.p:focus { outline: none; border-color: blue; box-shadow: 0 0 0 2px blue; @media (forced-colors: active) { border-color: Highlight; } }',
      description: 'a system color set in Forced Colors Mode',
    },
    {
      code: '.p:focus { outline: none; border-color: var(--color); box-shadow: 0 0 0 2px blue; }',
      description: 'an unknown color, which may be a system color',
    },
    {
      code: '.p:focus { outline: none; border-color: $color; box-shadow: 0 0 0 2px blue; }',
      description: 'an SCSS variable, which may be a system color',
    },
    {
      code: '.p:focus { outline: none; border-color: currentColor; box-shadow: 0 0 0 2px blue; }',
      description: '`currentColor`, which may be a system color',
    },
    {
      code: '.p:focus { outline: none; border: var(--border); box-shadow: 0 0 0 2px blue; }',
      description: 'an unknown border',
    },
  ],

  reject: [
    {
      code: '.a:focus { outline: 0; outline-style: solid; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a style restored without a width',
      message: messages.rejected('.a:focus'),
    },
    {
      code: '.i:focus { outline: 2px #00f; «box-shadow: 0 0 0 2px blue»; }',
      description: 'an outline without a style, which defaults to `none`',
      message: messages.rejected('.i:focus'),
    },
    {
      code: '.b:focus { outline: none; outline-width: 2px; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a width restored without a style',
      message: messages.rejected('.b:focus'),
    },
    {
      code: '.c:focus { outline: 0.0px solid blue; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a zero in another form',
      message: messages.rejected('.c:focus'),
    },
    {
      code: '.d:focus { outline: 0 solid var(--color); «box-shadow: 0 0 0 2px blue»; }',
      description: 'a zero width beside a `var()`',
      message: messages.rejected('.d:focus'),
    },
    {
      code: '.e:focus { outline: none; «box-shadow: var(--ring)»; }',
      description: 'an unknown box-shadow, which never shows either way',
      message: messages.rejected('.e:focus'),
    },
    {
      code: '.f:focus { outline: none; border: 0 solid blue; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a border without a width',
      message: messages.rejected('.f:focus'),
    },
    {
      code: '.j:focus { outline: none; border-color: blue; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a border color, which forced colors replace',
      message: messages.rejected('.j:focus'),
    },
    {
      code: '.k:focus { outline: none; border-color: transparent; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a transparent border color, which draws no border',
      message: messages.rejected('.k:focus'),
    },
    {
      code: '.l:focus { outline: none; border-inline-end-color: #00f; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a color on one logical side',
      message: messages.rejected('.l:focus'),
    },
    {
      code: '.m:focus { outline: none; border-color: rgb(0 0 var(--blue)); «box-shadow: 0 0 0 2px blue»; }',
      description: 'a color function, which never gives a system color',
      message: messages.rejected('.m:focus'),
    },
    {
      code: '.contrast:focus { outline: 2px contrast-color(white); «box-shadow: 0 0 0 2px blue»; }',
      description: 'an outline without a style, with a color the browser picks',
      message: messages.rejected('.contrast:focus'),
    },
    {
      code: '.n:focus { outline: 2px rgb(0 0 255); «box-shadow: 0 0 0 2px blue»; }',
      description: 'an outline with a color function and no style',
      message: messages.rejected('.n:focus'),
    },
    {
      code: '.g:focus { outline: none /* solid */; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a style in a comment',
      message: messages.rejected('.g:focus'),
    },
    {
      code: '.h:focus { outline: initial; «box-shadow: 0 0 0 2px blue»; }',
      description: '`initial`, whose outline style is `none`',
      message: messages.rejected('.h:focus'),
    },
  ],
});

/* Content only a preprocessor can read */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.p:focus { outline: none; box-shadow: 0 0 0 2px blue; @include focus-ring; }',
      description: 'an `@include` that may restore the outline',
    },
    {
      code: '.p { outline: none; @include reset; &:focus { box-shadow: 0 0 0 2px blue; } }',
      description: 'an `@include` that may restore the parent’s outline',
    },
    {
      code: '%ring:focus { outline: none; box-shadow: 0 0 0 2px blue; }',
      description: 'an SCSS placeholder',
    },
    {
      code: '.p:focus { outline: $none; box-shadow: 0 0 0 2px blue; }',
      description: 'an SCSS variable named after a keyword',
    },
    {
      code: '.p:focus { outline: 0 + $width solid; box-shadow: 0 0 0 2px blue; }',
      description: 'a width SCSS calculates',
    },
    {
      code: '.p:focus { outline: @ring; box-shadow: 0 0 0 2px blue; }',
      description: 'a Less variable',
    },
  ],

  reject: [
    {
      code: '.a { @include reset; &:focus { outline: none; «box-shadow: 0 0 0 2px blue»; } }',
      description: 'a removal after what the parent includes',
      message: messages.rejected('&:focus'),
    },
    {
      code: '.b { &__c { &:focus { outline: none; «box-shadow: 0 0 0 2px blue»; } } }',
      description: 'a focus selector under a parent only SCSS can resolve',
      message: messages.rejected('&:focus'),
    },
    {
      code: '.d:focus { outline: 0 solid $color; «box-shadow: 0 0 0 2px blue»; }',
      description: 'a zero width beside an SCSS variable',
      message: messages.rejected('.d:focus'),
    },
  ],
});

testStandardOptions({
  reject: {
    code: '.btn:focus-visible { outline: none; box-shadow: 0 0 0 2px blue; }',
    message: messages.rejected('.btn:focus-visible'),
  },
  ruleName: name,
});

testNesting({
  accept: {
    body: 'outline: 2px solid transparent; box-shadow: 0 0 0 2px blue',
    selector: '.btn:focus-visible',
  },
  reject: {
    body: 'outline: none; box-shadow: 0 0 0 2px blue',
    selector: '.btn:focus-visible',
  },
  ruleName: name,
});
