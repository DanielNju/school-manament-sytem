import type { ReactNode } from 'react';
import type { PermissionKey } from '@hsms/shared';
import { useAuth } from '../lib/auth';

/** Hides UI the user cannot use. Convenience only; never a security boundary. */
export function Can({ permission, children }: { permission: PermissionKey; children: ReactNode }) {
  const { can } = useAuth();
  return can(permission) ? <>{children}</> : null;
}
