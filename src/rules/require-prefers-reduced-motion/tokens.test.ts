import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import stylelint from 'stylelint';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { parseRangeMarkers } from '@package-test/range-markers';

import { requirePrefersReducedMotionPlugin } from './index';
import { messages, name } from './meta';
import { getReferenceDefinitions } from './tokens';

const tokens = `
  :root {
    --fast: 100ms;
    --alias: var(--fast);
    --none: 0s;
    --motion: transform 1s, opacity 2s;
    --themed: 1s;
    --cycle: var(--cycle-back);
    --cycle-back: var(--cycle);
    --reduced: 1s;
    --prop: Transform;
  }
  .dark { --themed: 2s; --fast: 100ms; }
  @media (prefers-reduced-motion: no-preference) { :root { --welcome: 1s; } }
  @media (prefers-reduced-motion: reduce) { :root { --reduced: 0s; } }
`;

const hasReferenceFiles = await findReferenceFilesSupport();

// Stylelint has them since 17.9, and ignores the property before that
async function findReferenceFilesSupport(): Promise<boolean> {
  const { results } = await stylelint.lint({
    code: 'a {}',
    config: { rules: {} },
  });
  const postcssResult = results[0]?._postcssResult;

  return (
    postcssResult !== undefined && 'referenceRoots' in postcssResult.stylelint
  );
}

describe('with referenceFiles', () => {
  let directory = '';

  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'reference-files-'));
    writeFileSync(join(directory, 'tokens.css'), tokens);
  });

  afterAll(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  async function lint({
    code,
    hasTokens = true,
  }: {
    code: string;
    hasTokens?: boolean;
  }) {
    const { results } = await stylelint.lint({
      code,
      config: {
        plugins: [requirePrefersReducedMotionPlugin],
        rules: { [name]: true },
        ...(hasTokens && { referenceFiles: join(directory, 'tokens.css') }),
      },
    });

    return results[0]?.warnings ?? [];
  }

  it.runIf(hasReferenceFiles).each([
    ['.a { transition: transform var(--fast); }', 'transform'],
    ['.a { transition: transform VAR(--fast); }', 'transform'],
    ['.a { transition: transform var(--alias); }', 'transform'],
    ['.a { transition: transform var(--fast, 0s); }', 'transform'],
    ['.a { transition: opacity 1s, transform var(--fast); }', 'transform'],
    ['.a { transition: var(--motion); }', 'transform'],
    ['.a { transition: var(--prop) 1s; }', 'Transform'],
    [
      '.a { transition-property: scale; transition-duration: var(--fast); }',
      'scale',
    ],
  ])('reports %s', async (code, property) => {
    const warnings = await lint({ code });

    expect(warnings.map(({ text }) => text)).toEqual([
      messages.transition(property),
    ]);
    await expect(lint({ code, hasTokens: false })).resolves.toEqual([]);
  });

  it
    .runIf(hasReferenceFiles)
    .each([
      ['.a { animation: «spin var(--fast) linear»; }'],
      ['.a { animation: «spin linear var(--fast)»; }'],
      ['.a { transition: opacity var(--fast), «transform» var(--fast); }'],
      ['.a { transition: «var(--motion)»; }'],
      ['.a { transition: color 1s, «var(--motion)», fill 1s; }'],
      ['.a { animation: a var(--none), «b 1s»; }'],
      ['.a { transition: «transform» var(--fast) var(--unknown); }'],
    ])('reports the range as written in %s', async (writtenCode) => {
    const { code, ranges } = parseRangeMarkers(writtenCode);

    await expect(lint({ code })).resolves.toMatchObject(ranges);
  });

  it.each([
    ['.a { transition: transform var(--none); }', 'a token of zero'],
    ['.a { transition: transform var(--other); }', 'an undefined token'],
    ['.a { transition: transform var(--themed); }', 'two values'],
    ['.a { transition: transform var(--cycle); }', 'a cycle'],
    [
      '.a { transition: transform var(--reduced); }',
      'a token reset for reduce',
    ],
    ['.a { transition: transform var(--welcome); }', 'a token only for motion'],
    ['.a { transition: transform calc(var(--fast) * 2); }', 'a calculation'],
    ['.a { transition: opacity var(--fast); }', 'a safe property'],
    [
      '.a { --fast: 0s; transition: transform var(--fast); }',
      'another value in the file itself',
    ],
    [
      '@media (prefers-reduced-motion: no-preference) { .a { transition: transform var(--fast); } }',
      'a guard',
    ],
    [
      '.a { transition: transform var(--fast); } @media (prefers-reduced-motion: reduce) { .a { transition: none; } }',
      'motion turned off for reduce',
    ],
  ])('allows %s: %s', async (code) => {
    await expect(lint({ code })).resolves.toEqual([]);
  });
});

it('has no definitions without reference files', () => {
  expect(getReferenceDefinitions({ referenceRoots: undefined }).size).toBe(0);
});
