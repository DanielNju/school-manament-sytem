import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(254), // email or phone
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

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
}
