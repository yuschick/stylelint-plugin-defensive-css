import type { Declaration } from 'postcss';
import postcss from 'postcss';
import scss from 'postcss-scss';
import { describe, expect, it } from 'vitest';

import { uncoveredTriggers } from './uncovered-triggers';

interface ToPairOptions {
  requirement: string;
  trigger: string;
}

function toPair({ requirement, trigger }: ToPairOptions) {
  return {
    isRequirement: ({ prop }: Declaration) => prop === requirement,
    isTrigger: ({ prop }: Declaration) => prop === trigger,
    requirement,
  };
}

// `top` needs `left`, and `right` or `top` needs `bottom`
const pairs = [
  toPair({ requirement: 'left', trigger: 'top' }),
  toPair({ requirement: 'bottom', trigger: 'top' }),
  toPair({ requirement: 'bottom', trigger: 'right' }),
];

// Each uncovered trigger as `selector: declaration needs requirement`
function getUncovered(css: string): string[] {
  return [...uncoveredTriggers({ pairs, root: scss.parse(css) })].map(
    ({ pair, ruleNode, trigger }) =>
      `${ruleNode.selector}: ${trigger.toString()} needs ${pair.requirement}`,
  );
}

describe('uncoveredTriggers', () => {
  it('gives each trigger without its requirement, in source order', () => {
    expect(getUncovered('.a { right: 0; top: 0 } .b { top: 1px }')).toEqual([
      '.a: right: 0 needs bottom',
      '.a: top: 0 needs left',
      '.b: top: 1px needs left',
    ]);
  });

  it('gives a trigger once, for the first pair that is uncovered', () => {
    expect(getUncovered('.a { top: 0; left: 0 }')).toEqual([
      '.a: top: 0 needs bottom',
    ]);
  });

  it.each([
    ['its own rule', '.a { top: 0; left: 0; bottom: 0 }'],
    ['a nested `& {}`', '.a { top: 0; & { left: 0; bottom: 0 } }'],
    ['a parent it narrows', '.a { left: 0; bottom: 0; &.b { top: 0 } }'],
    [
      'a condition that always applies with it',
      '@media print { .a { left: 0; bottom: 0; @media (width > 1px) { top: 0 } } }',
    ],
  ])('takes a requirement from %s', (_source, css) => {
    expect(getUncovered(css)).toEqual([]);
  });

  it('gives a trigger that applies where its requirement does not', () => {
    expect(getUncovered('.a { right: 0; @media print { bottom: 0 } }')).toEqual(
      ['.a: right: 0 needs bottom'],
    );
  });

  it('gives a trigger in a nested `& {}` once, for its parent', () => {
    expect(getUncovered('.a { & { right: 0 } }')).toEqual([
      '.a: right: 0 needs bottom',
    ]);
  });

  it('does not take a requirement from a different element', () => {
    expect(getUncovered('.a { bottom: 0; .b { right: 0 } }')).toEqual([
      '.b: right: 0 needs bottom',
    ]);
  });

  it.each([
    ['the rule', '.a { right: 0; @include b; }'],
    ['a parent it narrows', '.a { @include b; &.b { right: 0 } }'],
  ])('leaves out a trigger when %s has unreadable content', (_place, css) => {
    expect(getUncovered(css)).toEqual([]);
  });

  it('leaves out a trigger when its condition cannot be compared', () => {
    expect(
      getUncovered('.a { right: 0; @media (--wide) { bottom: 0 } }'),
    ).toEqual([]);
  });

  it('gives nothing without pairs', () => {
    const root = postcss.parse('.a { top: 0 }');

    expect([...uncoveredTriggers({ pairs: [], root })]).toEqual([]);
  });
});
