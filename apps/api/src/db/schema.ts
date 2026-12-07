import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

const id = () => uuid('id').primaryKey().defaultRandom();
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();

// ---------------- Identity & access (docs/DATABASE-DESIGN.md §3.1) ----------------
export const users = pgTable('users', {
  id: id(),
  email: text('email').unique(),
  phone: text('phone').unique(),
  fullName: text('full_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  status: text('status', { enum: ['active', 'inactive', 'locked'] })
    .notNull()
    .default('active'),
  mustChangePassword: boolean('must_change_password').notNull().default(false),
  twofaEnabled: boolean('twofa_enabled').notNull().default(false),
  twofaSecretEnc: text('twofa_secret_enc'),
  failedAttempts: integer('failed_attempts').notNull().default(0),
  lockedUntil: timestamp('locked_until', { withTimezone: true }),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  resetTokenHash: text('reset_token_hash'),
  resetTokenExpiresAt: timestamp('reset_token_expires_at', { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const roles = pgTable('roles', {
  id: id(),
  name: text('name').notNull().unique(),
  description: text('description'),
  isSystem: boolean('is_system').notNull().default(false),
});

export const permissions = pgTable('permissions', {
  id: id(),
  key: text('key').notNull().unique(),
  description: text('description'),
});

export const rolePermissions = pgTable(
  'role_permissions',
  {
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'restrict' }),
    permissionId: uuid('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'restrict' }),
    scope: text('scope').notNull(),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId, t.scope] })],
);

export const userRoles = pgTable(
  'user_roles',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    roleId: uuid('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'restrict' }),
    departmentId: uuid('department_id'), // FK added when departments table exists
    validFrom: timestamp('valid_from', { withTimezone: true }).notNull().defaultNow(),
    validTo: timestamp('valid_to', { withTimezone: true }),
  },
  (t) => [uniqueIndex('user_roles_user_role_uq').on(t.userId, t.roleId)],
);

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: id(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    tokenHash: text('token_hash').notNull().unique(),
    familyId: uuid('family_id').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    userAgent: text('user_agent'),
    ip: text('ip'),
    createdAt: createdAt(),
  },
  (t) => [index('refresh_tokens_family_idx').on(t.familyId)],
);

/** Append-only. The app DB role must not have UPDATE/DELETE on this table (see docs/SECURITY.md §12). */
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: id(),
    userId: uuid('user_id'),
    action: text('action').notNull(),
    resource: text('resource').notNull(),
    resourceId: text('resource_id'),
    oldValues: jsonb('old_values'),
    newValues: jsonb('new_values'),
    ip: text('ip'),
    userAgent: text('user_agent'),
    createdAt: createdAt(),
  },
  (t) => [
    index('audit_logs_user_idx').on(t.userId),
    index('audit_logs_created_idx').on(t.createdAt),
  ],
);

// ---------------- School & academic structure (§3.2, minimal starter) ----------------
export const schools = pgTable('schools', {
  id: id(),
  name: text('name').notNull(),
  logoUrl: text('logo_url'),
  motto: text('motto'),
  address: text('address'),
  phone: text('phone'),
  email: text('email'),
  website: text('website'),
  registrationNo: text('registration_no'),
  settings: jsonb('settings').notNull().default({}),
  createdAt: createdAt(),
});

export const academicYears = pgTable(
  'academic_years',
  {
    id: id(),
    schoolId: uuid('school_id')
      .notNull()
      .references(() => schools.id),
    name: text('name').notNull(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(),
    status: text('status', { enum: ['planned', 'active', 'closed', 'archived'] })
      .notNull()
      .default('planned'),
  },
  (t) => [uniqueIndex('academic_years_school_name_uq').on(t.schoolId, t.name)],
);

export const terms = pgTable('terms', {
  id: id(),
  academicYearId: uuid('academic_year_id')
    .notNull()
    .references(() => academicYears.id),
  name: text('name').notNull(),
  sequence: integer('sequence').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  status: text('status', { enum: ['planned', 'active', 'closed'] })
    .notNull()
    .default('planned'),
});

export const gradeLevels = pgTable('grade_levels', {
  id: id(),
  schoolId: uuid('school_id')
    .notNull()
    .references(() => schools.id),
  name: text('name').notNull(), // PP1 ... Grade 12 (configurable)
  schoolLevel: text('school_level'), // Pre-Primary / Lower Primary / Upper Primary / Junior / Senior
  sequence: integer('sequence').notNull(),
  isLegacy: boolean('is_legacy').notNull().default(false),
});

// TODO (Sprint S1+): pathways, departments, learning_areas, strands, classes, enrolments ...
// See docs/DATABASE-DESIGN.md and docs/CBC-SPECIFICATION.md §8 for the full table list.
