import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';

import { requireScrollbarGutterPlugin } from './index';
import { messages, name } from './meta';

testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.class { overflow: auto; scrollbar-gutter: stable; }',
      description: 'overflow auto with scrollbar-gutter',
    },
    {
      code: '.class { overflow: scroll; scrollbar-gutter: stable; }',
      description: 'overflow scroll with scrollbar-gutter',
    },
    {
      code: '.class { overflow-y: scroll; scrollbar-gutter: stable; }',
      description: 'overflow-y with scrollbar-gutter',
    },
    {
      code: '.class { overflow-block: scroll; scrollbar-gutter: stable both-edges; }',
      description: 'overflow-block with scrollbar-gutter',
    },
    {
      code: '.class { overflow: auto; scrollbar-gutter: auto; }',
      description: 'scrollbar-gutter auto, which is an explicit choice',
    },
    {
      code: '.class { overflow: hidden; }',
      description: 'hidden overflow does not scroll',
    },
    {
      code: '.class { overflow: visible; }',
      description: 'visible overflow does not scroll',
    },
    {
      code: '.class { overflow: clip; }',
      description: 'clipped overflow does not scroll',
    },
    {
      code: '.class { overflow-x: hidden; overflow-y: hidden; }',
      description: 'neither axis scrolls',
    },
    {
      code: '.class { overflow-x: auto; }',
      description:
        'only the x axis scrolls, and scrollbar-gutter affects only the vertical scrollbar',
    },
    {
      code: '.class { overflow-inline: scroll; }',
      description: 'only the inline axis scrolls',
    },
    {
      code: '.class { overflow: auto hidden; }',
      description: 'the two-value syntax scrolls only the x axis',
    },
    {
      code: '.class { overflow-x: auto; overflow-y: hidden; }',
      description: 'only the x axis scrolls, with the y axis hidden',
    },
    {
      code: 'div { overflow-anchor: auto; }',
      description: 'overflow-anchor is not overflow',
    },
    {
      code: 'div { overflow-wrap: anywhere; }',
      description: 'overflow-wrap is not overflow',
    },
  ],

  reject: [
    {
      code: '.class { «overflow: auto»; }',
      description: 'overflow auto without scrollbar-gutter',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { «overflow: scroll»; }',
      description: 'overflow scroll without scrollbar-gutter',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { «overflow-y: scroll»; }',
      description: 'overflow-y without scrollbar-gutter',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { «overflow-block: auto»; }',
      description: 'overflow-block without scrollbar-gutter',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { «overflow: hidden scroll»; }',
      description: 'the two-value syntax scrolls the y axis',
      message: messages.rejected('.class'),
    },
    {
      code: '.class { «overflow: auto scroll»; }',
      description: 'both axes of the two-value syntax scroll',
      message: messages.rejected('.class'),
    },
  ],
});

/* Values are read as keywords */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { overflow: var(--overflow); }',
      description: 'an overflow from a custom property, which is unknown',
    },
    {
      code: '.a { overflow: hidden /* auto */; }',
      description: 'auto only in a comment',
    },
    {
      code: '.a { overflow-y: autoscroll; }',
      description: 'a longer identifier that contains auto',
    },
    {
      code: '.a { overflow: auto; scrollbar-gutter: var(--gutter); }',
      description: 'any scrollbar-gutter value is an explicit choice',
    },
    {
      code: '.a { --overflow: auto; }',
      description: 'a custom property is never overflow',
    },
  ],

  reject: [
    {
      code: '.a { «overflow: overlay»; }',
      description: 'overlay, a legacy alias of auto',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: auto»; «overflow-y: scroll»; }',
      description: 'each scrollable declaration is reported in one run',
      warnings: [
        { message: messages.rejected('.a') },
        { message: messages.rejected('.a') },
      ],
    },
    {
      code: '.a { «overflow-y: auto»; overflow-x: hidden; }',
      description: 'the scrollable declaration is reported, not the last one',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: auto» !important; }',
      description: 'the range leaves out `!important`',
      message: messages.rejected('.a'),
    },
  ],
});

/* Pairing: scrollbar-gutter must apply wherever the overflow does, on the same element */
testRule({
  caseVariants: true,
  config: [true],
  parsers: ['scss', 'less'],
  ruleName: name,

  accept: [
    {
      code: '.a { overflow: auto; & { scrollbar-gutter: stable; } }',
      description: 'scrollbar-gutter in `& {}`, the same element',
    },
    {
      code: '.a { scrollbar-gutter: stable; &.b { overflow: auto; } }',
      description: 'overflow in `&.b`, which is also `.a`',
    },
    {
      code: '.a { @media (min-width: 40em) { overflow: auto; scrollbar-gutter: stable; } }',
      description: 'both share one condition',
    },
    {
      code: '.a { overflow: auto; @include gutter; }',
      description: 'an @include the plugin cannot read may set it',
    },
    {
      code: '@keyframes k { from { overflow: auto; } }',
      description: 'a keyframe is not an element',
    },
  ],

  reject: [
    {
      code: '.a { «overflow: auto»; .b { scrollbar-gutter: stable; } }',
      description:
        'scrollbar-gutter only on a nested descendant does not reserve space on .a',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: auto»; &:hover { scrollbar-gutter: stable; } }',
      description: 'scrollbar-gutter only on hover',
      message: messages.rejected('.a'),
    },
    {
      code: '.a { «overflow: auto»; @media (min-width: 40em) { scrollbar-gutter: stable; } }',
      description: 'scrollbar-gutter only from 40em',
      message: messages.rejected('.a'),
    },
    {
      code: '.p { & .a { «overflow: auto»; } }',
      description: 'a nested rule is reported once, not once per ancestor',
      message: messages.rejected('& .a'),
    },
  ],
});

testRule({
  config: [true, { y: false }],
  ruleName: name,

  accept: [
    {
      code: '.class { overflow-y: auto; }',
      description: 'overflow-y without scrollbar-gutter (check disabled)',
    },
    {
      code: '.class { overflow: auto; }',
      description: 'overflow without scrollbar-gutter (check disabled)',
    },
  ],
});

/* An option without a severity of its own takes the rule's */
testRule({
  config: [true, { severity: 'warning' }],
  ruleName: name,

  reject: [
    {
      code: '.class { overflow-y: auto; }',
      description: 'the y axis takes the rule severity',
      message: messages.rejected('.class'),
      severity: 'warning',
    },
  ],
});

/* An option's own severity overrides the rule's */
testRule({
  config: [true, { severity: 'warning', y: [true, { severity: 'error' }] }],
  ruleName: name,

  reject: [
    {
      code: '.class { overflow-y: auto; }',
      description: 'the y axis takes its own severity',
      message: messages.rejected('.class'),
      severity: 'error',
    },
  ],
});

describe('the removed `x` option', () => {
  it('is invalid', async () => {
    const { results } = await stylelint.lint({
      code: '.class { overflow-x: auto; }',
      config: {
        plugins: [requireScrollbarGutterPlugin],
        rules: { [name]: [true, { x: false }] },
      },
    });

    expect(
      results.flatMap(({ invalidOptionWarnings }) =>
        invalidOptionWarnings.map(({ text }) => text),
      ),
    ).toEqual([`Invalid option name "x" for rule "${name}"`]);
  });
});

testStandardOptions({
  reject: {
    code: '.class { overflow: auto; }',
    message: messages.rejected('.class'),
  },
  ruleName: name,
  toggles: { y: '.class { overflow-y: auto; }' },
});

testNesting({
  pair: ['overflow: auto', 'scrollbar-gutter: stable'],
  ruleName: name,
});
