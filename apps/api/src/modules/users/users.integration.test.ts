import { and, eq } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { db, pool } from '../../db/client';
import { roles, users } from '../../db/schema';
import * as service from './users.service';

const integration = process.env.HSMS_INTEGRATION === '1' ? describe : describe.skip;

integration('user and role management (PostgreSQL integration)', () => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let userId: string | undefined;
  let roleId: string | undefined;

  afterAll(async () => {
    if (userId) await service.deleteUser(userId, 'integration-cleanup');
    if (roleId) await db.delete(roles).where(eq(roles.id, roleId));
    await pool.end();
  });

  it('creates, updates, lists, and deactivates a user and manages a custom role', async () => {
    roleId = await service.createRole({ name: `integration-${suffix}`, description: 'integration fixture' });
    userId = await service.createUser({
      email: `integration-${suffix}@example.test`, phone: null, fullName: 'Integration User',
      password: 'initial-password-123', status: 'active', roleIds: [roleId],
    });
    expect((await service.getUserById(userId))?.roleIds).toContain(roleId);

    await service.updateUser(userId, { fullName: 'Updated Integration User', password: 'replacement-password-123' });
    const listing = await service.listUsers({ userId: 'integration-test', name: 'Integration Test', email: null, roles: [], permissions: {} }, { page: 1, pageSize: 100, q: suffix });
    expect(listing.data.some((u) => u.id === userId && u.fullName === 'Updated Integration User')).toBe(true);
    const [stored] = await db.select({ mustChangePassword: users.mustChangePassword, passwordHash: users.passwordHash }).from(users).where(and(eq(users.id, userId), eq(users.status, 'active')));
    expect(stored?.mustChangePassword).toBe(true);
    expect(stored?.passwordHash).not.toBe('replacement-password-123');

    await service.deleteUser(userId, 'different-admin');
    expect((await db.select({ status: users.status }).from(users).where(eq(users.id, userId)))[0]?.status).toBe('inactive');
    await service.deleteRole(roleId);
    roleId = undefined;
  });
});
