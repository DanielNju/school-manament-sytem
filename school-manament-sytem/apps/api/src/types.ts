import type { Scope } from '@hsms/shared';

/** The authenticated user with effective permissions (union of all role grants). */
export interface Principal {
  userId: string;
  name: string;
  email: string | null;
  roles: string[];
  /** permission key -> scopes granted */
  permissions: Record<string, Scope[]>;
}

export type PrincipalLoader = (userId: string) => Promise<Principal | null>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      requestId?: string;
      principal?: Principal;
      /** Scopes granted for the permission checked by requirePermission() */
      scopes?: Scope[];
    }
  }
}
