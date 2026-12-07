/** Access scopes (see docs/USER-ROLES.md §22). Scope limits WHICH records a permission applies to. */
export const SCOPES = [
  'SYSTEM',
  'SCHOOL',
  'DEPARTMENT',
  'ACADEMIC',
  'CLASS',
  'ASSIGNED_CLASSES',
  'ASSIGNED_SUBJECTS',
  'SELF',
  'OWN_CHILDREN',
  'FINANCE',
  'LIBRARY',
  'BOARDING',
  'MEDICAL',
  'TRANSPORT',
  'INVENTORY',
  'PUBLIC',
] as const;

export type Scope = (typeof SCOPES)[number];
