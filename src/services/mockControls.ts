import { env } from '@/config/env';
import {
  getMockState,
  resetMockDb as resetDbInternal,
  setMockCurrentUser,
  switchMockRole as switchRoleInternal,
} from '@/services/mock/mockDb';
import type { User, UserRole } from '@/types';

export interface MockDemoAccount {
  role: UserRole;
  label: string;
  email?: string;
  universityId?: string;
}

export const MOCK_DEMO_ACCOUNTS: readonly MockDemoAccount[] = [
  { role: 'GUEST', label: 'Guest' },
  {
    role: 'STUDENT_STAFF',
    label: 'Student (Nisa)',
    email: 'student@uiu.ac.bd',
    universityId: '011221001',
  },
  {
    role: 'ADMIN',
    label: 'Admin (Dr. Kamal)',
    email: 'admin@uiu.ac.bd',
    universityId: 'ADM-001',
  },
] as const;

export function getMockUsers(): User[] {
  if (!env.isMockMode) return [];
  return getMockState().users;
}

export function switchMockUser(userId: string | null): User | null {
  if (!env.isMockMode) return null;
  return setMockCurrentUser(userId);
}

export function switchMockRole(role: UserRole): User | null {
  if (!env.isMockMode) return null;
  return switchRoleInternal(role);
}

export function resetMockDb(): void {
  if (!env.isMockMode) return;
  resetDbInternal();
}
