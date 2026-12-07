import { describe, expect, it } from 'vitest';
import { visibleNav } from './nav';

describe('visibleNav', () => {
  it('always shows the dashboard and hides everything else without permissions', () => {
    expect(visibleNav({}).map((i) => i.label)).toEqual(['Dashboard']);
  });
  it('shows only the modules a role can use', () => {
    const labels = visibleNav({ 'fees.view': ['FINANCE'], 'students.view': ['SCHOOL'] }).map(
      (i) => i.label,
    );
    expect(labels).toContain('Finance');
    expect(labels).toContain('Learners');
    expect(labels).not.toContain('Settings');
  });
});
