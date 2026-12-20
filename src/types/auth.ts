export type UserRole = 'GUEST' | 'STUDENT_STAFF' | 'ADMIN';
export type AuthenticatedRole = Exclude<UserRole, 'GUEST'>;

export interface User {
  id: string;
  universityId: string;
  fullName: string;
  email: string;
  department?: string;
  role: AuthenticatedRole;
  avatarUrl?: string;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface AuthSessionResponse {
  user: User;
  accessToken?: string;
}
