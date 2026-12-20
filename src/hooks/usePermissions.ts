import { useAuth } from '@/hooks/useAuth';

export function usePermissions() {
  const { role, isAuthenticated } = useAuth();
  const isGuest = role === 'GUEST';
  const isStudentOrStaff = role === 'STUDENT_STAFF';
  const isAdmin = role === 'ADMIN';

  return {
    role,
    isGuest,
    isAuthenticated,
    isStudentOrStaff,
    isAdmin,
    canReportItems: isStudentOrStaff,
    canClaimItems: isStudentOrStaff,
    canChat: isAuthenticated,
    canAccessAdmin: isAdmin,
  };
}
