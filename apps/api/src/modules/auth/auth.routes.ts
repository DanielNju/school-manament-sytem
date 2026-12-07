import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import { loginSchema } from '@hsms/shared';
import { env } from '../../config/env';
import { audit } from '../../middleware/audit';
import { validate } from '../../middleware/validate';
import { AppError, unauthenticated } from '../../utils/errors';
import * as service from './auth.service';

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

export const authRouter = Router();

authRouter.post('/login', loginLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const { identifier, password } = req.body as { identifier: string; password: string };
    const ctx = { ip: req.ip, userAgent: req.headers['user-agent'] };
    try {
      const { user, tokens } = await service.login(identifier, password, ctx);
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

// TODO: /auth/forgot-password, /auth/reset-password, /auth/change-password, /auth/2fa/verify
