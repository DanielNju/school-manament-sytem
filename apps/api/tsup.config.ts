import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  target: 'node20',
  clean: true,
  // @hsms/shared is TypeScript source in the monorepo, so bundle it into the API build
  noExternal: ['@hsms/shared'],
});
