import { config } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

// Load the repo-root .env (when run from apps/api) and fall back to a local .env
config({ path: resolve(process.cwd(), '../../.env') });
config();

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  MFA_ENCRYPTION_KEY: z.string().min(32).optional(),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().default(7),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@school.local'),
  SEED_ADMIN_PASSWORD: z.string().min(12).default('ChangeMe!12345'),
  RESEND_API_KEY: z.string().optional(),
  MAIL_FROM: z.string().default('HSMS <no-reply@example.com>'),
  WEB_ORIGIN: z.string().url().default('http://localhost:5173'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}
export const env = parsed.data;
