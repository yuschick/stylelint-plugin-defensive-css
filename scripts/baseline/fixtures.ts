/**
 * The real-world stylesheets the baseline lints, from `fixtures/`, whose
 * README gives each package's source and license.
 */

import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const FIXTURES_DIR = join(import.meta.dirname, 'fixtures');

export type FixtureSyntax = 'css' | 'scss';

export interface Fixture {
  /** Absolute paths, sorted */
  files: string[];
  name: string;
  syntax: FixtureSyntax;
}

// Every `.scss` file under a folder, at any depth
function getScssFiles(folder: string): string[] {
  return readdirSync(join(FIXTURES_DIR, folder), {
    recursive: true,
    withFileTypes: true,
  })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.scss'))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
}

export function getFixtures(): Fixture[] {
  return [
    {
      files: [join(FIXTURES_DIR, 'bootstrap/bootstrap.css')],
      name: 'Bootstrap 5.3.9',
      syntax: 'css',
    },
    {
      files: getScssFiles('bootstrap/scss'),
      name: 'Bootstrap 5.3.9 SCSS',
      syntax: 'scss',
    },
    {
      files: [join(FIXTURES_DIR, 'open-props/open-props.min.css')],
      name: 'Open Props 1.7.23',
      syntax: 'css',
    },
    {
      files: [join(FIXTURES_DIR, 'pico/pico.css')],
      name: 'Pico 2.1.1',
      syntax: 'css',
    },
    {
      files: [join(FIXTURES_DIR, 'modern-normalize/modern-normalize.css')],
      name: 'modern-normalize 3.0.1',
      syntax: 'css',
    },
  ];
}
