import type { ReactNode } from 'react';
import type { PermissionKey } from '@hsms/shared';
import { useAuth } from '../lib/auth';

interface CanProps {
  children: ReactNode;
  permission?: PermissionKey;
  anyOf?: PermissionKey[];
}

/** Hides UI the user cannot use. Convenience only; never a security boundary. */
export function Can({ permission, anyOf, children }: CanProps) {
  const { can } = useAuth();
  const hasPermission = permission
    ? can(permission)
    : anyOf
      ? anyOf.some((p) => can(p))
      : true;
  return hasPermission ? <>{children}</> : null;
}
