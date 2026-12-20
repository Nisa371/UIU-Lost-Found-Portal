import {
  clearAccessToken,
  httpRequest,
  setAccessToken,
} from '@/services/api/httpClient';
import type { IAuthService } from '@/services/contracts';
import { ApiError, type AuthSessionResponse, type LoginRequest, type User } from '@/types';

export const authApiService: IAuthService = {
  async login(input: LoginRequest): Promise<AuthSessionResponse> {
    const session = await httpRequest<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      body: input,
      skipAuth: true,
    });
    if (session.accessToken) {
      setAccessToken(session.accessToken);
    }
    return session;
  },

  async logout(): Promise<void> {
    try {
      await httpRequest<void>('/auth/logout', { method: 'POST' });
    } finally {
      clearAccessToken();
    }
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      return await httpRequest<User>('/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },
};
