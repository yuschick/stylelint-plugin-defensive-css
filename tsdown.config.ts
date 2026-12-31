import { defineConfig } from 'tsdown';

export default defineConfig({
  clean: true,
  entry: {
    'configs/accessibility': 'src/configs/accessibility.ts',
    'configs/recommended': 'src/configs/recommended.ts',
    'configs/strict': 'src/configs/strict.ts',
    index: 'src/index.ts',
    'migrate/index': 'src/migrate/index.ts',
  },
  format: ['es'],
});
