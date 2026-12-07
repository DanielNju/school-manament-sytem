import type { RequestHandler } from 'express';
import type { PermissionKey, Scope } from '@hsms/shared';
import type { Principal } from '../types';
import { forbidden, unauthenticated } from '../utils/errors';

/** Scopes the principal holds for a permission (empty array = not granted). */
export const scopesFor = (principal: Principal, key: PermissionKey): Scope[] =>
  principal.permissions[key] ?? [];

export const hasPermission = (principal: Principal, key: PermissionKey): boolean =>
  scopesFor(principal, key).length > 0;

/**
 * Deny-by-default guard. Attaches granted scopes to req.scopes so the service layer
 * can restrict records (e.g. ASSIGNED_CLASSES) INSIDE the SQL query.
 */
export const requirePermission =
  (key: PermissionKey): RequestHandler =>
  (req, _res, next) => {
    if (!req.principal) return next(unauthenticated());
    const scopes = scopesFor(req.principal, key);
    if (scopes.length === 0) return next(forbidden());
    req.scopes = scopes;
    next();
  };
