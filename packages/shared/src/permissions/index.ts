// Permission keys used across the system (resource.action format)

export const PERMISSIONS = {
  // Students
  students: { view: 'students.view', create: 'students.create', update: 'students.update', delete: 'students.delete', export: 'students.export' },
  // Academics
  academic: { view: 'academic.view', create: 'academic.create', update: 'academic.update', delete: 'academic.delete' },
  classes: { view: 'classes.view', create: 'classes.create', update: 'classes.update', delete: 'classes.delete' },
  subjects: { view: 'subjects.view', create: 'subjects.create', update: 'subjects.update', delete: 'subjects.delete' },
  // Attendance
  attendance: { view: 'attendance.view', create: 'attendance.create', update: 'attendance.update', export: 'attendance.export' },
  // Assessments / marks
  assessments: { view: 'assessments.view', create: 'assessments.create', update: 'assessments.update', delete: 'assessments.delete' },
  marks: { view: 'marks.view', create: 'marks.create', update: 'marks.update', export: 'marks.export' },
  results: { view: 'results.view', publish: 'results.publish', export: 'results.export' },
  // Finance
  fees: { view: 'fees.view', create: 'fees.create', update: 'fees.update', delete: 'fees.delete' },
  payments: { view: 'payments.view', create: 'payments.create', update: 'payments.update' },
  receipts: { view: 'receipts.view', create: 'receipts.create', export: 'receipts.export' },
  finance_reports: { view: 'finance_reports.view', export: 'finance_reports.export' },
  // Communication
  announcements: { view: 'announcements.view', create: 'announcements.create', update: 'announcements.update', delete: 'announcements.delete', publish: 'announcements.publish' },
  messages: { view: 'messages.view', create: 'messages.create' },
  notifications: { view: 'notifications.view', send: 'notifications.send' },
  // System
  users: { view: 'users.view', create: 'users.create', update: 'users.update', delete: 'users.delete' },
  roles: { view: 'roles.view', create: 'roles.create', update: 'roles.update', delete: 'roles.delete' },
  permissions: { view: 'permissions.view', update: 'permissions.update' },
  settings: { view: 'settings.view', update: 'settings.update' },
  audit_logs: { view: 'audit_logs.view' },
} as const;

export type PermissionKey = typeof PERMISSIONS;
