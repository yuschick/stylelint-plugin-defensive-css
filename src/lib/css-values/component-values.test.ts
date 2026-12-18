import type * as CssParserAlgorithms from '@csstools/css-parser-algorithms';
import postcss from 'postcss';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getComponentValues } from './component-values';

function getDecl(value: string) {
  return postcss.decl({ prop: 'width', value });
}

afterEach(() => {
  vi.doUnmock('@csstools/css-parser-algorithms');
  vi.resetModules();
});

describe('getComponentValues', () => {
  it('gives each part before its contents, with what surrounds it', () => {
    const parts = getComponentValues(getDecl('a CALC((b /* c */ + d))'));

    expect(
      parts.map(({ componentValue, containers, next, previous }) => [
        containers.join(' '),
        previous?.toString(),
        componentValue.toString(),
        next?.toString(),
      ]),
    ).toEqual([
      ['', undefined, 'a', 'CALC((b /* c */ + d))'],
      ['', 'a', 'CALC((b /* c */ + d))', undefined],
      ['calc', undefined, '(b /* c */ + d)', undefined],
      ['calc (', undefined, 'b', '+'],
      ['calc (', 'b', '+', 'd'],
      ['calc (', '+', 'd', undefined],
    ]);
  });

  it('gives nothing when the parser throws', async () => {
    // The setup file already loaded the module, so it's loaded again after mocking
    vi.resetModules();
    vi.doMock('@csstools/css-parser-algorithms', async (importOriginal) => ({
      ...(await importOriginal<typeof CssParserAlgorithms>()),
      parseListOfComponentValues: () => {
        throw new Error('Parser failure');
      },
    }));

    const { getComponentValues: getWithFailingParser } =
      await import('./component-values');

    expect(getWithFailingParser(getDecl('1px'))).toEqual([]);
  });
});
