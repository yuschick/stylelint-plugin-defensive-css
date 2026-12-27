import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { user-select: auto; }',
      description: 'user-select: auto is acceptable',
    },
    {
      code: '.class { user-select: text; }',
      description: 'user-select: text is acceptable',
    },
    {
      code: '.class { user-select: all; }',
      description: 'user-select: all is acceptable',
    },
    {
      code: '.class { user-select: contain; }',
      description: 'user-select: contain is acceptable',
    },
    {
      code: '.class { user-select: inherit; }',
      description: 'user-select: inherit is acceptable.',
    },
    {
      code: '.class { user-select: initial; }',
      description: 'user-select: initial is acceptable',
    },
    {
      code: '.class { user-select: unset; }',
      description: 'user-select: unset is acceptable',
    },
    {
      code: '.class { user-select: revert; }',
      description: 'user-select: revert is acceptable',
    },
    {
      code: '.class { color: red; }',
      description: 'unrelated property is not checked',
    },
    {
      code: '.class { -webkit-user-select: text; }',
      description: '-webkit-user-select: text is acceptable',
    },
    {
      code: '.class { user-select: var(--select); }',
      description: 'a var() whose value is unknown',
    },
    {
      code: '.class { --user-select: none; }',
      description: 'a custom property with a similar name',
    },
    {
      code: '.class { content: "user-select: none"; }',
      description: 'the declaration inside a string',
    },
    {
      code: '.class { /* user-select: none; */ }',
      description: 'the declaration inside a comment',
    },
  ],
  reject: [
    {
      code: '.class { user-select: «none»; }',
      description: 'user-select: none is not acceptable, reported on the value',
      message: messages.rejected,
    },
    {
      code: '.class { -webkit-user-select: «none»; }',
      description: '-webkit-user-select: none is not acceptable',
      message: messages.rejected,
    },
    {
      code: '.class { -ms-user-select: «none»; }',
      description: 'the -ms- prefix of legacy Edge',
      message: messages.rejected,
    },
    {
      code: '.class { USER-SELECT: «NONE»; }',
      description: 'a property and value in uppercase',
      message: messages.rejected,
    },
    {
      code: '.class { user-select: «none» !important; }',
      description: 'an !important value, reported without the flag',
      message: messages.rejected,
    },
    {
      code: '.a { user-select: none; } .b { user-select: text; }',
      description: 'only .a is flagged — .b has acceptable value',
      message: messages.rejected,
    },
    {
      code: '@media (min-width: 768px) { .class { user-select: none; } }',
      description: 'user-select: none inside media query is still flagged',
      message: messages.rejected,
    },
    {
      code: '.parent { .child { user-select: none; } }',
      description: 'user-select: none in nested CSS is flagged.',
      message: messages.rejected,
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { ignore: ['/^\\.icon-/', '.drag-handle'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.drag-handle { user-select: none; }',
      description: 'ignored selector with exact string match',
    },
    {
      code: '.drag-handle { -webkit-user-select: none; }',
      description: 'ignored selector with vendor prefix',
    },
    {
      code: '.drag-handle { @media (pointer: coarse) { user-select: none; } }',
      description: 'an ignored selector around a condition',
    },
    {
      code: '.drag-handle { & { user-select: none; } }',
      description: 'a nested `& {}`, whose flat selector is `.drag-handle`',
    },
    {
      code: '.drag-handle, .icon-close { user-select: none; }',
      description: 'a list where every selector is ignored',
    },
    {
      code: '.drag-handle, .icon-close { & { user-select: none; } }',
      description: 'a parent list where every flat selector is ignored',
    },
    {
      code: '.icon-btn { user-select: none; }',
      description: 'selector matching regex pattern is ignored',
    },
    {
      code: '.icon-close { user-select: none; }',
      description: 'another selector matching regex pattern is ignored',
    },
  ],
  reject: [
    {
      code: '.other { user-select: none; }',
      description: 'non-ignored selector is still flagged',
      message: messages.rejected,
    },
    {
      code: '.drag-handle-wide { user-select: none; }',
      description: 'a plain string matches the whole selector, not a part',
      message: messages.rejected,
    },
    {
      code: '.btn-icon { user-select: none; }',
      description: 'selector not matching regex is still flagged',
      message: messages.rejected,
    },
    {
      code: '.parent { .drag-handle { user-select: none; } }',
      description:
        'a nested selector, compared as its flat `.parent .drag-handle`, which the plain string does not equal',
      message: messages.rejected,
    },
    {
      code: '.wrapper { .icon-btn { user-select: none; } }',
      description:
        'a nested selector, compared as its flat `.wrapper .icon-btn`, which the regex does not match',
      message: messages.rejected,
    },
    {
      code: '.drag-handle { .icon { user-select: none; } }',
      description:
        'a rule nested in an ignored selector, as the flat `.drag-handle .icon`',
      message: messages.rejected,
    },
    {
      code: '.drag-handle { &:active { user-select: none; } }',
      description: 'a nested state, as the flat `.drag-handle:active`',
      message: messages.rejected,
    },
    {
      code: '.a, .drag-handle { user-select: none; }',
      description: 'a list where one selector is not ignored',
      message: messages.rejected,
    },
  ],
});

/* The `ignore` recipes in docs/guides/ignoring-patterns.md, each compared with flat selectors */
testRule({
  caseVariants: true,
  config: [true, { ignore: ['/\\.drag-handle$/'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.drag-handle { user-select: none; }',
      description: 'recipe for the element itself: at the top level',
    },
    {
      code: '.list .drag-handle { user-select: none; }',
      description: 'recipe for the element itself: inside another element',
    },
    {
      code: '.list { .drag-handle { user-select: none; } }',
      description:
        'recipe for the element itself: nested, as `.list .drag-handle`',
    },
  ],
  reject: [
    {
      code: '.drag-handle:active { user-select: none; }',
      description: 'recipe for the element itself: not its states',
      message: messages.rejected,
    },
    {
      code: '.drag-handle .icon { user-select: none; }',
      description: 'recipe for the element itself: not what is inside it',
      message: messages.rejected,
    },
    {
      code: '.drag-handle-icon { user-select: none; }',
      description: 'recipe for the element itself: not a longer class name',
      message: messages.rejected,
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { ignore: ['/\\.drag-handle(?![\\w-])[^\\s>+~]*$/'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.drag-handle { user-select: none; }',
      description: 'recipe for the element and its states: the element',
    },
    {
      code: '.drag-handle:active { user-select: none; }',
      description: 'recipe for the element and its states: a pseudo-class',
    },
    {
      code: '.drag-handle::before { user-select: none; }',
      description: 'recipe for the element and its states: a pseudo-element',
    },
    {
      code: '.drag-handle.is-dragging { user-select: none; }',
      description: 'recipe for the element and its states: a modifier class',
    },
    {
      code: '.list { .drag-handle { &:active { user-select: none; } } }',
      description:
        'recipe for the element and its states: nested, as `.list .drag-handle:active`',
    },
  ],
  reject: [
    {
      code: '.drag-handle .icon { user-select: none; }',
      description:
        'recipe for the element and its states: not what is inside it',
      message: messages.rejected,
    },
    {
      code: '.drag-handle-icon { user-select: none; }',
      description:
        'recipe for the element and its states: not a longer class name',
      message: messages.rejected,
    },
  ],
});

testRule({
  caseVariants: true,
  config: [true, { ignore: ['/\\.drag-handle(?![\\w-])/'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.drag-handle .icon { user-select: none; }',
      description: 'recipe for everything in the element: a descendant',
    },
    {
      code: '.drag-handle { .icon { user-select: none; } }',
      description:
        'recipe for everything in the element: nested, as `.drag-handle .icon`',
    },
    {
      code: '.list .drag-handle:active { user-select: none; }',
      description:
        'recipe for everything in the element: the element and its states',
    },
    {
      code: '.item:not(.drag-handle) { user-select: none; }',
      description:
        'recipe for everything in the element: also any selector that names the class, such as inside :not()',
    },
  ],
  reject: [
    {
      code: '.drag-handle-icon { user-select: none; }',
      description:
        'recipe for everything in the element: not a longer class name',
      message: messages.rejected,
    },
  ],
});

/* A parent only a preprocessor can resolve is compared as written */
testRule({
  caseVariants: true,
  config: [true, { ignore: ['/__handle$/', '/drag/'] }],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.card { &__handle { user-select: none; } }',
      description: 'a BEM suffix, compared as the written `&__handle`',
    },
    {
      code: '.card__handle { user-select: none; }',
      description: 'the same pattern matches the compiled `.card__handle`',
    },
  ],
  reject: [
    {
      code: '@keyframes drag { from { user-select: none; } }',
      description:
        'a keyframe has no selector to compare, so it is never ignored',
      message: messages.rejected,
    },
    {
      code: '.card { &__handle-icon { user-select: none; } }',
      description: 'a longer BEM suffix',
      message: messages.rejected,
    },
  ],
});

/* A rule only a preprocessor reads styles whatever includes it, so it has no selector to compare */
testRule({
  config: [true, { ignore: ['/no-select/'] }],
  parsers: ['less'],
  ruleName: name,

  reject: [
    {
      code: '.no-select() { user-select: none; }',
      description: 'a Less mixin is never ignored',
      message: messages.rejected,
    },
  ],
});

testStandardOptions({
  ignore: '.class',
  reject: {
    code: '.class { user-select: none; }',
    message: messages.rejected,
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'user-select: auto', selector: '.class' },
  reject: { body: 'user-select: none', selector: '.class' },
  ruleName: name,
});
