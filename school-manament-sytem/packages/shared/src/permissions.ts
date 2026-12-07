import type { RoleId } from './roles';
import type { Scope } from './scopes';

/**
 * Permission keys use `resource.action` (docs/PERMISSIONS.md).
 * NOTE: the API spec still says `.read`; the permissions doc says `.view`. This code follows PERMISSIONS.md.
 * See docs/BUILD-GUIDE.md "Known inconsistencies".
 */
const CRUD = ['view', 'create', 'update', 'delete'] as const;

const R = {
  students: [...CRUD, 'export', 'approve'],
  academic: [...CRUD],
  classes: [...CRUD],
  subjects: [...CRUD],
  pathways: [...CRUD],
  attendance: ['view', 'create', 'update', 'export'],
  assessments: [...CRUD],
  marks: ['view', 'create', 'update', 'export'],
  results: ['view', 'publish', 'export'],
  fees: [...CRUD],
  payments: ['view', 'create', 'update'],
  receipts: ['view', 'create', 'export'],
  finance_reports: ['view', 'export'],
  announcements: [...CRUD, 'publish'],
  messages: ['view', 'create'],
  notifications: ['view', 'send'],
  books: [...CRUD],
  loans: ['view', 'create', 'update'],
  fines: ['view', 'create', 'update'],
  dormitories: [...CRUD],
  rooms: ['view', 'create', 'update'],
  beds: ['view', 'create', 'update'],
  boarding_attendance: ['view', 'create', 'update'],
  medical: ['view', 'create', 'update', 'export'],
  discipline: [...CRUD, 'export'],
  vehicles: [...CRUD],
  drivers: ['view', 'create', 'update'],
  routes: [...CRUD],
  inventory: [...CRUD, 'export'],
  users: [...CRUD],
  roles: [...CRUD],
  permissions: ['view', 'update'],
  settings: ['view', 'update'],
  audit_logs: ['view'],
  // ---- CBC additions (proposed; add to docs/PERMISSIONS.md) ----
  curriculum: [...CRUD], // learning areas, strands, outcomes
  rating_scales: [...CRUD], // performance levels, score bands, rubrics
  assessment_results: ['view', 'create', 'update', 'submit', 'review', 'lock', 'unlock'],
  competencies: ['view', 'rate'],
  report_forms: ['view', 'create', 'approve', 'publish', 'export'],
  progress: ['view'],
  // ---- Principal's brief additions ----
  applications: ['view', 'review', 'decide', 'convert'],
  expenses: [...CRUD, 'approve'],
  budgets: [...CRUD],
  website: ['view', 'update', 'publish'],
  contact_messages: ['view', 'update'],
} as const satisfies Record<string, readonly string[]>;

type Resources = typeof R;
export type PermissionKey = {
  [K in keyof Resources]: `${K & string}.${Resources[K][number]}`;
}[keyof Resources];

export const PERMISSIONS: PermissionKey[] = Object.entries(R).flatMap(([resource, actions]) =>
  (actions as readonly string[]).map((a) => `${resource}.${a}` as PermissionKey),
);

export interface Grant {
  permission: PermissionKey;
  scope: Scope;
}

const grant = (scope: Scope, ...permissions: PermissionKey[]): Grant[] =>
  permissions.map((permission) => ({ permission, scope }));

/** Everything on a resource (all its actions) */
const all = (scope: Scope, ...resources: (keyof Resources)[]): Grant[] =>
  resources.flatMap((r) =>
    (R[r] as readonly string[]).map((a) => ({ permission: `${r}.${a}` as PermissionKey, scope })),
  );

/**
 * Default role → permission seed. This is a STARTING POINT — the school must review it with the Principal.
 * Roles not listed here get no permissions until configured (deny by default).
 */
export const DEFAULT_ROLE_GRANTS: Partial<Record<RoleId, Grant[]>> = {
  // Technical control. Deliberately NO medical, finance data, or learner assessment access.
  SUPER_ADMIN: [
    ...all('SYSTEM', 'users', 'roles', 'settings', 'permissions'),
    ...grant('SYSTEM', 'audit_logs.view'),
  ],

  PRINCIPAL: [
    ...grant(
      'SCHOOL',
      'students.view',
      'attendance.view',
      'results.view',
      'results.publish',
      'finance_reports.view',
      'discipline.view',
      'announcements.view',
      'announcements.create',
      'announcements.publish',
      'report_forms.view',
      'report_forms.approve',
      'report_forms.publish',
      'assessment_results.view',
      'assessment_results.unlock',
      'progress.view',
      'expenses.view',
      'expenses.approve',
      'applications.view',
      'audit_logs.view',
    ),
  ],

  ACADEMIC_ADMIN: [
    ...all('ACADEMIC', 'academic', 'classes', 'subjects', 'pathways', 'assessments', 'curriculum'),
    ...grant(
      'ACADEMIC',
      'students.view',
      'results.view',
      'results.publish',
      'assessment_results.view',
      'assessment_results.review',
      'assessment_results.lock',
      'assessment_results.unlock',
      'report_forms.view',
      'report_forms.create',
      'progress.view',
    ),
  ],

  CBC_COORDINATOR: [
    ...all('ACADEMIC', 'curriculum', 'rating_scales'),
    ...grant(
      'ACADEMIC',
      'assessment_results.view',
      'assessment_results.review',
      'progress.view',
      'report_forms.view',
      'results.view',
    ),
  ],

  TEACHER: [
    ...grant(
      'ASSIGNED_CLASSES',
      'students.view',
      'attendance.view',
      'attendance.create',
      'attendance.update',
    ),
    ...grant(
      'ASSIGNED_SUBJECTS',
      'assessments.view',
      'assessment_results.view',
      'assessment_results.create',
      'assessment_results.update',
      'assessment_results.submit',
      'competencies.rate',
      'progress.view',
    ),
    ...grant('SCHOOL', 'announcements.view'),
    ...grant('SELF', 'messages.view', 'messages.create'),
  ],

  CLASS_TEACHER: [
    ...grant('CLASS', 'students.view', 'progress.view', 'report_forms.view', 'discipline.view'),
  ],

  ACCOUNTANT: [
    ...all('FINANCE', 'fees', 'payments', 'receipts', 'finance_reports', 'expenses', 'budgets'),
    ...grant('SCHOOL', 'students.view'), // minimal learner info only (name, adm no, class)
  ],

  ADMISSIONS_OFFICER: [
    ...all('SCHOOL', 'applications'),
    ...grant('SCHOOL', 'students.view', 'students.create', 'students.update'),
  ],

  WEBSITE_EDITOR: [...all('PUBLIC', 'website'), ...grant('PUBLIC', 'contact_messages.view')],

  PARENT: [
    ...grant(
      'OWN_CHILDREN',
      'students.view',
      'attendance.view',
      'results.view',
      'report_forms.view',
      'progress.view',
      'fees.view',
      'receipts.view',
    ),
    ...grant('SCHOOL', 'announcements.view'),
    ...grant('SELF', 'messages.view', 'messages.create'),
  ],

  STUDENT: [
    ...grant('SELF', 'students.view', 'attendance.view', 'results.view', 'progress.view'),
    ...grant('SCHOOL', 'announcements.view'),
  ],
};
