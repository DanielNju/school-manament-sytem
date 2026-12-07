import { and, eq, gt, isNull, or } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { permissions, rolePermissions, roles, userRoles, users } from '../../db/schema';
import type { Principal, PrincipalLoader } from '../../types';

/** Loads a user's effective permissions (union over all currently-valid roles). */
export const loadPrincipal: PrincipalLoader = async (userId) => {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user || user.status !== 'active') return null;

  const now = new Date();
  const validRole = and(
    eq(userRoles.userId, userId),
    or(isNull(userRoles.validTo), gt(userRoles.validTo, now)),
  );

  const roleRows = await db
    .select({ name: roles.name })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(validRole);

  const grantRows = await db
    .select({ key: permissions.key, scope: rolePermissions.scope })
    .from(userRoles)
    .innerJoin(rolePermissions, eq(rolePermissions.roleId, userRoles.roleId))
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(validRole);

  const perms: Record<string, Scope[]> = {};
  for (const g of grantRows) {
    const list = (perms[g.key] ??= []);
    if (!list.includes(g.scope as Scope)) list.push(g.scope as Scope);
  }

  const principal: Principal = {
    userId: user.id,
    name: user.fullName,
    email: user.email,
    roles: roleRows.map((r) => r.name),
    permissions: perms,
  };
  return principal;
};
