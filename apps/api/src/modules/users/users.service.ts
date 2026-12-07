import bcrypt from 'bcryptjs';
import { and, asc, count, desc, eq, ilike, inArray, or } from 'drizzle-orm';
import { db } from '../../db/client';
import { permissions, refreshTokens, rolePermissions, roles, userRoles, users } from '../../db/schema';
import { AppError, notFound } from '../../utils/errors';
import type { Principal } from '../../types';

export interface UserWithRoles {
  id: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  status: 'active' | 'inactive' | 'locked';
  mustChangePassword: boolean;
  twofaEnabled: boolean;
  failedAttempts: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  roleIds: string[];
  roleNames: string[];
}

export async function listUsers(
  principal: Principal,
  query: { page: number; pageSize: number; q?: string; status?: string; sort?: string },
): Promise<{ data: UserWithRoles[]; total: number }> {
  const { page, pageSize, q, status, sort } = query;

  const conditions = [];
  if (q) {
    conditions.push(
      or(
        ilike(users.fullName, `%${q}%`),
        ilike(users.email, `%${q}%`),
        ilike(users.phone, `%${q}%`),
      ),
    );
  }
  if (status) {
    conditions.push(eq(users.status, status as 'active' | 'inactive' | 'locked'));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const sortColumn = sort?.startsWith('-') ? sort.slice(1) : sort;
  const isDesc = sort?.startsWith('-') ?? false;
  
  function getSortColumn(col: string) {
    switch (col) {
      case 'fullName': return users.fullName;
      case 'email': return users.email;
      case 'phone': return users.phone;
      case 'status': return users.status;
      case 'createdAt': return users.createdAt;
      case 'updatedAt': return users.updatedAt;
      default: return users.createdAt;
    }
  }
  
  const orderBy = sortColumn ? (isDesc ? desc(getSortColumn(sortColumn)) : asc(getSortColumn(sortColumn))) : desc(users.createdAt);

  const [data, totalResult] = await Promise.all([
    db
      .select({
        id: users.id,
        email: users.email,
        phone: users.phone,
        fullName: users.fullName,
        status: users.status,
        mustChangePassword: users.mustChangePassword,
        twofaEnabled: users.twofaEnabled,
        failedAttempts: users.failedAttempts,
        lockedUntil: users.lockedUntil,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(whereClause)
      .orderBy(orderBy ?? desc(users.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ count: count() }).from(users).where(whereClause),
  ]);

  // Fetch roles for each user
  const userIds = data.map((u) => u.id);
  const roleMap: Map<string, { roleIds: string[]; roleNames: string[] }> = new Map();
  if (userIds.length > 0) {
    const userRoleRows = await db
      .select({
        userId: userRoles.userId,
        roleId: roles.id,
        roleName: roles.name,
      })
      .from(userRoles)
      .innerJoin(roles, eq(roles.id, userRoles.roleId))
      .where(inArray(userRoles.userId, userIds));

    for (const row of userRoleRows) {
      const existing = roleMap.get(row.userId) ?? { roleIds: [], roleNames: [] };
      existing.roleIds.push(row.roleId);
      existing.roleNames.push(row.roleName);
      roleMap.set(row.userId, existing);
    }
  }

  const result = data.map((u) => ({
    ...u,
    roleIds: roleMap.get(u.id)?.roleIds ?? [],
    roleNames: roleMap.get(u.id)?.roleNames ?? [],
  }));

  return { data: result, total: totalResult[0]?.count ?? 0 };
}

export async function getUserById(id: string): Promise<UserWithRoles | null> {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      phone: users.phone,
      fullName: users.fullName,
      status: users.status,
      mustChangePassword: users.mustChangePassword,
      twofaEnabled: users.twofaEnabled,
      failedAttempts: users.failedAttempts,
      lockedUntil: users.lockedUntil,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!user) return null;

  const userRoleRows = await db
    .select({
      roleId: roles.id,
      roleName: roles.name,
    })
    .from(userRoles)
    .innerJoin(roles, eq(roles.id, userRoles.roleId))
    .where(eq(userRoles.userId, id));

  return {
    ...user,
    roleIds: userRoleRows.map((r) => r.roleId),
    roleNames: userRoleRows.map((r) => r.roleName),
  };
}

export async function createUser(
  input: { email: string | null; phone: string | null; fullName: string; password: string; status: 'active' | 'inactive' | 'locked'; roleIds: string[] },
) {
  const { email, phone, fullName, password, status, roleIds } = input;

  // Check if email or phone already exists
  if (email) {
    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing) throw new AppError(409, 'CONFLICT', 'Email already in use');
  }
  if (phone) {
    const [existing] = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
    if (existing) throw new AppError(409, 'CONFLICT', 'Phone already in use');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const [createdUser] = await db
    .insert(users)
    .values({
      email,
      phone,
      fullName,
      passwordHash,
      status,
      mustChangePassword: true,
    })
    .returning({ id: users.id });

  if (!createdUser) throw new AppError(500, 'INTERNAL_ERROR', 'Failed to create user');

  // Assign roles
  if (roleIds.length > 0) {
    await db.insert(userRoles).values(
      roleIds.map((roleId) => ({
        userId: createdUser.id,
        roleId,
      })),
    );
  }

  return createdUser.id;
}

export async function updateUser(
  id: string,
  input: { email?: string | null; phone?: string | null; fullName?: string; status?: 'active' | 'inactive' | 'locked'; roleIds?: string[]; password?: string },
) {
  const [existing] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!existing) throw notFound('User not found');

  // Check email/phone uniqueness if changing
  if (input.email !== undefined && input.email !== existing.email) {
    const [conflict] = await db.select().from(users).where(eq(users.email, input.email!)).limit(1);
    if (conflict) throw new AppError(409, 'CONFLICT', 'Email already in use');
  }
  if (input.phone !== undefined && input.phone !== existing.phone) {
    const [conflict] = await db.select().from(users).where(eq(users.phone, input.phone!)).limit(1);
    if (conflict) throw new AppError(409, 'CONFLICT', 'Phone already in use');
  }

  await db
    .update(users)
    .set({
      ...(input.email !== undefined && { email: input.email }),
      ...(input.phone !== undefined && { phone: input.phone }),
      ...(input.fullName !== undefined && { fullName: input.fullName }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.password !== undefined && { passwordHash: await bcrypt.hash(input.password, 12), mustChangePassword: true }),
    })
    .where(eq(users.id, id));

  if (input.password !== undefined) {
    await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.userId, id));
  }

  // Update roles if provided
  if (input.roleIds !== undefined) {
    await db.delete(userRoles).where(eq(userRoles.userId, id));
    if (input.roleIds.length > 0) {
      await db.insert(userRoles).values(
        input.roleIds.map((roleId) => ({
          userId: id,
          roleId,
        })),
      );
    }
  }
}

export async function deleteUser(id: string, currentUserId: string) {
  if (id === currentUserId) {
    throw new AppError(400, 'BUSINESS_RULE', 'Cannot delete your own account');
  }

  const [existing] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!existing) throw notFound('User not found');

  // Check if user is a Super Admin (prevent deleting the last super admin)
  const superAdminRole = await db.select().from(roles).where(eq(roles.name, 'SUPER_ADMIN')).limit(1);
  if (superAdminRole[0]) {
    const superAdminUsers = await db
      .select()
      .from(userRoles)
      .where(eq(userRoles.roleId, superAdminRole[0].id));
    if (superAdminUsers.length <= 1) {
      // Check if the user being deleted is a super admin
      const isSuperAdmin = superAdminUsers.some((u) => u.userId === id);
      if (isSuperAdmin) {
        throw new AppError(400, 'BUSINESS_RULE', 'Cannot delete the last Super Admin');
      }
    }
  }

  // Revoke all refresh tokens
  await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.userId, id));

  // Delete user roles
  await db.delete(userRoles).where(eq(userRoles.userId, id));

  // Soft delete user (set status to inactive and clear sensitive data)
  await db
    .update(users)
    .set({
      status: 'inactive',
      email: null,
      phone: null,
      passwordHash: '',
      failedAttempts: 0,
      lockedUntil: null,
      twofaEnabled: false,
      twofaSecretEnc: null,
      mustChangePassword: false,
    })
    .where(eq(users.id, id));

}

// Roles
export interface RoleWithPermissions {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: { permissionId: string; permissionKey: string; scope: string }[];
}

export async function listRoles(): Promise<RoleWithPermissions[]> {
  const roleRows = await db.select().from(roles);

  const roleIds = roleRows.map((r) => r.id);
  const permissionMap: Map<string, { permissionId: string; permissionKey: string; scope: string }[]> = new Map();
  if (roleIds.length > 0) {
    const grantRows = await db
      .select({
        roleId: rolePermissions.roleId,
        permissionId: permissions.id,
        permissionKey: permissions.key,
        scope: rolePermissions.scope,
      })
      .from(rolePermissions)
      .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
      .where(inArray(rolePermissions.roleId, roleIds));

    for (const row of grantRows) {
      const existing = permissionMap.get(row.roleId) ?? [];
      existing.push({ permissionId: row.permissionId, permissionKey: row.permissionKey, scope: row.scope });
      permissionMap.set(row.roleId, existing);
    }
  }

  return roleRows.map((r) => ({
    ...r,
    permissions: permissionMap.get(r.id) ?? [],
  }));
}

export async function createRole(input: { name: string; description: string | null }) {
  const [existing] = await db.select().from(roles).where(eq(roles.name, input.name)).limit(1);
  if (existing) throw new AppError(409, 'CONFLICT', 'Role name already exists');

  const [createdRole] = await db
    .insert(roles)
    .values({ name: input.name, description: input.description, isSystem: false })
    .returning({ id: roles.id });

  if (!createdRole) throw new AppError(500, 'INTERNAL_ERROR', 'Failed to create role');

  return createdRole.id;
}

export async function updateRole(id: string, input: { name?: string; description?: string | null }) {
  const [existing] = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
  if (!existing) throw notFound('Role not found');
  if (existing.isSystem) throw new AppError(400, 'BUSINESS_RULE', 'Cannot modify system roles');

  if (input.name && input.name !== existing.name) {
    const [conflict] = await db.select().from(roles).where(eq(roles.name, input.name)).limit(1);
    if (conflict) throw new AppError(409, 'CONFLICT', 'Role name already exists');
  }

  await db
    .update(roles)
    .set({
      ...(input.name !== undefined && { name: input.name }),
      ...(input.description !== undefined && { description: input.description }),
    })
    .where(eq(roles.id, id));
}

export async function deleteRole(id: string) {
  const [existing] = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
  if (!existing) throw notFound('Role not found');
  if (existing.isSystem) throw new AppError(400, 'BUSINESS_RULE', 'Cannot delete system roles');

  // Check if role is assigned to any users
  const [assigned] = await db.select().from(userRoles).where(eq(userRoles.roleId, id)).limit(1);
  if (assigned) throw new AppError(400, 'BUSINESS_RULE', 'Role is assigned to users');

  await db.delete(roles).where(eq(roles.id, id));
}

export async function updateRolePermissions(roleId: string, grants: { permissionId: string; scope: string }[]) {
  const [role] = await db.select().from(roles).where(eq(roles.id, roleId)).limit(1);
  if (!role) throw notFound('Role not found');
  if (role.isSystem) throw new AppError(400, 'BUSINESS_RULE', 'Cannot modify system role permissions');

  await db.transaction(async (tx) => {
    await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId));
    if (grants.length > 0) {
      await tx.insert(rolePermissions).values(grants.map((g) => ({ roleId, permissionId: g.permissionId, scope: g.scope })));
    }
  });
}

export async function listPermissions() {
  return db.select().from(permissions).orderBy(permissions.key);
}
