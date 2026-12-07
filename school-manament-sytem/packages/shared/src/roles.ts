/** Role IDs. Seeded defaults from docs/USER-ROLES.md plus CBC additions (docs/PRINCIPAL-BRIEF-ADDENDUM.md §7). */
export const ROLES = [
  'SUPER_ADMIN',
  'SCHOOL_ADMIN',
  'PRINCIPAL',
  'DEPUTY_PRINCIPAL',
  'ACADEMIC_ADMIN',
  'CBC_COORDINATOR', // CBC addition
  'HOD',
  'TEACHER',
  'CLASS_TEACHER',
  'ACCOUNTANT',
  'ADMISSIONS_OFFICER', // CBC addition
  'LIBRARIAN',
  'BOARDING_ADMIN',
  'MEDICAL_STAFF',
  'TRANSPORT_ADMIN',
  'INVENTORY_OFFICER',
  'ICT_ADMIN',
  'WEBSITE_EDITOR', // CBC addition
  'PARENT',
  'STUDENT',
  'GUEST',
] as const;

export type RoleId = (typeof ROLES)[number];
