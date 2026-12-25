/**
 * Records the problems each rule reports on published stylesheets, with every
 * rule turned on. A count is neither good nor bad on its own: comparing two
 * versions shows where reports appeared or went away.
 */

import { readFileSync } from 'node:fs';

import type { Fixture, FixtureSyntax } from './fixtures.ts';
import { getFixtures } from './fixtures.ts';
import type { Subject } from './subject.ts';
import { getRuleNames, repositoryRequire } from './subject.ts';

// An absolute path, because Stylelint resolves a module name from its own
// location, which is a temporary folder for a published version
const customSyntaxes: Record<FixtureSyntax, string | undefined> = {
  css: undefined,
  scss: repositoryRequire.resolve('postcss-scss'),
};

interface FixtureResult {
  /** Problems reported by each rule, including rules with none */
  counts: Record<string, number>;
  /** Files that crashed a rule or failed to parse, with the first line of the error */
  errors: { file: string; message: string }[];
  fileCount: number;
  name: string;
}

async function measureFixture({
  fixture,
  ruleNames,
  subject,
}: {
  fixture: Fixture;
  ruleNames: string[];
  subject: Subject;
}): Promise<FixtureResult> {
  const counts = Object.fromEntries(ruleNames.map((ruleName) => [ruleName, 0]));
  const errors: FixtureResult['errors'] = [];
  const config = {
    plugins: subject.plugins,
    rules: Object.fromEntries(ruleNames.map((ruleName) => [ruleName, true])),
  };

  for (const file of fixture.files) {
    const relativeFile = file.slice(file.indexOf('fixtures/'));

    try {
      const { results } = await subject.linter.lint({
        code: readFileSync(file, 'utf8'),
        config,
        customSyntax: customSyntaxes[fixture.syntax],
      });

      for (const warning of results[0]?.warnings ?? []) {
        if (warning.rule === 'CssSyntaxError') {
          errors.push({ file: relativeFile, message: warning.text });
        } else if (warning.rule in counts) {
          counts[warning.rule] = (counts[warning.rule] ?? 0) + 1;
        }
      }
    } catch (unknownError) {
      errors.push({
        file: relativeFile,
        message:
          unknownError instanceof Error
            ? (unknownError.message.split('\n')[0] ?? '')
            : String(unknownError),
      });
    }
  }

  return {
    counts,
    errors,
    fileCount: fixture.files.length,
    name: fixture.name,
  };
}

export async function measureRealWorld(subject: Subject) {
  const ruleNames = getRuleNames(subject.plugins);
  const fixtures = [];

  for (const fixture of getFixtures()) {
    fixtures.push(await measureFixture({ fixture, ruleNames, subject }));
  }

  return { fixtures, ruleNames };
}

export function toRealWorldSection({
  fixtures,
  ruleNames,
}: Awaited<ReturnType<typeof measureRealWorld>>): string {
  const header = `| Rule | ${fixtures.map(({ name }) => name).join(' | ')} |`;
  const divider = `| --- |${fixtures.map(() => ' ---: |').join('')}`;
  const rows = ruleNames.map(
    (ruleName) =>
      `| \`${ruleName}\` | ${fixtures.map(({ counts }) => counts[ruleName] ?? 0).join(' | ')} |`,
  );
  const totals = `| **Total** | ${fixtures
    .map(({ counts }) =>
      Object.values(counts).reduce((total, count) => total + count, 0),
    )
    .join(' | ')} |`;
  const errors = fixtures.flatMap(({ errors: fixtureErrors, name }) =>
    fixtureErrors.map(
      ({ file, message }) => `- ${name}, \`${file}\`: ${message}`,
    ),
  );

  return `## Real-world CSS

Problems reported with every rule turned on, on published stylesheets kept in \`scripts/baseline/fixtures/\`. The SCSS column adds up all ${fixtures.find(({ name }) => name.endsWith('SCSS'))?.fileCount ?? 0} of Bootstrap's source files.

${[header, divider, ...rows, totals].join('\n')}

${errors.length > 0 ? `Errors:\n\n${errors.join('\n')}` : 'No file crashed a rule or failed to parse.'}
`;
}
