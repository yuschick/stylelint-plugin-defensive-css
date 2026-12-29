import { join } from 'node:path';

import { defineConfig } from 'vitest/config';

// eslint-disable-next-line no-restricted-imports -- FS-06: this file is what sets up the aliases
import baseConfig from '../../vitest.config.ts';

export default defineConfig({
  resolve: baseConfig.resolve,
  root: join(import.meta.dirname, '../..'),
  test: {
    include: ['src/rules/*/rule.test.ts'],
    setupFiles: [join(import.meta.dirname, 'collect-cases.ts')],
    // Leaves out the few tests a rule writes without `testRule()`
    testNamePattern: 'collects the cases of the rule',
  },
});
