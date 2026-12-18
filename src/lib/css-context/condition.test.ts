import type * as MediaQueryListParser from '@csstools/media-query-list-parser';
import type { AtRule, Declaration } from 'postcss';
import postcss from 'postcss';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Condition } from './condition';
import { getCondition } from './condition';

const HOVER_MEDIA = '@media (hover: hover) { .a { color: red } }';

function getDeclAndMedia(css: string): { atRule: AtRule; decl: Declaration } {
  const root = postcss.parse(css);
  const atRule = root.first;
  let decl: Declaration | undefined;

  root.walkDecls((match) => {
    decl = match;
  });

  if (atRule?.type !== 'atrule' || !decl) {
    throw new Error('Expected an at-rule around a declaration');
  }

  return { atRule, decl };
}

// `getCondition()` always combines the at-rules with `and`
function findFirstOperand(condition: Condition): Condition | undefined {
  return condition.kind === 'and' ? condition.operands[0] : undefined;
}

afterEach(() => {
  vi.doUnmock('@csstools/media-query-list-parser');
  vi.resetModules();
});

describe('getCondition', () => {
  it('reads a feature into the condition', () => {
    expect(getCondition(getDeclAndMedia(HOVER_MEDIA).decl)).toEqual({
      kind: 'and',
      operands: [
        {
          kind: 'or',
          operands: [{ feature: 'hover', kind: 'feature', value: 'hover' }],
        },
      ],
    });
  });

  it('skips at-rules without a condition', () => {
    const { decl } = getDeclAndMedia('@layer base { .a { color: red } }');

    expect(getCondition(decl)).toEqual({ kind: 'and', operands: [] });
  });

  it('parses each at-rule once while its params stay the same', () => {
    const { atRule, decl } = getDeclAndMedia(HOVER_MEDIA);
    const firstParse = findFirstOperand(getCondition(decl));

    expect(findFirstOperand(getCondition(decl))).toBe(firstParse);

    atRule.params = '(hover: none)';

    const secondParse = findFirstOperand(getCondition(decl));

    expect(secondParse).not.toBe(firstParse);
    expect(secondParse).toEqual({
      kind: 'or',
      operands: [{ feature: 'hover', kind: 'feature', value: 'none' }],
    });
  });

  it('is unknown when the parser reports an error', () => {
    // PostCSS can't parse a block after these params, so they're set directly
    const { atRule, decl } = getDeclAndMedia(HOVER_MEDIA);

    atRule.params = '(hover: hover]';

    expect(findFirstOperand(getCondition(decl))).toEqual({ kind: 'unknown' });
  });

  it('is unknown when the parser throws', async () => {
    // The setup file already loaded the module, so it's loaded again after mocking
    vi.resetModules();
    vi.doMock('@csstools/media-query-list-parser', async (importOriginal) => ({
      ...(await importOriginal<typeof MediaQueryListParser>()),
      parse: () => {
        throw new Error('Parser failure');
      },
    }));

    const { getCondition: getConditionWithFailingParser } =
      await import('./condition');

    expect(
      findFirstOperand(
        getConditionWithFailingParser(getDeclAndMedia(HOVER_MEDIA).decl),
      ),
    ).toEqual({ kind: 'unknown' });
  });
});
