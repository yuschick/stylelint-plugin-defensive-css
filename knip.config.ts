import type { KnipConfig } from 'knip';

export default {
  // Configs passed by path, to Stylelint's CLI by `scripts/test-compat.ts` and
  // to Vitest by `scripts/baseline/correctness.ts`
  entry: [
    'scripts/baseline/collect-cases.config.ts',
    'scripts/baseline/collect-cases.ts',
    'scripts/compat/stylelint.config.mjs',
  ],
} satisfies KnipConfig;
