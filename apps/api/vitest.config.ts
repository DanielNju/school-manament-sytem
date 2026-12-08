import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.DATABASE_URL ?? 'postgres://hsms:hsms@localhost:5432/hsms',
      HSMS_INTEGRATION: process.env.HSMS_INTEGRATION ?? '0',
      JWT_SECRET: 'test-secret-test-secret-test-secret-123456',
      JWT_REFRESH_SECRET: 'test-refresh-test-refresh-test-refresh-1',
      CORS_ORIGIN: 'http://localhost:5173',
    },
  },
});
