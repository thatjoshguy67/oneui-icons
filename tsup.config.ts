import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  // Whitespace minification strips the pure annotations needed by downstream bundlers.
  minifyIdentifiers: true,
  minifySyntax: true,
  treeshake: true,
  splitting: false,
  outDir: 'dist',
});
