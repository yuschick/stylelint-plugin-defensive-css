import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it, onTestFinished } from 'vitest';

import { run } from './run';

const oldConfig = {
  rules: { 'defensive-css/no-list-style-none': [true, { fix: true }] },
};
const newConfig = { rules: { 'defensive-css/no-list-style-none': true } };

// Runs `migrate` in a project with these files, and reads them afterward
function migrateProject({
  files,
  paths = [],
}: {
  files: Record<string, string>;
  paths?: string[];
}) {
  const cwd = mkdtempSync(join(tmpdir(), 'defensive-css-migrate-'));

  onTestFinished(() => {
    rmSync(cwd, { recursive: true });
  });

  for (const [name, text] of Object.entries(files)) {
    writeFileSync(join(cwd, name), text);
  }

  const result = run({ args: ['migrate', ...paths], cwd });

  return {
    ...result,
    files: Object.fromEntries(
      readdirSync(cwd).map((name) => [
        name,
        readFileSync(join(cwd, name), 'utf8'),
      ]),
    ),
  };
}

describe('run', () => {
  it.each(['  ', '\t'])('updates a JSON config, indented with %j', (indent) => {
    const { exitCode, files, output } = migrateProject({
      files: { '.stylelintrc.json': JSON.stringify(oldConfig, null, indent) },
    });

    expect(files).toEqual({
      '.stylelintrc.json': `${JSON.stringify(newConfig, null, indent)}\n`,
    });
    expect(output).toContain(
      '.stylelintrc.json: updated.\n  - defensive-css/no-list-style-none: removed `fix`.',
    );
    expect(exitCode).toBe(0);
  });

  it('updates the config in package.json, and keeps the rest', () => {
    const { files } = migrateProject({
      files: {
        'package.json': JSON.stringify({
          name: 'app',
          stylelint: oldConfig,
          version: '1.0.0',
        }),
      },
    });

    expect(files['package.json']).toBe(
      `${JSON.stringify({ name: 'app', stylelint: newConfig, version: '1.0.0' }, null, 2)}\n`,
    );
  });

  it.each([
    ['stylelint.config.mjs', 'export default { rules: {} };\n'],
    ['.stylelintrc.yaml', 'rules:\n  color-no-invalid-hex: true\n'],
    ['.stylelintrc', 'rules:\n  color-no-invalid-hex: true\n'],
    ['.stylelintrc.json', '{\n  // A comment\n  "rules": {}\n}\n'],
  ])('leaves %s alone, and lists what to change', (name, text) => {
    const { exitCode, files, output } = migrateProject({
      files: { [name]: text },
    });

    expect(files).toEqual({ [name]: text });
    expect(output).toContain(`${name}: not changed`);
    expect(output.match(/^ {2}- defensive-css/gm)).toHaveLength(6);
    expect(exitCode).toBe(0);
  });

  it('leaves a config with nothing to change as it was written', () => {
    const files = { '.stylelintrc.json': '{"rules":{}}' };
    const result = migrateProject({ files });

    expect(result.files).toEqual(files);
    expect(result.output).toContain('nothing to change');
  });

  it('updates only the configs it is given', () => {
    const text = JSON.stringify(oldConfig, null, 2);
    const { files } = migrateProject({
      files: { '.stylelintrc.json': text, 'shared.json': text },
      paths: ['shared.json'],
    });

    expect(files).toEqual({
      '.stylelintrc.json': text,
      'shared.json': `${JSON.stringify(newConfig, null, 2)}\n`,
    });
  });

  it('fails without a config, and ignores other files', () => {
    const { exitCode, output } = migrateProject({
      files: { '.stylelintignore': 'dist', 'package.json': '{"name":"app"}' },
    });

    expect(output).toContain('There is no Stylelint config in this folder');
    expect(exitCode).toBe(1);
  });

  it('fails for a config it cannot read, and still updates the others', () => {
    const { exitCode, files, output } = migrateProject({
      files: { 'shared.json': JSON.stringify(oldConfig) },
      paths: ['missing.json', 'shared.json'],
    });

    expect(output).toContain('missing.json: ENOENT');
    expect(files['shared.json']).toContain('no-list-style-none": true');
    expect(exitCode).toBe(1);
  });

  it.each([
    { args: [], exitCode: 1 },
    { args: ['--help'], exitCode: 0 },
    { args: ['migrate', '--help'], exitCode: 0 },
    { args: ['migrate', '--dry-run'], exitCode: 1 },
  ])('explains its usage for $args', ({ args, exitCode }) => {
    const result = run({ args, cwd: tmpdir() });

    expect(result.output).toContain(
      'Usage: npx stylelint-plugin-defensive-css',
    );
    expect(result.exitCode).toBe(exitCode);
  });
});
