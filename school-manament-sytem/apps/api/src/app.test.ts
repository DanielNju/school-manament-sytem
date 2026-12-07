import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { env } from './config/env';
import type { Principal } from './types';

const token = (sub: string) => jwt.sign({ sub }, env.JWT_SECRET, { expiresIn: 60 });

const people: Record<string, Principal> = {
  teacher: {
    userId: 'teacher',
    name: 'T',
    email: null,
    roles: ['TEACHER'],
    permissions: { 'students.view': ['ASSIGNED_CLASSES'] },
  },
  accountant: {
    userId: 'accountant',
    name: 'A',
    email: null,
    roles: ['ACCOUNTANT'],
    permissions: { 'fees.view': ['FINANCE'] },
  },
};

const app = createApp({ loadPrincipal: async (id) => people[id] ?? null });

describe('API wiring', () => {
  it('health is public', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('rejects missing/invalid tokens', async () => {
    expect((await request(app).get('/api/v1/me')).status).toBe(401);
    const bad = await request(app).get('/api/v1/me').set('Authorization', 'Bearer nope');
    expect(bad.status).toBe(401);
    expect(bad.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects tokens for unknown/disabled users', async () => {
    const res = await request(app)
      .get('/api/v1/me')
      .set('Authorization', `Bearer ${token('ghost')}`);
    expect(res.status).toBe(401);
  });

  it('/me returns roles and permissions', async () => {
    const res = await request(app)
      .get('/api/v1/me')
      .set('Authorization', `Bearer ${token('teacher')}`);
    expect(res.status).toBe(200);
    expect(res.body.data.roles).toEqual(['TEACHER']);
    expect(res.body.data.permissions['students.view']).toEqual(['ASSIGNED_CLASSES']);
  });

  it('teacher can list students (scoped); accountant cannot', async () => {
    const ok = await request(app)
      .get('/api/v1/students')
      .set('Authorization', `Bearer ${token('teacher')}`);
    expect(ok.status).toBe(200);
    expect(ok.body.meta.scopes).toEqual(['ASSIGNED_CLASSES']);

    const denied = await request(app)
      .get('/api/v1/students')
      .set('Authorization', `Bearer ${token('accountant')}`);
    expect(denied.status).toBe(403);
    expect(denied.body.error.code).toBe('FORBIDDEN');
  });

  it('validates query params', async () => {
    const res = await request(app)
      .get('/api/v1/students?page_size=1000')
      .set('Authorization', `Bearer ${token('teacher')}`);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('refresh/logout require the CSRF header and cookie', async () => {
    expect((await request(app).post('/api/v1/auth/refresh')).status).toBe(403);
    expect(
      (await request(app).post('/api/v1/auth/refresh').set('X-Requested-With', 'hsms')).status,
    ).toBe(401);
  });

  it('unknown routes return the error envelope', async () => {
    const res = await request(app).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
