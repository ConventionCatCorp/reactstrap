import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

const external = [
  ...Object.keys(pkg.dependencies),
  ...Object.keys(pkg.peerDependencies),
];

export default defineConfig({
  build: {
    lib: {
      entry: { index: 'src/index.ts', datepicker: 'src/datepicker.ts' },
      formats: ['es'],
    },
    sourcemap: true,
    minify: false,
    rolldownOptions: {
      external: (id) =>
        external.some((d) => id === d || id.startsWith(`${d}/`)),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
  test: {
    environment: 'jsdom',
    // One jsdom per worker, per-file VM context: ~2.5x faster than recreating jsdom per file.
    pool: 'vmThreads',
    globals: true,
    setupFiles: ['src/__tests__/setup.ts'],
    clearMocks: true,
    // Inlined so the `@floating-ui/dom` mock in setup.ts reaches its import of computePosition.
    server: { deps: { inline: ['@floating-ui/react-dom'] } },
    include: ['src/**/*.spec.{ts,tsx}'],
    coverage: {
      reporter: ['text', 'lcov'],
      include: ['src/**'],
      exclude: ['src/__tests__/**', 'src/testUtils.tsx'],
    },
  },
});
