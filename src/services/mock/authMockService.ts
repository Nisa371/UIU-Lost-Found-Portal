import type { IAuthService } from '@/services/contracts';
import {
  getMockCurrentUser,
  getMockState,
  setMockCurrentUser,
  simulateDelay,
} from '@/services/mock/mockDb';
import {
  ApiError,
  type AuthSessionResponse,
  type LoginRequest,
  type User,
} from '@/types';

export const authMockService: IAuthService = {
  async login(input: LoginRequest): Promise<AuthSessionResponse> {
    await simulateDelay();
    const identifier = input.identifier.trim().toLowerCase();
    if (!identifier || !input.password.trim()) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Please provide both your UIU email/ID and password.',
      );
    }

    const state = getMockState();
    const matched = state.users.find(
      (u) =>
        u.email.toLowerCase() === identifier ||
        u.universityId.toLowerCase() === identifier,
    );

    if (!matched) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Invalid UIU credentials. Try student@uiu.ac.bd, staff@uiu.ac.bd, or admin@uiu.ac.bd.',
      );
    }

    const user = setMockCurrentUser(matched.id)!;
    return {
      user,
      accessToken: `mock-token-${user.id}`,
    };
  },

  async logout(): Promise<void> {
    await simulateDelay();
    setMockCurrentUser(null);
  },

  async getCurrentUser(): Promise<User | null> {
    await simulateDelay();
    return getMockCurrentUser();
  },
};
