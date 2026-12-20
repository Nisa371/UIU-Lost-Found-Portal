import { type ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingSkeleton } from '@/components/feedback/LoadingSkeleton';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types';

export interface RoleGuardProps {
  allowedRoles: UserRole[];
  children?: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { role, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md px-6 py-16">
        <LoadingSkeleton variant="line" count={4} />
      </div>
    );
  }

  if (!allowedRoles.includes(role)) {
    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/unauthorized" replace />;
  }

  return children ?? <Outlet />;
}
