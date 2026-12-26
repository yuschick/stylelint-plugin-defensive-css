/**
 * Records what installing the plugin costs: the published tarball, what an
 * install adds to `node_modules`, and the JavaScript it ships. Stylelint is a
 * peer dependency, so it is left out of every number.
 */

import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import type { Subject } from './subject.ts';
import {
  isRecord,
  makeTempDir,
  PACKAGE_NAME,
  readJson,
  removeDir,
  ROOT,
  runNpm,
} from './subject.ts';

/** A JavaScript file the plugin ships, such as `index.mjs` or `index.cjs`, but not `index.d.mts` */
const javascriptFilePattern = /\.[cm]?js$/;

/** A type declaration file, such as `index.d.mts` */
const declarationFilePattern = /\.d\.[cm]?ts$/;

interface PackResult {
  entryCount: number;
  filename: string;
  size: number;
  unpackedSize: number;
}

function isPackResult(value: unknown): value is PackResult {
  return (
    isRecord(value) &&
    typeof value.entryCount === 'number' &&
    typeof value.filename === 'string' &&
    typeof value.size === 'number' &&
    typeof value.unpackedSize === 'number'
  );
}

function getPackResult({
  args,
  cwd,
}: {
  args: string[];
  cwd: string;
}): PackResult {
  const output: unknown = JSON.parse(
    runNpm({ args: ['pack', '--json', ...args], cwd }),
  );
  const result: unknown = Array.isArray(output) ? output[0] : undefined;

  if (!isPackResult(result)) {
    throw new TypeError('npm pack returned an unexpected result');
  }

  return result;
}

function getFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

function getSize(dir: string): number {
  return getFiles(dir).reduce((total, file) => total + lstatSync(file).size, 0);
}

// Every folder in `node_modules` with a `package.json` of its own, including
// scoped and nested packages
function getInstalledPackages(nodeModulesDir: string): string[] {
  return readdirSync(nodeModulesDir, { recursive: true, withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name === 'package.json' &&
        /node_modules\/(@[^/]+\/)?[^/@]+$/.test(entry.parentPath),
    )
    .map((entry) => entry.parentPath);
}

function getExportConditions(exportsField: unknown): string[] {
  if (!isRecord(exportsField)) {
    return [];
  }

  const conditions = Object.values(exportsField).flatMap((target) =>
    isRecord(target) ? Object.keys(target) : [],
  );

  return [...new Set(conditions)].sort();
}

function getDependencyNames(field: unknown): string[] {
  return isRecord(field) ? Object.keys(field).sort() : [];
}

export function measureBundle(subject: Subject) {
  const installDir = makeTempDir('package');

  try {
    const isLocal = subject.version === 'local';
    const packed = isLocal
      ? getPackResult({ args: ['--pack-destination', installDir], cwd: ROOT })
      : getPackResult({
          args: ['--dry-run', `${PACKAGE_NAME}@${subject.version}`],
          cwd: installDir,
        });
    const installSpec = isLocal
      ? join(installDir, packed.filename)
      : `${PACKAGE_NAME}@${subject.version}`;

    runNpm({
      args: [
        'install',
        '--no-save',
        '--no-package-lock',
        '--ignore-scripts',
        '--legacy-peer-deps',
        installSpec,
      ],
      cwd: installDir,
    });

    const nodeModulesDir = join(installDir, 'node_modules');
    const packageDir = join(nodeModulesDir, PACKAGE_NAME);
    const manifest = readJson(join(packageDir, 'package.json'));
    const files = getFiles(packageDir);
    const javascriptFiles = files.filter((file) =>
      javascriptFilePattern.test(file),
    );

    return {
      install: {
        packageCount: getInstalledPackages(nodeModulesDir).length,
        size: getSize(nodeModulesDir),
      },
      javascript: {
        fileCount: javascriptFiles.length,
        gzipSize: javascriptFiles.reduce(
          (total, file) => total + gzipSync(readFileSync(file)).length,
          0,
        ),
        size: javascriptFiles.reduce(
          (total, file) => total + lstatSync(file).size,
          0,
        ),
      },
      manifest: {
        dependencies: getDependencyNames(
          isRecord(manifest) ? manifest.dependencies : undefined,
        ),
        engines: isRecord(manifest) ? manifest.engines : undefined,
        exportConditions: getExportConditions(
          isRecord(manifest) ? manifest.exports : undefined,
        ),
        hasTypes: files.some((file) => declarationFilePattern.test(file)),
        peerDependencies: isRecord(manifest)
          ? manifest.peerDependencies
          : undefined,
      },
      tarball: {
        fileCount: packed.entryCount,
        size: packed.size,
        unpackedSize: packed.unpackedSize,
      },
    };
  } finally {
    removeDir(installDir);
  }
}

function toKilobytes(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

// Pipes in a range such as `^17 || ^18` would split a table cell
function toTableCode(value: unknown): string {
  return typeof value === 'string'
    ? `\`${value.replaceAll('|', '\\|')}\``
    : 'Not declared';
}

export function toBundleSection(
  baseline: ReturnType<typeof measureBundle>,
): string {
  const { install, javascript, manifest, tarball } = baseline;

  return `## Bundle and install

What installing the plugin costs, without Stylelint, which is a peer dependency.

| Measure | Result |
| :-- | :-- |
| Tarball | ${toKilobytes(tarball.size)} |
| Unpacked | ${toKilobytes(tarball.unpackedSize)}, ${tarball.fileCount} files |
| Installed \`node_modules\` | ${toKilobytes(install.size)}, ${install.packageCount} packages |
| Shipped JavaScript | ${toKilobytes(javascript.size)}, ${toKilobytes(javascript.gzipSize)} gzipped, ${javascript.fileCount} files |
| Runtime dependencies | ${manifest.dependencies.map((name) => `\`${name}\``).join(', ') || 'None'} |
| Module conditions | ${manifest.exportConditions.map((condition) => `\`${condition}\``).join(', ')} |
| Type declarations | ${manifest.hasTypes ? 'Yes' : 'No'} |
| Stylelint peer range | ${toTableCode(isRecord(manifest.peerDependencies) ? manifest.peerDependencies.stylelint : undefined)} |
| Node engines | ${toTableCode(isRecord(manifest.engines) ? manifest.engines.node : undefined)} |
`;
}
