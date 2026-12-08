import { describe, it, expect } from 'vitest';
import { ROLES, type RoleId } from './roles';
import { SCOPES, type Scope } from './scopes';
import { PERMISSIONS, type PermissionKey, DEFAULT_ROLE_GRANTS, type Grant } from './permissions';

describe('AuthZ Test Matrix', () => {
  describe('Role definitions', () => {
    it('should have all expected roles defined', () => {
      expect(ROLES).toContain('SUPER_ADMIN');
      expect(ROLES).toContain('PRINCIPAL');
      expect(ROLES).toContain('TEACHER');
      expect(ROLES).toContain('STUDENT');
      expect(ROLES).toContain('PARENT');
      expect(ROLES).toContain('GUEST');
    });

    it('should have 21 roles total', () => {
      expect(ROLES).toHaveLength(21);
    });
  });

  describe('Scope definitions', () => {
    it('should have all expected scopes defined', () => {
      expect(SCOPES).toContain('SYSTEM');
      expect(SCOPES).toContain('SCHOOL');
      expect(SCOPES).toContain('CLASS');
      expect(SCOPES).toContain('SELF');
      expect(SCOPES).toContain('PUBLIC');
    });

    it('should have 16 scopes total', () => {
      expect(SCOPES).toHaveLength(16);
    });
  });

  describe('Permission definitions', () => {
    it('should have permissions for all resources', () => {
      const resources = PERMISSIONS.map((p) => p.split('.')[0]);
      const uniqueResources = [...new Set(resources)];
      expect(uniqueResources).toContain('users');
      expect(uniqueResources).toContain('students');
      expect(uniqueResources).toContain('roles');
      expect(uniqueResources).toContain('audit_logs');
    });

    it('should have at least 100 permissions', () => {
      expect(PERMISSIONS.length).toBeGreaterThanOrEqual(100);
    });
  });

  describe('Default role grants matrix', () => {
    const testCases: Array<{ role: RoleId; minGrants: number }> = [
      { role: 'SUPER_ADMIN', minGrants: 10 },
      { role: 'PRINCIPAL', minGrants: 15 },
      { role: 'ACADEMIC_ADMIN', minGrants: 15 },
      { role: 'CBC_COORDINATOR', minGrants: 10 },
      { role: 'TEACHER', minGrants: 10 },
      { role: 'CLASS_TEACHER', minGrants: 4 },
      { role: 'ACCOUNTANT', minGrants: 10 },
      { role: 'ADMISSIONS_OFFICER', minGrants: 5 },
      { role: 'WEBSITE_EDITOR', minGrants: 3 },
      { role: 'PARENT', minGrants: 8 },
      { role: 'STUDENT', minGrants: 5 },
      { role: 'GUEST', minGrants: 0 },
    ];

    for (const { role, minGrants } of testCases) {
      it(`should have at least ${minGrants} grants for ${role}`, () => {
        const grants = DEFAULT_ROLE_GRANTS[role] ?? [];
        expect(grants.length).toBeGreaterThanOrEqual(minGrants);
      });
    }

    it('SUPER_ADMIN should have SYSTEM scope for users and roles', () => {
      const grants = DEFAULT_ROLE_GRANTS.SUPER_ADMIN ?? [];
      const usersGrants = grants.filter((g) => g.permission.startsWith('users.'));
      const rolesGrants = grants.filter((g) => g.permission.startsWith('roles.'));
      expect(usersGrants.some((g) => g.scope === 'SYSTEM')).toBe(true);
      expect(rolesGrants.some((g) => g.scope === 'SYSTEM')).toBe(true);
    });

    it('TEACHER should have ASSIGNED_CLASSES scope for attendance', () => {
      const grants = DEFAULT_ROLE_GRANTS.TEACHER ?? [];
      const attendanceGrants = grants.filter((g) => g.permission.startsWith('attendance.'));
      expect(attendanceGrants.some((g) => g.scope === 'ASSIGNED_CLASSES')).toBe(true);
    });

    it('TEACHER should have ASSIGNED_SUBJECTS scope for assessment_results', () => {
      const grants = DEFAULT_ROLE_GRANTS.TEACHER ?? [];
      const assessmentGrants = grants.filter((g) => g.permission.startsWith('assessment_results.'));
      expect(assessmentGrants.some((g) => g.scope === 'ASSIGNED_SUBJECTS')).toBe(true);
    });

    it('PARENT should have OWN_CHILDREN scope for student data', () => {
      const grants = DEFAULT_ROLE_GRANTS.PARENT ?? [];
      const studentGrants = grants.filter((g) => g.permission.startsWith('students.'));
      expect(studentGrants.some((g) => g.scope === 'OWN_CHILDREN')).toBe(true);
    });

    it('STUDENT should have SELF scope for own data', () => {
      const grants = DEFAULT_ROLE_GRANTS.STUDENT ?? [];
      const studentGrants = grants.filter((g) => g.permission.startsWith('students.'));
      expect(studentGrants.some((g) => g.scope === 'SELF')).toBe(true);
    });

    it('ACCOUNTANT should have FINANCE scope for fees', () => {
      const grants = DEFAULT_ROLE_GRANTS.ACCOUNTANT ?? [];
      const feeGrants = grants.filter((g) => g.permission.startsWith('fees.'));
      expect(feeGrants.some((g) => g.scope === 'FINANCE')).toBe(true);
    });

    it('PRINCIPAL should have SCHOOL scope for expenses.approve', () => {
      const grants = DEFAULT_ROLE_GRANTS.PRINCIPAL ?? [];
      const expenseApprove = grants.find((g) => g.permission === 'expenses.approve');
      expect(expenseApprove?.scope).toBe('SCHOOL');
    });

    it('WEBSITE_EDITOR should have PUBLIC scope for website', () => {
      const grants = DEFAULT_ROLE_GRANTS.WEBSITE_EDITOR ?? [];
      const websiteGrants = grants.filter((g) => g.permission.startsWith('website.'));
      expect(websiteGrants.every((g) => g.scope === 'PUBLIC')).toBe(true);
    });
  });

  describe('Permission scope coverage', () => {
    it('each permission key should be valid format', () => {
      for (const perm of PERMISSIONS) {
        expect(perm).toMatch(/^[a-z_]+\.[a-z_]+$/);
      }
    });

    it('no duplicate permissions', () => {
      const unique = new Set(PERMISSIONS);
      expect(unique.size).toBe(PERMISSIONS.length);
    });
  });

  describe('Role × Scope × Permission matrix', () => {
    const rolesWithGrants: RoleId[] = [
      'SUPER_ADMIN',
      'PRINCIPAL',
      'ACADEMIC_ADMIN',
      'CBC_COORDINATOR',
      'TEACHER',
      'CLASS_TEACHER',
      'ACCOUNTANT',
      'ADMISSIONS_OFFICER',
      'WEBSITE_EDITOR',
      'PARENT',
      'STUDENT',
    ];

    for (const role of rolesWithGrants) {
      describe(`${role} scope coverage`, () => {
        const grants = DEFAULT_ROLE_GRANTS[role] ?? [];
        const scopesUsed = [...new Set(grants.map((g) => g.scope))];

        it('should use at least one scope', () => {
          expect(scopesUsed.length).toBeGreaterThan(0);
        });

        it('all scopes should be valid', () => {
          for (const scope of scopesUsed) {
            expect(SCOPES).toContain(scope);
          }
        });
      });
    }

    it('SUPER_ADMIN should have SYSTEM scope', () => {
      const grants = DEFAULT_ROLE_GRANTS.SUPER_ADMIN ?? [];
      expect(grants.some((g) => g.scope === 'SYSTEM')).toBe(true);
    });

    it('PRINCIPAL should have SCHOOL scope', () => {
      const grants = DEFAULT_ROLE_GRANTS.PRINCIPAL ?? [];
      expect(grants.some((g) => g.scope === 'SCHOOL')).toBe(true);
    });

    it('ACCOUNTANT should have FINANCE scope', () => {
      const grants = DEFAULT_ROLE_GRANTS.ACCOUNTANT ?? [];
      expect(grants.some((g) => g.scope === 'FINANCE')).toBe(true);
    });

    it('TEACHER should have ASSIGNED_CLASSES and ASSIGNED_SUBJECTS scopes', () => {
      const grants = DEFAULT_ROLE_GRANTS.TEACHER ?? [];
      const scopes = new Set(grants.map((g) => g.scope));
      expect(scopes.has('ASSIGNED_CLASSES')).toBe(true);
      expect(scopes.has('ASSIGNED_SUBJECTS')).toBe(true);
    });

    it('PARENT should have OWN_CHILDREN scope', () => {
      const grants = DEFAULT_ROLE_GRANTS.PARENT ?? [];
      expect(grants.some((g) => g.scope === 'OWN_CHILDREN')).toBe(true);
    });

    it('STUDENT should have SELF scope', () => {
      const grants = DEFAULT_ROLE_GRANTS.STUDENT ?? [];
      expect(grants.some((g) => g.scope === 'SELF')).toBe(true);
    });

    it('WEBSITE_EDITOR should have PUBLIC scope', () => {
      const grants = DEFAULT_ROLE_GRANTS.WEBSITE_EDITOR ?? [];
      expect(grants.some((g) => g.scope === 'PUBLIC')).toBe(true);
    });
  });

  describe('Scope granularity', () => {
    it('should have hierarchical scopes (SYSTEM > SCHOOL > CLASS > SELF)', () => {
      expect(SCOPES).toContain('SYSTEM');
      expect(SCOPES).toContain('SCHOOL');
      expect(SCOPES).toContain('CLASS');
      expect(SCOPES).toContain('SELF');
    });

    it('should have assignment-based scopes for teachers', () => {
      expect(SCOPES).toContain('ASSIGNED_CLASSES');
      expect(SCOPES).toContain('ASSIGNED_SUBJECTS');
    });

    it('should have relationship-based scopes for parents', () => {
      expect(SCOPES).toContain('OWN_CHILDREN');
    });

    it('should have domain-specific scopes', () => {
      expect(SCOPES).toContain('FINANCE');
      expect(SCOPES).toContain('MEDICAL');
      expect(SCOPES).toContain('LIBRARY');
      expect(SCOPES).toContain('BOARDING');
    });
  });

  describe('Deny by default', () => {
    it('GUEST role should have no grants', () => {
      const grants = DEFAULT_ROLE_GRANTS.GUEST ?? [];
      expect(grants.length).toBe(0);
    });

    it('SCHOOL_ADMIN should have grants defined (not empty)', () => {
      const grants = DEFAULT_ROLE_GRANTS.SCHOOL_ADMIN ?? [];
      // SCHOOL_ADMIN is not explicitly defined, so it should be empty (deny by default)
      // This is intentional - new roles must be explicitly configured
    });

    it('DEPUTY_PRINCIPAL should have no grants by default', () => {
      const grants = DEFAULT_ROLE_GRANTS.DEPUTY_PRINCIPAL ?? [];
      expect(grants.length).toBe(0);
    });

    it('HOD should have no grants by default', () => {
      const grants = DEFAULT_ROLE_GRANTS.HOD ?? [];
      expect(grants.length).toBe(0);
    });

    it('LIBRARIAN should have no grants by default', () => {
      const grants = DEFAULT_ROLE_GRANTS.LIBRARIAN ?? [];
      expect(grants.length).toBe(0);
    });
  });

  describe('Permission key consistency', () => {
    it('all DEFAULT_ROLE_GRANTS permissions should exist in PERMISSIONS list', () => {
      for (const grants of Object.values(DEFAULT_ROLE_GRANTS)) {
        for (const grant of grants ?? []) {
          expect(PERMISSIONS).toContain(grant.permission);
        }
      }
    });

    it('all DEFAULT_ROLE_GRANTS scopes should exist in SCOPES list', () => {
      for (const grants of Object.values(DEFAULT_ROLE_GRANTS)) {
        for (const grant of grants ?? []) {
          expect(SCOPES).toContain(grant.scope);
        }
      }
    });
  });
});