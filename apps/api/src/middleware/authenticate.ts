import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { PrincipalLoader } from '../types';
import { unauthenticated } from '../utils/errors';

/**
 * Verifies the Bearer access token, then loads the user's CURRENT permissions from the DB
 * (so role changes and deactivation take effect immediately, not at token expiry).
 */
export const authenticate =
  (loadPrincipal: PrincipalLoader): RequestHandler =>
  async (req, _res, next) => {
    try {
      const header = req.headers.authorization;
      if (!header?.startsWith('Bearer ')) throw unauthenticated();
      let sub: string;
      try {
        const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as jwt.JwtPayload;
        if (typeof payload.sub !== 'string') throw new Error('no sub');
        sub = payload.sub;
      } catch {
        throw unauthenticated('Invalid or expired token');
      }
      const principal = await loadPrincipal(sub);
      if (!principal) throw unauthenticated('Account not available');
      req.principal = principal;
      next();
    } catch (e) {
      next(e);
    }
  };
