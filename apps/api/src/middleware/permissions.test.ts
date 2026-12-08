import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_ROLE_GRANTS, PERMISSIONS, ROLES } from '@hsms/shared';
import type { Scope } from '@hsms/shared';
import { SCOPES } from '@hsms/shared';
import type { Principal } from '../types';
import type { AppError } from '../utils/errors';
import { requirePermission } from './permissions';

const principal = (permissions: Principal['permissions']): Principal => ({
  userId: 'u1',
  name: 'Test',
  email: null,
  roles: [],
  permissions,
});

function run(req: Partial<Request>, key: Parameters<typeof requirePermission>[0]) {
  const next = vi.fn() as unknown as NextFunction;
  requirePermission(key)(req as Request, {} as Response, next);
  return (next as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[0] as AppError | undefined;
}

describe('requirePermission', () => {
  it('denies when unauthenticated', () => {
    expect(run({}, 'students.view')?.status).toBe(401);
  });
  it('denies by default when permission not granted', () => {
    expect(run({ principal: principal({}) }, 'students.view')?.status).toBe(403);
  });
  it('allows and exposes scopes when granted', () => {
    const req: Partial<Request> = {
      principal: principal({ 'students.view': ['ASSIGNED_CLASSES'] }),
    };
    expect(run(req, 'students.view')).toBeUndefined();
    expect(req.scopes).toEqual(['ASSIGNED_CLASSES']);
  });
  it('does not treat a different permission as granted', () => {
    const p = principal({ 'students.view': ['SCHOOL'] });
    expect(run({ principal: p }, 'students.delete')?.status).toBe(403);
  });
});

const authzMatrix = ROLES.flatMap((role) => PERMISSIONS.map((permission) => [role, permission] as const));

describe('authorization matrix: roles × permissions × scopes', () => {
  it.each(authzMatrix)('%s grants the configured scopes for %s only', (role, permission) => {
    const grants = DEFAULT_ROLE_GRANTS[role] ?? [];
    const expectedScopes = grants
      .filter((grant) => grant.permission === permission)
      .map((grant) => grant.scope);
    const principal: Principal = {
      userId: 'matrix-user',
      name: role,
      email: null,
      roles: [role],
      permissions: expectedScopes.length > 0 ? { [permission]: expectedScopes } : {},
    };
    const req: Partial<Request> = { principal };
    const error = run(req, permission);

    if (expectedScopes.length === 0) {
      expect(error?.status).toBe(403);
      expect(req.scopes).toBeUndefined();
      return;
    }

    expect(error).toBeUndefined();
    expect(req.scopes).toEqual(expectedScopes);
    for (const scope of SCOPES) {
      expect(req.scopes?.includes(scope as Scope)).toBe(expectedScopes.includes(scope));
    }
  });
});
