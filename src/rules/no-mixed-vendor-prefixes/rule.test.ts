import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: `.menu-item {
    	&.menu-item-has-children::after,
    	&.menu-item-has-grandchildren::after {
    		content: '';
    		position: absolute;
    		top: 24px;
    		right: 30px;
    		width: 18px;
    		height: 18px;
    		background-size: contain;
    	}
    }`,
      description: 'Nested scss with no prefixes defined.',
    },
    {
      code: 'input::-webkit-input-placeholder { color: #222; } input::-moz-placeholder { color: #222; }',
      description:
        'Split webkit and moz placeholder selectors to separate rules.',
    },
    {
      code: 'input::-ms-input-placeholder { color: #222; } input::-o-placeholder { color: #222; }',
      description:
        'Split ms and opera placeholder selectors to separate rules.',
    },
    {
      code: 'div::before,div::after { color: #222; }',
      description:
        'Combining pseudo elements with the same selector into one rule.',
    },
    {
      code: `.a video::-webkit-media-controls-panel
.b video::-webkit-media-controls-panel {
    display: none;
}`,
      description:
        'Combine two of the same vendor prefixes into the same selector.',
    },
    {
      code: `
      .tabs-pink--active strong,
      .tabs-pink--active svg,
      .tabs-pink:hover strong,
      .tab-type-2--active strong,
      .tab-type-2--active svg,
      .tab-type-2:hover strong,
      .tab-resource-item:hover {
          color: #e20072;
      }`,
      description:
        'Combining a bunch of selectors into one rule. See: https://github.com/yuschick/stylelint-plugin-defensive-css/issues/4',
    },
    {
      code: '.icon-ms-word, .icon-o-ring { color: #222; }',
      description: 'Class names that contain a prefix.',
    },
    {
      code: 'x-moz-card, x-ms-card, #a-o-b { color: #222; }',
      description: 'Element names and IDs that contain a prefix.',
    },
    {
      code: '[data-moz-a], [data-ms-b], [title="::-moz-a, ::-ms-b"] { color: #222; }',
      description: 'Attribute names and strings that contain a prefix.',
    },
    {
      code: 'input::-webkit-a /* , input::-moz-b */ { color: #222; }',
      description: 'A prefix in a comment.',
    },
    {
      code: '::part(a-moz-b), :--a-ms-b, ::-webkit-c { color: #222; }',
      description: 'Part names and custom selectors that contain a prefix.',
    },
    {
      code: 'input::-moz-placeholder, input::placeholder { color: #222; }',
      description: 'One prefix beside the standard selector.',
    },
    {
      code: ':is(:-webkit-autofill, :-moz-autofill) { color: #222; }',
      description: '`:is()` drops only the selectors a browser does not know.',
    },
    {
      code: 'a:where(:not(:-webkit-autofill)), a:-moz-b { color: #222; }',
      description: 'A prefix nested deeper in a forgiving list.',
    },
    {
      code: 'a:-webkit-b { color: #222; &::-webkit-c { color: #222; } }',
      description: 'The same prefix in a nested rule and its parent.',
    },
    {
      code: 'a { &::-webkit-b { color: #222; } &::-moz-b { color: #222; } }',
      description: 'Different prefixes in sibling nested rules.',
    },
    {
      code: ':is(a:-webkit-b, a) { &:-moz-c { color: #222; } }',
      description: 'A forgiven prefix in the parent of a nested rule.',
    },
    {
      code: '@keyframes -moz-a { from { color: #222; } }',
      description: 'Keyframes.',
    },
  ],

  reject: [
    {
      code: 'input::-webkit-input-placeholder, input«::-moz-placeholder» { color: #222; }',
      description: 'Using webkit and moz placeholder selectors.',
      message: messages.rejected(
        'input::-webkit-input-placeholder, input::-moz-placeholder',
        '-webkit-, -moz-',
      ),
    },
    {
      code: 'input::-ms-input-placeholder, input«::-o-placeholder» { color: #222; }',
      description: 'Using ms and opera placeholder selectors.',
      message: messages.rejected(
        'input::-ms-input-placeholder, input::-o-placeholder',
        '-ms-, -o-',
      ),
    },
    {
      code: 'a::-webkit-b, a::-webkit-c, a«::-moz-b», a::-ms-b { color: #222; }',
      description: 'Three prefixes, reported once at the first that differs.',
      message: messages.rejected(
        'a::-webkit-b, a::-webkit-c, a::-moz-b, a::-ms-b',
        '-webkit-, -moz-, -ms-',
      ),
    },
    {
      code: 'a::-webkit-b, /* moz */\na«::-moz-b» { color: #222; }',
      description: 'A comment in the list, which the range counts.',
      message: messages.rejected(
        'a::-webkit-b, \na::-moz-b',
        '-webkit-, -moz-',
      ),
    },
    {
      code: 'a::-WebKit-b, a«::-Moz-b» { color: #222; }',
      description: 'Mixed-case prefixes.',
      message: messages.rejected('a::-WebKit-b, a::-Moz-b', '-webkit-, -moz-'),
    },
    {
      code: 'a:-webkit-any(b), a«:-moz-any»(b) { color: #222; }',
      description: 'Prefixed functions.',
      message: messages.rejected(
        'a:-webkit-any(b), a:-moz-any(b)',
        '-webkit-, -moz-',
      ),
    },
    {
      code: 'a:not(:-webkit-autofill, «:-moz-autofill») { color: #222; }',
      description: '`:not()` is invalid when any of its selectors is.',
      message: messages.rejected(
        'a:not(:-webkit-autofill, :-moz-autofill)',
        '-webkit-, -moz-',
      ),
    },
    {
      code: 'a:-webkit-b«::-moz-c» { color: #222; }',
      description: 'Two prefixes in one selector, which no browser matches.',
      message: messages.rejected('a:-webkit-b::-moz-c', '-webkit-, -moz-'),
    },
    {
      code: 'a:-webkit-b { @media print { .c { &«:-moz-d» { color: #222; } } } }',
      description: 'A nested rule under a parent with another prefix.',
      message: messages.rejected('&:-moz-d', '-webkit-, -moz-'),
    },
    {
      code: 'a::-webkit-b, a«::-moz-b» { &:hover { color: #222; } }',
      description:
        'A nested rule without a prefix, reported at its parent only.',
      message: messages.rejected('a::-webkit-b, a::-moz-b', '-webkit-, -moz-'),
    },
    {
      code: 'a:-webkit-b, a«:-moz-b» { &«:-webkit-c» { color: #222; } }',
      description: 'A nested prefix that still mixes once its parent is split.',
      warnings: [
        {
          message: messages.rejected(
            'a:-webkit-b, a:-moz-b',
            '-webkit-, -moz-',
          ),
        },
        { message: messages.rejected('&:-webkit-c', '-webkit-, -moz-') },
      ],
    },
  ],
});

testRule({
  config: [true],
  parsers: ['scss'],
  ruleName: name,

  accept: [
    {
      code: '%a::-webkit-b, %a::-moz-b { color: #222; }',
      description: 'A selector only SCSS can resolve.',
    },
    {
      code: '%a:-webkit-b { &:-moz-c { color: #222; } }',
      description: 'A parent only SCSS can resolve.',
    },
    {
      code: 'a:-webkit-b { @at-root c:-moz-d { color: #222; } }',
      description: '`@at-root`, which may leave the parent behind.',
    },
  ],
});

testStandardOptions({
  reject: {
    code: 'input::-webkit-input-placeholder, input::-moz-placeholder { color: #222; }',
    message: messages.rejected(
      'input::-webkit-input-placeholder, input::-moz-placeholder',
      '-webkit-, -moz-',
    ),
  },
  ruleName: name,
});

testNesting({
  accept: { body: 'color: #222', selector: 'input::-webkit-input-placeholder' },
  reject: {
    body: 'color: #222',
    selector: 'input::-webkit-input-placeholder, input::-moz-placeholder',
  },
  ruleName: name,
});
