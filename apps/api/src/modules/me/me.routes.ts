import { Router } from 'express';
import type { MeResponse } from '@hsms/shared';

export const meRouter = Router();

/** Current user + roles + permissions (the frontend builds menus and guards from this). */
meRouter.get('/', (req, res) => {
  const p = req.principal!;
  const body: MeResponse = {
    id: p.userId,
    name: p.name,
    email: p.email,
    roles: p.roles,
    permissions: p.permissions,
  };
  res.json({ data: body, meta: { request_id: req.requestId } });
});
