import { resolve } from 'node:path';

import { defineConfig } from 'vitest/config';

function fromRoot(path: string) {
  return resolve(import.meta.dirname, path);
}

export default defineConfig({
  resolve: {
    // Keep in sync with `paths` in tsconfig.json
    alias: {
      '@package-configs': fromRoot('src/configs'),
      '@package-lib': fromRoot('src/lib'),
      '@package-rules': fromRoot('src/rules'),
      '@package-utils': fromRoot('src/utils'),
    },
  },
  test: {
    coverage: {
      // Measured on every run, so a gap fails `npm test` rather than a later CI step
      enabled: true,
      include: ['src/lib/**/*.ts'],
      exclude: ['**/*.test.ts'],
      provider: 'v8',
      // Lists only files below full coverage, so a passing run stays quiet
      reporter: [['text', { skipFull: true }]],
      thresholds: {
        'src/lib/css-context/**': {
          branches: 100,
          functions: 100,
          lines: 100,
          statements: 100,
        },
      },
    },
    setupFiles: [fromRoot('vitest.setup.ts')],
  },
});
