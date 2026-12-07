// Shared types used across frontend and backend

export type UserRole = 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'PRINCIPAL' | 'DEPUTY_PRINCIPAL' | 'ACADEMIC_ADMIN' | 'HOD' | 'TEACHER' | 'CLASS_TEACHER' | 'ACCOUNTANT' | 'BURSAR' | 'LIBRARIAN' | 'BOARDING_ADMIN' | 'MEDICAL_STAFF' | 'TRANSPORT_ADMIN' | 'INVENTORY_OFFICER' | 'ICT_ADMIN' | 'PARENT' | 'STUDENT' | 'GUEST';

export type PermissionScope = 'ALL' | 'SCHOOL' | 'DEPARTMENT' | 'ACADEMIC' | 'CLASS' | 'ASSIGNED_CLASSES' | 'ASSIGNED_SUBJECTS' | 'SELF' | 'OWN_CHILDREN' | 'FINANCE' | 'LIBRARY' | 'BOARDING' | 'MEDICAL' | 'TRANSPORT' | 'INVENTORY' | 'PUBLIC';

export interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  roles: UserRole[];
  permissions: string[];
}

export interface Student {
  id: string;
  admission_no: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  class?: string;
  stream?: string;
  status: string;
  residence: 'day' | 'boarder';
}

export interface Mark {
  id: string;
  student_id: string;
  subject: string;
  score: number;
  max_marks: number;
  grade: string;
  points: number;
}

export interface FeeBalance {
  student_id: string;
  total_invoiced_cents: number;
  total_paid_cents: number;
  balance_cents: number;
}
