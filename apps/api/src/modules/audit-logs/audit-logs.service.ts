import { and, asc, count, desc, eq, gte, ilike, lte } from 'drizzle-orm';
import { db } from '../../db/client';
import { auditLogs, users } from '../../db/schema';

export interface AuditLogWithUser {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  oldValues: unknown;
  newValues: unknown;
  ip: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export interface AuditLogQuery {
  page: number;
  pageSize: number;
  userId?: string;
  action?: string;
  resource?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
}

export async function listAuditLogs(query: AuditLogQuery): Promise<{ data: AuditLogWithUser[]; total: number }> {
  const { page, pageSize, userId, action, resource, dateFrom, dateTo, sort } = query;

  const conditions = [];
  if (userId) {
    conditions.push(eq(auditLogs.userId, userId));
  }
  if (action) {
    conditions.push(ilike(auditLogs.action, `%${action}%`));
  }
  if (resource) {
    conditions.push(ilike(auditLogs.resource, `%${resource}%`));
  }
  if (dateFrom) {
    conditions.push(gte(auditLogs.createdAt, new Date(dateFrom)));
  }
  if (dateTo) {
    conditions.push(lte(auditLogs.createdAt, new Date(dateTo)));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortColumn = sort?.startsWith('-') ? sort.slice(1) : sort;
  const isDesc = sort?.startsWith('-') ?? true;
  const allowedSortColumns = ['action', 'resource', 'createdAt', 'userId'] as const;
  
  function getSortColumn(col: string) {
    switch (col) {
      case 'action': return auditLogs.action;
      case 'resource': return auditLogs.resource;
      case 'createdAt': return auditLogs.createdAt;
      case 'userId': return auditLogs.userId;
      default: return auditLogs.createdAt;
    }
  }
  
  const orderBy = sortColumn && allowedSortColumns.includes(sortColumn as typeof allowedSortColumns[number])
    ? (isDesc ? desc(getSortColumn(sortColumn)) : asc(getSortColumn(sortColumn)))
    : desc(auditLogs.createdAt);

  const [data, totalResult] = await Promise.all([
    db
      .select({
        id: auditLogs.id,
        userId: auditLogs.userId,
        action: auditLogs.action,
        resource: auditLogs.resource,
        resourceId: auditLogs.resourceId,
        oldValues: auditLogs.oldValues,
        newValues: auditLogs.newValues,
        ip: auditLogs.ip,
        userAgent: auditLogs.userAgent,
        createdAt: auditLogs.createdAt,
        userName: users.fullName,
        userEmail: users.email,
      })
      .from(auditLogs)
      .leftJoin(users, eq(users.id, auditLogs.userId))
      .where(whereClause)
      .orderBy(orderBy)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ count: count() }).from(auditLogs).where(whereClause),
  ]);

  return { data: data as AuditLogWithUser[], total: totalResult[0]?.count ?? 0 };
}

export async function getAuditLogById(id: string): Promise<AuditLogWithUser | null> {
  const [log] = await db
    .select({
      id: auditLogs.id,
      userId: auditLogs.userId,
      action: auditLogs.action,
      resource: auditLogs.resource,
      resourceId: auditLogs.resourceId,
      oldValues: auditLogs.oldValues,
      newValues: auditLogs.newValues,
      ip: auditLogs.ip,
      userAgent: auditLogs.userAgent,
      createdAt: auditLogs.createdAt,
      userName: users.fullName,
      userEmail: users.email,
    })
    .from(auditLogs)
    .leftJoin(users, eq(users.id, auditLogs.userId))
    .where(eq(auditLogs.id, id))
    .limit(1);

  return (log as AuditLogWithUser) ?? null;
}