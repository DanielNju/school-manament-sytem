import { Router } from 'express';
import type { MeResponse } from '@hsms/shared';
import { db } from '../../db/client';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '../../utils/logger';

export const meRouter = Router();

/** Current user + roles + permissions (the frontend builds menus and guards from this). */
meRouter.get('/', async (req, res) => {
  const p = req.principal!;
  let mustChangePassword = false;
  let twoFactorEnabled = false;
  try {
    const [user] = await db.select({ mustChangePassword: users.mustChangePassword, twoFactorEnabled: users.twofaEnabled }).from(users).where(eq(users.id, p.userId)).limit(1);
    mustChangePassword = user?.mustChangePassword ?? false;
    twoFactorEnabled = user?.twoFactorEnabled ?? false;
  } catch (err) {
    logger.warn({ err, userId: p.userId }, 'Failed to fetch mustChangePassword, defaulting to false');
  }
  const body: MeResponse = {
    id: p.userId,
    name: p.name,
    email: p.email,
    roles: p.roles,
    permissions: p.permissions,
    mustChangePassword,
    twoFactorEnabled,
  };
  res.json({ data: body, meta: { request_id: req.requestId } });
});
