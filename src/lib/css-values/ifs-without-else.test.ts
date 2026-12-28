import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { getIfsWithoutElse } from './ifs-without-else';

function getIfs(value: string): string[] {
  const decl = postcss.decl({ prop: 'color', value });

  return getIfsWithoutElse(decl).map(({ end, start }) =>
    value.slice(start, end),
  );
}

describe('getIfsWithoutElse', () => {
  it.each([
    ['if(style(--a: 1): red)', ['if(style(--a: 1): red)']],
    ['IF(media(print): red;)', ['IF(media(print): red;)']],
    ['1px if(style(--a): 2px) 3px', ['if(style(--a): 2px)']],
    ['calc(1px + if(style(--a): 2px))', ['if(style(--a): 2px)']],
    [
      'if(style(--a): if(style(--b): red); else: blue)',
      ['if(style(--b): red)'],
    ],
    [
      'if(style(--a): if(style(--b): red; else: blue))',
      ['if(style(--a): if(style(--b): red; else: blue))'],
    ],
    ['if(style(--a: else): else)', ['if(style(--a: else): else)']],
    ['if(style(--a): red; else blue)', ['if(style(--a): red; else blue)']],
    ['if(style(--a: var(--b)): red)', ['if(style(--a: var(--b)): red)']],
  ])('finds each one in `%s`', (value, expected) => {
    expect(getIfs(value)).toEqual(expected);
  });

  it.each([
    'if(style(--a): red; else: blue)',
    'if(else: blue; style(--a): red)',
    'if(style(--a): red; /**/ ELSE /**/ : blue;)',
    'if(style(--a): red; else:)',
    'if(else: red)',
    'if()',
    'if($a, red, blue)',
    'if((@a = b), red, blue)',
    'if(var(--condition): red)',
    'if(sass($a): red)',
    'if(not (sass($a) or sass($b)): red)',
    'if(style(--a): red; $b: blue)',
    'gif(style(--a): red)',
    '"if(style(--a): red)"',
    'url(if(style(--a):red))',
    'if(style(--a): red',
  ])('finds nothing in `%s`', (value) => {
    expect(getIfs(value)).toEqual([]);
  });
});
