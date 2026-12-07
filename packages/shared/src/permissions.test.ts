import { describe, expect, it } from 'vitest';
import { DEFAULT_ROLE_GRANTS, PERMISSIONS } from './permissions';

describe('permissions catalogue', () => {
  it('has unique keys in resource.action format', () => {
    expect(new Set(PERMISSIONS).size).toBe(PERMISSIONS.length);
    for (const p of PERMISSIONS) expect(p).toMatch(/^[a-z_]+\.[a-z_]+$/);
  });
  it('every seeded grant references a known permission', () => {
    const known = new Set<string>(PERMISSIONS);
    for (const grants of Object.values(DEFAULT_ROLE_GRANTS))
      for (const g of grants ?? []) expect(known.has(g.permission)).toBe(true);
  });
  it('super admin cannot read medical or learner results by default', () => {
    const keys = (DEFAULT_ROLE_GRANTS.SUPER_ADMIN ?? []).map((g) => g.permission as string);
    expect(keys).not.toContain('medical.view');
    expect(keys).not.toContain('results.view');
  });
  it('parents cannot edit assessment results', () => {
    const keys = (DEFAULT_ROLE_GRANTS.PARENT ?? []).map((g) => g.permission as string);
    expect(keys.some((k) => k.startsWith('assessment_results.'))).toBe(false);
    expect(keys.some((k) => k.endsWith('.update'))).toBe(false);
  });
  it('teachers cannot see finance', () => {
    const keys = (DEFAULT_ROLE_GRANTS.TEACHER ?? []).map((g) => g.permission as string);
    expect(keys.some((k) => /^(fees|payments|receipts|finance_reports|expenses)\./.test(k))).toBe(
      false,
    );
  });
});
