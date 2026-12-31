import { messages, name } from './meta';

/* What the content holds */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.link::after { content: "↗" / "Opens in a new window"; }',
      description: 'a symbol with alternative text',
    },
    {
      code: '.link::after { content: "↗" / ""; }',
      description: 'an empty alternative, which is an explicit choice',
    },
    {
      code: '.link::after { content: "↗"/""; }',
      description: 'alternative text without spaces, as minifiers write it',
    },
    {
      code: '.link::after { content: "↗" / "↗"; }',
      description: 'a symbol as alternative text, which is up to the author',
    },
    {
      code: '.link::after { content: "↗" / var(--label); }',
      description: 'alternative text from a custom property',
    },
    {
      code: '.link::after { content: ""; }',
      description: 'empty content',
    },
    {
      code: '.error::before { content: "Error: "; }',
      description: 'words and punctuation',
    },
    {
      code: '.crumb::after { content: "/"; }',
      description: 'a slash inside a string, which is punctuation',
    },
    {
      code: '.crumb::after { content: "›"; }',
      description: 'a separator that counts as punctuation',
    },
    {
      code: '.toggle::before { content: "+"; }',
      description: 'an ASCII symbol',
    },
    {
      code: '.brand::after { content: "©"; }',
      description: 'a symbol whose name says what it means',
    },
    {
      code: '.icon::before { content: "\\e900"; }',
      description: 'an icon font, whose characters have no name',
    },
    {
      code: '.icon::before { content: url("→.svg"); }',
      description: 'an image, which is silent without alternative text',
    },
    {
      code: '.icon::before { content: var(--icon, "↗"); }',
      description: 'a var(), which may hold alternative text',
    },
    {
      code: '.icon::before { --icon: "↗"; }',
      description: 'a custom property, which may not be used as content',
    },
    {
      code: '.icon::before { quotes: "→" "←"; }',
      description: 'a symbol in another property',
    },
    {
      code: '.icon::before { /* content: "↗"; */ }',
      description: 'the declaration inside a comment',
    },
  ],

  reject: [
    {
      code: '.link::after { content: "«↗»"; }',
      description: 'a symbol alone',
      message: messages.rejected('↗'),
    },
    {
      code: '.link::after { Content: "«↗»" !important; }',
      description: 'mixed case and !important',
      message: messages.rejected('↗'),
    },
    {
      code: '.link::after { content: "«\\2197»"; }',
      description: 'an escape, named by its symbol',
      message: messages.rejected('↗'),
    },
    {
      code: '.phone::before { content: "«📞»"; }',
      description: 'an emoji',
      message: messages.rejected('📞'),
    },
    {
      code: '.close::before { content: "«×»"; }',
      description: 'a multiplication sign, often a close icon',
      message: messages.rejected('×'),
    },
    {
      code: '.saved::before { content: "«✓» Saved →"; }',
      description: 'symbols with a word, reported once on the first',
      message: messages.rejected('✓'),
    },
    {
      code: '.link::after { content: " («→» " attr(href) ")"; }',
      description: 'a symbol beside an attribute',
      message: messages.rejected('→'),
    },
    {
      code: '.link::after { content: /* icon */ "«→»"; }',
      description: 'a comment before the symbol',
      message: messages.rejected('→'),
    },
  ],
});

/* Which content is used */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.link::after { content: "↗"; content: "↗" / ""; }',
      description: 'a fallback for browsers without alternative text',
    },
    {
      code: '.link::after { content: "↗"; color: red; Content: "↗" / ""; }',
      description: 'a fallback with a declaration in between',
    },
    {
      code: '.link::after { content: "↗" / "" !important; content: "↗"; }',
      description: 'an !important that wins over what follows',
    },
    {
      code: '.link::after { content: "↗"; content: var(--icon); }',
      description: 'an override with an unknown value',
    },
    {
      code: '@media (hover) { .link::after { content: "↗"; content: "↗" / ""; } }',
      description: 'a fallback inside a media query',
    },
    {
      code: '@supports not (content: "" / "") { .link::after { content: "↗"; } }',
      description: 'styles only for browsers without alternative text',
    },
    {
      code: '.link::after { @supports NOT (Content:""/"") { content: "↗"; } }',
      description: 'the same condition nested in the rule, in mixed case',
    },
    {
      code: '@supports not (content: "" / "") { @media (hover) { .link::after { content: "↗"; } } }',
      description: 'the same condition around another',
    },
  ],

  reject: [
    {
      code: '.link::after { content: "↗" / ""; content: "«↗»"; }',
      description: 'a fallback that comes last, so it wins',
      message: messages.rejected('↗'),
    },
    {
      code: '.link::after { content: "«↗»" !important; content: "↗" / ""; }',
      description: 'an !important fallback, which wins',
      message: messages.rejected('↗'),
    },
    {
      code: '.link::after { content: "↗"; content: "«→»"; }',
      description: 'two symbols, where only the last is used',
      message: messages.rejected('→'),
    },
    {
      code: '.link::after { content: "«↗»"; } .link::after { content: "↗" / ""; }',
      description: 'alternative text in another rule',
      message: messages.rejected('↗'),
    },
    {
      code: '.link::after { content: "«↗»"; @supports (content: "a" / "b") { content: "↗" / ""; } }',
      description: 'alternative text only in a nested block',
      message: messages.rejected('↗'),
    },
    {
      code: '@supports (content: "" / "") { .link::after { content: "«↗»"; } }',
      description: 'styles only for browsers with alternative text',
      message: messages.rejected('↗'),
    },
    {
      code: '@supports not (display: grid) { .link::after { content: "«↗»"; } }',
      description: 'a condition about something else',
      message: messages.rejected('↗'),
    },
    {
      code: '@supports not ((content: "" / "") and (display: grid)) { .link::after { content: "«↗»"; } }',
      description: 'a condition that browsers with alternative text can match',
      message: messages.rejected('↗'),
    },
  ],
});

/* Which content is announced */
testRule({
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.icon { content: "↗"; }',
      description: 'an element, where browsers ignore a string',
    },
    {
      code: '[aria-hidden="true"]::before { content: "↗"; }',
      description: 'a hidden element',
    },
    {
      code: '[aria-hidden="true"] > .icon::before { content: "↗"; }',
      description: 'an element inside a hidden one',
    },
    {
      code: '[aria-hidden="true"] { .icon { &::before { content: "↗"; } } }',
      description: 'an element nested in a hidden one',
    },
    {
      code: ':is([aria-hidden="true"], [aria-hidden="true"] .icon)::before { content: "↗"; }',
      description: 'a function whose every selector is hidden',
    },
    {
      code: '@media print { .link::after { content: " → " attr(href); } }',
      description: 'a printed page',
    },
    {
      code: '.link::after { @media print { content: "→"; } }',
      description: 'print styles nested in the rule',
    },
    {
      code: '@media (--print) { .link::after { content: "→"; } }',
      description: 'a custom media query, which may be print',
    },
    {
      code: '@keyframes spin { to { content: "→"; } }',
      description: 'a keyframe',
    },
    {
      code: '@page { @top-left { content: "→"; } }',
      description: 'the margin of a printed page',
    },
  ],

  reject: [
    {
      code: '.link:before { content: "«↗»"; }',
      description: 'the older form of a pseudo-element',
      message: messages.rejected('↗'),
    },
    {
      code: '.item::marker { content: "«→»"; }',
      description: 'a marker',
      message: messages.rejected('→'),
    },
    {
      code: '.icon, .link::after { content: "«↗»"; }',
      description: 'a list where one selector shows it',
      message: messages.rejected('↗'),
    },
    {
      code: '[aria-hidden="true"]::before, .icon::before { content: "«↗»"; }',
      description: 'a list where only one selector is hidden',
      message: messages.rejected('↗'),
    },
    {
      code: ':is([aria-hidden="true"], .icon)::before { content: "«↗»"; }',
      description: 'a function where only one selector is hidden',
      message: messages.rejected('↗'),
    },
    {
      code: '[aria-hidden="false"]::before { content: "«↗»"; }',
      description: 'an element that is not hidden',
      message: messages.rejected('↗'),
    },
    {
      code: '.icon:not([aria-hidden="true"])::before { content: "«↗»"; }',
      description: 'only elements that are not hidden',
      message: messages.rejected('↗'),
    },
    {
      code: '.icon:has([aria-hidden="true"])::before { content: "«↗»"; }',
      description: 'an element with a hidden one inside',
      message: messages.rejected('↗'),
    },
    {
      code: '[aria-hidden="true"] + .icon::before { content: "«↗»"; }',
      description: 'an element beside a hidden one',
      message: messages.rejected('↗'),
    },
    {
      code: '@media screen, print { .link::after { content: "«↗»"; } }',
      description: 'styles for more than print',
      message: messages.rejected('↗'),
    },
    {
      code: '.link { @media (hover) { &:hover::after { content: "«↗»"; } } }',
      description: 'a nested pseudo-element in a media query',
      message: messages.rejected('↗'),
    },
  ],
});

/* Ignored selectors */
testRule({
  config: [true, { ignore: ['/\\.icon::before$/'] }],
  ruleName: name,

  accept: [
    {
      code: '.link { .icon::before { content: "↗"; } }',
      description: 'a nested selector, compared in its flat form',
    },
  ],

  reject: [
    {
      code: '.icon::before, .link::after { content: "«↗»"; }',
      description: 'a list where only one selector is ignored',
      message: messages.rejected('↗'),
    },
  ],
});

testStandardOptions({
  ignore: '.link::after',
  reject: {
    code: '.link::after { content: "↗"; }',
    message: messages.rejected('↗'),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'content: "↗" / ""', selector: '.link::after' },
  reject: { body: 'content: "↗"', selector: '.link::after' },
  ruleName: name,
});
