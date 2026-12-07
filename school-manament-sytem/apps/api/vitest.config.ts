import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgres://test:test@localhost:5432/test',
      JWT_SECRET: 'test-secret-test-secret-test-secret-123456',
      JWT_REFRESH_SECRET: 'test-refresh-test-refresh-test-refresh-1',
      CORS_ORIGIN: 'http://localhost:5173',
    },
  },
});
