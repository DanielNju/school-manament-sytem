import type { Request } from 'express';
import { db } from '../db/client';
import { auditLogs } from '../db/schema';
import { logger } from '../utils/logger';

interface AuditInput {
  userId?: string | null;
  action: string;
  resource: string;
  resourceId?: string;
  oldValues?: unknown;
  newValues?: unknown;
}

/** Writes an audit row. Never throws into the request path, but logs failures loudly. */
export async function audit(req: Request, input: AuditInput): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      userId: input.userId ?? req.principal?.userId ?? null,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId,
      oldValues: input.oldValues as never,
      newValues: input.newValues as never,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  } catch (err) {
    logger.error({ err, action: input.action }, 'AUDIT WRITE FAILED');
  }
}
