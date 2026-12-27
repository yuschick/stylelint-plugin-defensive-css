import type { KnipConfig } from 'knip';

export default {
  // `scripts/test-compat.ts` passes this config to Stylelint's CLI by path
  entry: ['scripts/compat/stylelint.config.mjs'],
} satisfies KnipConfig;
