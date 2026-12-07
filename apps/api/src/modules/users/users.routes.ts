import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import { audit } from '../../middleware/audit';
import { loadPrincipal as defaultLoader } from '../auth/principal';
import * as service from './users.service';
import {
  createUserSchema,
  updateUserSchema,
  userQuerySchema,
  idParam,
  createRoleSchema,
  updateRoleSchema,
  rolePermissionGrantsSchema,
} from '@hsms/shared';

export const usersRouter = Router();

const authed = authenticate(defaultLoader);

// Users
usersRouter.get(
  '/',
  authed,
  requirePermission('users.view'),
  validate(userQuerySchema),
  async (req, res, next) => {
    try {
      const { page, page_size, q, status, sort } = req.query as {
        page: string;
        page_size: string;
        q?: string;
        status?: string;
        sort?: string;
      };
      const result = await service.listUsers(req.principal!, {
        page: parseInt(page, 10),
        pageSize: parseInt(page_size, 10),
        q,
        status,
        sort,
      });
      res.json({ data: result.data, meta: { request_id: req.requestId, total: result.total, page: parseInt(page, 10), page_size: parseInt(page_size, 10) } });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.get(
  '/:id',
  authed,
  requirePermission('users.view'),
  validate(idParam),
  async (req, res, next) => {
    try {
      const userId = req.params.id!;
      const user = await service.getUserById(userId);
      if (!user) {
        return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' }, meta: { request_id: req.requestId } });
      }
      res.json({ data: user, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.post(
  '/',
  authed,
  requirePermission('users.create'),
  validate(createUserSchema),
  async (req, res, next) => {
    try {
      const input = req.body as {
        email: string | null;
        phone: string | null;
        fullName: string;
        password: string;
        status: 'active' | 'inactive' | 'locked';
        roleIds: string[];
      };
      const id = await service.createUser(input);
      await audit(req, {
        userId: req.principal!.userId,
        action: 'user.create',
        resource: 'user',
        resourceId: id,
        newValues: { ...input, password: '[REDACTED]' },
      });
      res.status(201).json({ data: { id }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.patch(
  '/:id',
  authed,
  requirePermission('users.update'),
  validate(idParam),
  validate(updateUserSchema),
  async (req, res, next) => {
    try {
      const userId = req.params.id!;
      const input = req.body as {
        email?: string | null;
        phone?: string | null;
        fullName?: string;
        status?: 'active' | 'inactive' | 'locked';
        roleIds?: string[];
        password?: string;
      };
      await service.updateUser(userId, input);
      await audit(req, {
        userId: req.principal!.userId,
        action: 'user.update',
        resource: 'user',
        resourceId: userId,
        newValues: { ...input, ...(input.password ? { password: '[REDACTED]' } : {}) },
      });
      res.json({ data: { message: 'User updated' }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.delete(
  '/:id',
  authed,
  requirePermission('users.delete'),
  validate(idParam),
  async (req, res, next) => {
    try {
      const userId = req.params.id!;
      await service.deleteUser(userId, req.principal!.userId);
      await audit(req, {
        userId: req.principal!.userId,
        action: 'user.delete',
        resource: 'user',
        resourceId: userId,
      });
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  },
);

// Roles
usersRouter.get(
  '/roles',
  authed,
  requirePermission('roles.view'),
  async (req, res, next) => {
    try {
      const roles = await service.listRoles();
      res.json({ data: roles, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.post(
  '/roles',
  authed,
  requirePermission('roles.create'),
  validate(createRoleSchema),
  async (req, res, next) => {
    try {
      const input = req.body as { name: string; description: string | null };
      const id = await service.createRole(input);
      await audit(req, {
        userId: req.principal!.userId,
        action: 'role.create',
        resource: 'role',
        resourceId: id,
        newValues: input,
      });
      res.status(201).json({ data: { id }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.patch(
  '/roles/:id',
  authed,
  requirePermission('roles.update'),
  validate(idParam),
  validate(updateRoleSchema),
  async (req, res, next) => {
    try {
      const roleId = req.params.id!;
      const input = req.body as { name?: string; description?: string | null };
      await service.updateRole(roleId, input);
      await audit(req, {
        userId: req.principal!.userId,
        action: 'role.update',
        resource: 'role',
        resourceId: roleId,
        newValues: input,
      });
      res.json({ data: { message: 'Role updated' }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.delete(
  '/roles/:id',
  authed,
  requirePermission('roles.delete'),
  validate(idParam),
  async (req, res, next) => {
    try {
      const roleId = req.params.id!;
      await service.deleteRole(roleId);
      await audit(req, {
        userId: req.principal!.userId,
        action: 'role.delete',
        resource: 'role',
        resourceId: roleId,
      });
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  },
);

// Role permissions
usersRouter.put(
  '/roles/:id/permissions',
  authed,
  requirePermission('permissions.update'),
  validate(idParam),
  validate(rolePermissionGrantsSchema),
  async (req, res, next) => {
    try {
      const roleId = req.params.id!;
      const grants = req.body as { permissionId: string; scope: string }[];
      await service.updateRolePermissions(roleId, grants);
      await audit(req, {
        userId: req.principal!.userId,
        action: 'role.update_permissions',
        resource: 'role',
        resourceId: roleId,
        newValues: grants,
      });
      res.json({ data: { message: 'Role permissions updated' }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

// Permissions catalogue
usersRouter.get(
  '/permissions',
  authed,
  requirePermission('permissions.view'),
  async (req, res, next) => {
    try {
      const permissions = await service.listPermissions();
      res.json({ data: permissions, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);
