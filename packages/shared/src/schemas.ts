import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(254), // email or phone
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(12).max(200),
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(3).max(254), // email or phone
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(12).max(200),
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const createUserSchema = z.object({
  email: z.string().email().optional().nullable(),
  phone: z.string().max(50).optional().nullable(),
  fullName: z.string().min(1).max(200),
  password: z.string().min(12).max(200),
  status: z.enum(['active', 'inactive', 'locked']).default('active'),
  roleIds: z.array(z.string().uuid()).default([]),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  email: z.string().email().optional().nullable(),
  phone: z.string().max(50).optional().nullable(),
  fullName: z.string().min(1).max(200).optional(),
  status: z.enum(['active', 'inactive', 'locked']).optional(),
  roleIds: z.array(z.string().uuid()).optional(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const userQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(25),
  q: z.string().trim().max(100).optional(),
  status: z.enum(['active', 'inactive', 'locked']).optional(),
  sort: z.string().max(50).optional(),
});
export type UserQuery = z.infer<typeof userQuerySchema>;

export const createRoleSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional().nullable(),
});
export type CreateRoleInput = z.infer<typeof createRoleSchema>;

export const updateRoleSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
});
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;

export const rolePermissionSchema = z.object({
  roleId: z.string().uuid(),
  permissionId: z.string().uuid(),
  scope: z.string(),
});
export type RolePermissionInput = z.infer<typeof rolePermissionSchema>;

export const idParam = z.object({ id: z.string().uuid() });

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(25),
  q: z.string().trim().max(100).optional(),
  sort: z.string().max(50).optional(),
});
export type ListQuery = z.infer<typeof listQuery>;

export interface MeResponse {
  id: string;
  name: string;
  email: string | null;
  roles: string[];
  permissions: Record<string, string[]>; // permission key -> scopes
  mustChangePassword: boolean;
}