// Shared Zod schemas used across frontend and backend
import { z } from 'zod';

export const LoginSchema = z.object({
  identifier: z.string().min(1, 'Identifier is required'),
  password: z.string().min(1, 'Password is required'),
});

export const RegisterStudentSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  username: z.string().min(1, 'Username is required'),
  admissionNo: z.string().min(1, 'Admission number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  class: z.string().min(1, 'Class is required'),
  stream: z.string().min(1, 'Stream is required'),
});

export const StudentSchema = z.object({
  admission_no: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  class: z.string(),
  stream: z.string(),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterStudentInput = z.infer<typeof RegisterStudentSchema>;
export type StudentInput = z.infer<typeof StudentSchema>;
