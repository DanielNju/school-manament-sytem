import bcrypt from 'bcryptjs';
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { and, eq, gt, or } from 'drizzle-orm';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { db } from '../../db/client';
import { refreshTokens, users } from '../../db/schema';
import { AppError, unauthenticated } from '../../utils/errors';
import { logger } from '../../utils/logger';

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;
const RESET_TOKEN_TTL_MINUTES = 30;
const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');
const mfaKey = () => createHash('sha256').update(env.MFA_ENCRYPTION_KEY ?? env.JWT_SECRET).digest();
const base32 = (bytes: Buffer) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = 0; let value = 0; let out = '';
  for (const byte of bytes) { value = (value << 8) | byte; bits += 8; while (bits >= 5) { out += alphabet[(value >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits) out += alphabet[(value << (5 - bits)) & 31]; return out;
};
const fromBase32 = (text: string) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = 0; let value = 0; const out: number[] = [];
  for (const c of text.replace(/=+$/,'').toUpperCase()) { const n = alphabet.indexOf(c); if (n < 0) throw new Error('Invalid base32'); value = (value << 5) | n; bits += 5; if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(out);
};
const encryptSecret = (secret: string) => { const iv = randomBytes(12); const cipher = createCipheriv('aes-256-gcm', mfaKey(), iv); const data = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]); return `${iv.toString('base64url')}.${cipher.getAuthTag().toString('base64url')}.${data.toString('base64url')}`; };
const decryptSecret = (value: string) => { const [iv, tag, data] = value.split('.'); const decipher = createDecipheriv('aes-256-gcm', mfaKey(), Buffer.from(iv!, 'base64url')); decipher.setAuthTag(Buffer.from(tag!, 'base64url')); return Buffer.concat([decipher.update(Buffer.from(data!, 'base64url')), decipher.final()]).toString('utf8'); };
function validTotp(secret: string, code: string) {
  if (!/^\d{6}$/.test(code)) return false;
  const counter = Math.floor(Date.now() / 30_000);
  for (let offset = -1; offset <= 1; offset++) {
    const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(counter + offset));
    const digest = createHmac('sha1', fromBase32(secret)).update(msg).digest(); const pos = digest[digest.length - 1]! & 15;
    const value = ((digest[pos]! & 127) << 24) | (digest[pos + 1]! << 16) | (digest[pos + 2]! << 8) | digest[pos + 3]!;
    if ((value % 1_000_000).toString().padStart(6, '0') === code) return true;
  }
  return false;
}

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

export async function login(identifier: string, password: string, ctx: Ctx, twoFactorCode?: string) {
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

  if (user.twofaEnabled && (!user.twofaSecretEnc || !twoFactorCode || !validTotp(decryptSecret(user.twofaSecretEnc), twoFactorCode))) {
    throw unauthenticated('Invalid credentials or authenticator code');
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

export async function beginTwoFactor(userId: string) {
  const [user] = await db.select({ email: users.email, twofaEnabled: users.twofaEnabled }).from(users).where(eq(users.id, userId)).limit(1);
  if (!user) throw unauthenticated('Account not available');
  if (user.twofaEnabled) throw new AppError(409, 'TWO_FACTOR_ENABLED', 'Two-factor authentication is already enabled');
  const secret = base32(randomBytes(20));
  await db.update(users).set({ twofaSecretEnc: encryptSecret(secret) }).where(eq(users.id, userId));
  return { secret, otpauthUrl: `otpauth://totp/${encodeURIComponent('HSMS:' + (user.email ?? userId))}?secret=${secret}&issuer=HSMS&algorithm=SHA1&digits=6&period=30` };
}

export async function confirmTwoFactor(userId: string, code: string) {
  const [user] = await db.select({ secret: users.twofaSecretEnc }).from(users).where(eq(users.id, userId)).limit(1);
  if (!user?.secret || !validTotp(decryptSecret(user.secret), code)) throw new AppError(400, 'INVALID_CODE', 'Authenticator code is invalid');
  await db.update(users).set({ twofaEnabled: true }).where(eq(users.id, userId));
}

export async function disableTwoFactor(userId: string, password: string, code: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user || !(await bcrypt.compare(password, user.passwordHash)) || !user.twofaSecretEnc || !validTotp(decryptSecret(user.twofaSecretEnc), code)) throw new AppError(400, 'INVALID_CREDENTIALS', 'Password or authenticator code is incorrect');
  await db.update(users).set({ twofaEnabled: false, twofaSecretEnc: null }).where(eq(users.id, userId));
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

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) throw unauthenticated('Account not available');

  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) throw new AppError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect');

  const newHash = await bcrypt.hash(newPassword, 12);
  await db
    .update(users)
    .set({
      passwordHash: newHash,
      mustChangePassword: false,
      failedAttempts: 0,
      lockedUntil: null,
    })
    .where(eq(users.id, userId));

  // Revoke all refresh tokens for this user (force re-login on other devices)
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.userId, userId));
}

export async function forgotPassword(identifier: string) {
  // Always return success to prevent user enumeration
  const id = identifier.trim().toLowerCase();
  const [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.email, id), eq(users.phone, identifier.trim())))
    .limit(1);

  if (!user || !user.email) return; // Silent success

  const rawToken = randomBytes(32).toString('base64url');
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60_000);

  // Store reset token in user record
  await db
    .update(users)
    .set({
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: expiresAt,
    })
    .where(eq(users.id, user.id));

  const resetUrl = `${env.WEB_ORIGIN.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(rawToken)}`;
  if (env.RESEND_API_KEY) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: env.MAIL_FROM, to: [user.email], subject: 'Reset your HSMS password', text: `Use this link within 30 minutes to reset your password: ${resetUrl}` }),
      });
      if (!response.ok) logger.error({ status: response.status, userId: user.id }, 'Password reset email delivery failed');
    } catch (err) { logger.error({ err, userId: user.id }, 'Password reset email delivery failed'); }
  } else if (env.NODE_ENV !== 'production') {
    console.info(`[DEV] Password reset link for ${user.email}: ${resetUrl}`);
  } else {
    logger.error({ userId: user.id }, 'Password reset email is not configured');
  }
}

export async function resetPassword(token: string, newPassword: string) {
  const tokenHash = sha256(token);
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.resetTokenHash, tokenHash), gt(users.resetTokenExpiresAt, new Date())))
    .limit(1);

  if (!user) throw new AppError(400, 'INVALID_TOKEN', 'Reset token is invalid or expired');

  const newHash = await bcrypt.hash(newPassword, 12);
  await db
    .update(users)
    .set({
      passwordHash: newHash,
      mustChangePassword: false,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      failedAttempts: 0,
      lockedUntil: null,
    })
    .where(eq(users.id, user.id));

  // Revoke all refresh tokens
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.userId, user.id));
}
