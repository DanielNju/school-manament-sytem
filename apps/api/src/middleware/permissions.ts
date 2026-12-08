import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export function requirePermission(permission: string) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Not authenticated' } });
    }

    const perms: string[] = req.user.permissions || [];
    if (!perms.includes(permission) && !perms.includes('*')) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: `Missing permission: ${permission}` } });
    }

    next();
  };
}
