import type { AuthSessionResponse, LoginRequest, User } from '@/types';

export interface IAuthService {
  login(input: LoginRequest): Promise<AuthSessionResponse>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
}
