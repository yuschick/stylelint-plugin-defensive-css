/**
 * Details of a test run shared by the test reporter, the run history and
 * `npm run test:history`. Node runs that script directly, so this module
 * imports nothing that needs Vitest's resolver.
 */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

/** The installed version of a package, such as the Stylelint under test */
export function getPackageVersion(packageName: string): string {
  const manifest: unknown = require(`${packageName}/package.json`);

  return typeof manifest === 'object' &&
    manifest !== null &&
    'version' in manifest &&
    typeof manifest.version === 'string'
    ? manifest.version
    : 'unknown';
}

/** A duration for people to read, such as `840 ms` or `2.31 s` */
export function formatDuration(durationMs: number): string {
  return durationMs >= 1000
    ? `${(durationMs / 1000).toFixed(2)} s`
    : `${Math.round(durationMs)} ms`;
}
