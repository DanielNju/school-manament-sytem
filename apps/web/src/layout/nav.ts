import type { PermissionKey } from '@hsms/shared';

export interface NavItem {
  label: string;
  to: string;
  /** Item is shown if the user has ANY of these permissions. Empty = always shown. */
  anyOf: PermissionKey[];
}

/** Sidebar from docs/UI-UX-SPECIFICATION.md §3 — grows as modules are built. */
export const NAV: NavItem[] = [
  { label: 'Dashboard', to: '/', anyOf: [] },
  { label: 'Learners', to: '/learners', anyOf: ['students.view'] },
  { label: 'Academics', to: '/academics', anyOf: ['academic.view', 'curriculum.view'] },
  {
    label: 'Assessment',
    to: '/assessment',
    anyOf: ['assessment_results.view', 'assessments.view'],
  },
  { label: 'Attendance', to: '/attendance', anyOf: ['attendance.view'] },
  { label: 'Report forms', to: '/report-forms', anyOf: ['report_forms.view'] },
  { label: 'Finance', to: '/finance', anyOf: ['fees.view', 'payments.view'] },
  { label: 'Admissions', to: '/admissions', anyOf: ['applications.view'] },
  { label: 'Communication', to: '/communication', anyOf: ['announcements.view', 'messages.view'] },
  { label: 'Website', to: '/website', anyOf: ['website.view'] },
  { label: 'Users', to: '/users', anyOf: ['users.view'] },
  { label: 'Roles', to: '/roles', anyOf: ['roles.view'] },
  { label: 'Audit Logs', to: '/audit-logs', anyOf: ['audit_logs.view'] },
  { label: 'Two-factor authentication', to: '/two-factor', anyOf: ['users.view'] },
  { label: 'Settings', to: '/settings', anyOf: ['settings.view'] },
];

export function visibleNav(permissions: Record<string, string[]>): NavItem[] {
  return NAV.filter(
    (i) => i.anyOf.length === 0 || i.anyOf.some((p) => (permissions[p]?.length ?? 0) > 0),
  );
}
