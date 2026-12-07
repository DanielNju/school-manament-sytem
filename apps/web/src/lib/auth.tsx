import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { MeResponse, PermissionKey } from '@hsms/shared';
import { api, refreshSession, setAccessToken } from './api';
import { queryClient } from './queryClient';

interface AuthState {
  user: MeResponse | null;
  loading: boolean;
  login: (identifier: string, password: string, twoFactorCode?: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  /** UI convenience only — the API enforces permissions. */
  can: (permission: PermissionKey) => boolean;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (await refreshSession()) setUser(await api<MeResponse>('/me'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (identifier: string, password: string, twoFactorCode?: string) => {
    queryClient.clear();
    const res = await api<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, ...(twoFactorCode ? { twoFactorCode } : {}) }),
    });
    setAccessToken(res.access_token);
    setUser(await api<MeResponse>('/me'));
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => undefined);
    setAccessToken(null);
    setUser(null);
    queryClient.clear();
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    await api('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    // Refresh user to clear mustChangePassword flag
    setUser(await api<MeResponse>('/me'));
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      login,
      logout,
      changePassword,
      can: (p) => (user?.permissions[p]?.length ?? 0) > 0,
    }),
    [user, loading, login, logout, changePassword],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>');
  return v;
}
