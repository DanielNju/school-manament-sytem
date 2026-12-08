import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import { loginSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from '@hsms/shared';
import { authenticate } from '../../middleware/authenticate';
import { env } from '../../config/env';
import { audit } from '../../middleware/audit';
import { validate } from '../../middleware/validate';
import { AppError, unauthenticated } from '../../utils/errors';
import * as service from './auth.service';
import { loadPrincipal as defaultLoader } from './principal';

const COOKIE = 'hsms_refresh';
const COOKIE_PATH = '/api/v1/auth';

const setRefreshCookie = (res: Response, token: string, expires: Date) =>
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: COOKIE_PATH,
    expires,
  });

/** Basic CSRF defence for cookie-authenticated endpoints: require a custom header (SameSite=Strict is the first layer). */
const requireXhr = (req: Request) => {
  if (req.headers['x-requested-with'] !== 'hsms') {
    throw new AppError(403, 'FORBIDDEN', 'Missing request header');
  }
};

const loginLimiter = rateLimit({
  windowMs: 60_000,
  limit: env.NODE_ENV === 'test' ? 1000 : 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    res
      .status(429)
      .json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again soon.' } }),
});

const authLimiter = rateLimit({
  windowMs: 60_000,
  limit: env.NODE_ENV === 'test' ? 1000 : 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    res
      .status(429)
      .json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again soon.' } }),
});

export const authRouter = Router();

authRouter.post('/login', loginLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const { identifier, password, twoFactorCode } = req.body as { identifier: string; password: string; twoFactorCode?: string };
    const ctx = { ip: req.ip, userAgent: req.headers['user-agent'] };
    try {
      const { user, tokens } = await service.login(identifier, password, ctx, twoFactorCode);
      setRefreshCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);
      await audit(req, {
        userId: user.id,
        action: 'auth.login',
        resource: 'user',
        resourceId: user.id,
      });
      res.json({
        data: {
          access_token: tokens.accessToken,
          expires_in: tokens.expiresIn,
          must_change_password: user.mustChangePassword,
        },
        meta: { request_id: req.requestId },
      });
    } catch (e) {
      await audit(req, {
        action: 'auth.login_failed',
        resource: 'user',
        newValues: { identifier },
      });
      throw e;
    }
  } catch (e) {
    next(e);
  }
});

authRouter.post('/refresh', async (req, res, next) => {
  try {
    requireXhr(req);
    const raw = req.cookies?.[COOKIE] as string | undefined;
    if (!raw) throw unauthenticated('No session');
    const tokens = await service.refresh(raw, { ip: req.ip, userAgent: req.headers['user-agent'] });
    setRefreshCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);
    res.json({
      data: { access_token: tokens.accessToken, expires_in: tokens.expiresIn },
      meta: { request_id: req.requestId },
    });
  } catch (e) {
    next(e);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    requireXhr(req);
    await service.logout(req.cookies?.[COOKIE] as string | undefined);
    res.clearCookie(COOKIE, { path: COOKIE_PATH });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

// Change password (requires authentication)
authRouter.post(
  '/change-password',
  authenticate(defaultLoader),
  validate(changePasswordSchema),
  async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body as {
        currentPassword: string;
        newPassword: string;
      };
      await service.changePassword(req.principal!.userId, currentPassword, newPassword);
      await audit(req, {
        userId: req.principal!.userId,
        action: 'auth.change_password',
        resource: 'user',
        resourceId: req.principal!.userId,
      });
      res.json({ data: { message: 'Password changed successfully' }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

authRouter.post('/two-factor/setup', authenticate(defaultLoader), async (req, res, next) => {
  try { const result = await service.beginTwoFactor(req.principal!.userId); res.json({ data: result, meta: { request_id: req.requestId } }); }
  catch (e) { next(e); }
});
authRouter.post('/two-factor/confirm', authenticate(defaultLoader), async (req, res, next) => {
  try {
    const { code } = (req.body ?? {}) as { code?: string };
    if (!/^\d{6}$/.test(code ?? '')) throw new AppError(400, 'INVALID_CODE', 'Enter a six-digit authenticator code');
    await service.confirmTwoFactor(req.principal!.userId, code!);
    await audit(req, { action: 'auth.two_factor_enabled', resource: 'user', resourceId: req.principal!.userId });
    res.json({ data: { message: 'Two-factor authentication enabled' }, meta: { request_id: req.requestId } });
  } catch (e) { next(e); }
});
authRouter.post('/two-factor/disable', authenticate(defaultLoader), async (req, res, next) => {
  try {
    const { password, code } = (req.body ?? {}) as { password?: string; code?: string };
    if (!password || !/^\d{6}$/.test(code ?? '')) throw new AppError(400, 'INVALID_INPUT', 'Password and six-digit code are required');
    await service.disableTwoFactor(req.principal!.userId, password, code!);
    await audit(req, { action: 'auth.two_factor_disabled', resource: 'user', resourceId: req.principal!.userId });
    res.json({ data: { message: 'Two-factor authentication disabled' }, meta: { request_id: req.requestId } });
  } catch (e) { next(e); }
});

// Forgot password (public, rate limited)
authRouter.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordSchema),
  async (req, res, next) => {
    try {
      const { identifier } = req.body as { identifier: string };
      await service.forgotPassword(identifier);
      // Always return success to prevent user enumeration
      res.json({ data: { message: 'If the account exists, a reset link has been sent' }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

// Reset password (public, rate limited)
authRouter.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  async (req, res, next) => {
    try {
      const { token, newPassword } = req.body as { token: string; newPassword: string };
      await service.resetPassword(token, newPassword);
      await audit(req, {
        action: 'auth.reset_password',
        resource: 'user',
      });
      res.json({ data: { message: 'Password has been reset' }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);
