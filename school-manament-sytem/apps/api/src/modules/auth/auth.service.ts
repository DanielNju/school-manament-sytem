import bcrypt from 'bcryptjs';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { and, eq, or } from 'drizzle-orm';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { db } from '../../db/client';
import { refreshTokens, users } from '../../db/schema';
import { AppError, unauthenticated } from '../../utils/errors';

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;
const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');

// Constant-time-ish dummy hash so unknown users cost the same as wrong passwords
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export interface Tokens {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  refreshExpiresAt: Date;
}
export interface Ctx {
  ip?: string;
  userAgent?: string;
}

const signAccess = (userId: string) =>
  jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL_SECONDS });

async function issueRefresh(userId: string, familyId: string, ctx: Ctx) {
  const raw = randomBytes(48).toString('base64url');
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000);
  await db.insert(refreshTokens).values({
    userId,
    tokenHash: sha256(raw),
    familyId,
    expiresAt,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
  });
  return { raw, expiresAt };
}

export async function login(identifier: string, password: string, ctx: Ctx) {
  const id = identifier.trim().toLowerCase();
  const [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.email, id), eq(users.phone, identifier.trim())))
    .limit(1);

  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw unauthenticated('Invalid credentials');
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new AppError(429, 'RATE_LIMITED', 'Account temporarily locked. Try again later.');
  }

  const ok = user.status === 'active' && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) {
    const failed = user.failedAttempts + 1;
    await db
      .update(users)
      .set(
        failed >= MAX_FAILED
          ? { failedAttempts: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
          : { failedAttempts: failed },
      )
      .where(eq(users.id, user.id));
    throw unauthenticated('Invalid credentials');
  }

  await db
    .update(users)
    .set({ failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() })
    .where(eq(users.id, user.id));

  const refresh = await issueRefresh(user.id, randomUUID(), ctx);
  const tokens: Tokens = {
    accessToken: signAccess(user.id),
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
    refreshToken: refresh.raw,
    refreshExpiresAt: refresh.expiresAt,
  };
  return { user, tokens };
}

/** Rotating refresh with reuse detection: replaying a used token revokes the whole family. */
export async function refresh(rawToken: string, ctx: Ctx): Promise<Tokens> {
  const [row] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, sha256(rawToken)))
    .limit(1);
  if (!row) throw unauthenticated('Invalid session');

  if (row.revokedAt) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(refreshTokens.familyId, row.familyId));
    throw unauthenticated('Session no longer valid');
  }
  if (row.expiresAt < new Date()) throw unauthenticated('Session expired');

  const [user] = await db.select().from(users).where(eq(users.id, row.userId)).limit(1);
  if (!user || user.status !== 'active') throw unauthenticated('Account not available');

  await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.id, row.id));
  const next = await issueRefresh(user.id, row.familyId, ctx);
  return {
    accessToken: signAccess(user.id),
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
    refreshToken: next.raw,
    refreshExpiresAt: next.expiresAt,
  };
}

export async function logout(rawToken: string | undefined) {
  if (!rawToken) return;
  const [row] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, sha256(rawToken)))
    .limit(1);
  if (row) {
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(and(eq(refreshTokens.familyId, row.familyId)));
  }
}
