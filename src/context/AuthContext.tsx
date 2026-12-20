import { useQueryClient } from '@tanstack/react-query';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { env } from '@/config/env';
import { AuthContext } from '@/context/authStore';
import { authService } from '@/services';
import { setOnUnauthorizedHandler } from '@/services/api/httpClient';
import {
  resetMockDb,
  switchMockRole as switchMockRoleControl,
  switchMockUser as switchMockUserControl,
} from '@/services/mockControls';
import type { LoginRequest, User, UserRole } from '@/types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    setOnUnauthorizedHandler(() => {
      if (mounted) {
        setUser(null);
      }
      queryClient.clear();
    });

    authService
      .getCurrentUser()
      .then((currentUser) => {
        if (mounted) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        if (mounted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
      setOnUnauthorizedHandler(null);
    };
  }, [queryClient]);

  const login = useCallback(
    async (input: LoginRequest): Promise<User> => {
      const session = await authService.login(input);
      queryClient.clear();
      setUser(session.user);
      return session.user;
    },
    [queryClient],
  );

  const logout = useCallback(async (): Promise<void> => {
    await authService.logout();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const switchMockRole = useCallback(
    async (role: UserRole): Promise<void> => {
      if (!env.isMockMode) return;
      const nextUser = switchMockRoleControl(role);
      queryClient.clear();
      setUser(nextUser);
    },
    [queryClient],
  );

  const switchMockUser = useCallback(
    async (userId: string | null): Promise<void> => {
      if (!env.isMockMode) return;
      const nextUser = switchMockUserControl(userId);
      queryClient.clear();
      setUser(nextUser);
    },
    [queryClient],
  );

  const resetMockData = useCallback(async (): Promise<void> => {
    if (!env.isMockMode) return;
    resetMockDb();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user,
      role: (user?.role ?? 'GUEST') as UserRole,
      isAuthenticated: user !== null,
      isLoading,
      login,
      logout,
      switchMockRole,
      switchMockUser,
      resetMockData,
    }),
    [user, isLoading, login, logout, switchMockRole, switchMockUser, resetMockData],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
