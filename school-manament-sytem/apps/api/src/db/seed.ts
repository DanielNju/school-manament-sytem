import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { DEFAULT_ROLE_GRANTS, PERMISSIONS, ROLES } from '@hsms/shared';
import { env } from '../config/env';
import { db, pool } from './client';
import { permissions, rolePermissions, roles, userRoles, users } from './schema';

async function main() {
  // 1. Permission catalogue + roles
  await db
    .insert(permissions)
    .values(PERMISSIONS.map((key) => ({ key })))
    .onConflictDoNothing();
  await db
    .insert(roles)
    .values(ROLES.map((name) => ({ name, isSystem: true })))
    .onConflictDoNothing();

  const permRows = await db.select().from(permissions);
  const roleRows = await db.select().from(roles);
  const permId = new Map(permRows.map((p) => [p.key, p.id]));
  const roleId = new Map(roleRows.map((r) => [r.name, r.id]));

  // 2. Default role grants (idempotent)
  const grantRows = Object.entries(DEFAULT_ROLE_GRANTS).flatMap(([role, grants]) =>
    (grants ?? []).map((g) => ({
      roleId: roleId.get(role)!,
      permissionId: permId.get(g.permission)!,
      scope: g.scope,
    })),
  );
  for (let i = 0; i < grantRows.length; i += 500) {
    await db
      .insert(rolePermissions)
      .values(grantRows.slice(i, i + 500))
      .onConflictDoNothing();
  }

  // 3. First Super Admin
  const email = env.SEED_ADMIN_EMAIL.toLowerCase();
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  let adminId = existing[0]?.id;
  if (!adminId) {
    const [created] = await db
      .insert(users)
      .values({
        email,
        fullName: 'System Administrator',
        passwordHash: await bcrypt.hash(env.SEED_ADMIN_PASSWORD, 12),
        mustChangePassword: true,
      })
      .returning({ id: users.id });
    adminId = created!.id;
    console.log(
      `Created Super Admin ${email} (password from SEED_ADMIN_PASSWORD, change on first login)`,
    );
  }
  await db
    .insert(userRoles)
    .values({ userId: adminId, roleId: roleId.get('SUPER_ADMIN')! })
    .onConflictDoNothing();

  // TODO: seed default rating scale, competencies and values once CBC tables exist
  // (use DEFAULT_RATING_LEVELS / CORE_COMPETENCIES / VALUES from @hsms/shared).
  console.log(`Seed complete: ${permRows.length} permissions, ${roleRows.length} roles`);
}

await main();
await pool.end();
