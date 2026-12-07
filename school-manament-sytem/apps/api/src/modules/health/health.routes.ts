import { Router } from 'express';
import { sql } from 'drizzle-orm';
import { db } from '../../db/client';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({ status: 'ok' });
});

healthRouter.get('/ready', async (_req, res) => {
  try {
    await db.execute(sql`select 1`);
    res.json({ status: 'ready' });
  } catch {
    res.status(503).json({ status: 'database_unavailable' });
  }
});
