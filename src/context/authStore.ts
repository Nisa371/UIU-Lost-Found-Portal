import { createContext } from 'react';
import type { LoginRequest, User, UserRole } from '@/types';

export interface AuthContextValue {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (input: LoginRequest) => Promise<User>;
  logout: () => Promise<void>;
  switchMockRole: (role: UserRole) => Promise<void>;
  switchMockUser: (userId: string | null) => Promise<void>;
  resetMockData: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
