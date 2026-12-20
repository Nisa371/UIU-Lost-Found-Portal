import { Link, useNavigate } from 'react-router-dom';
import { AdminLayout, PortalLayout, PublicLayout } from '@/components/layout';
import { Button } from '@/components/ui';
import { MockRoleSwitcher } from '@/features/auth/MockRoleSwitcher';
import { useAdminQueueCounts } from '@/features/admin/hooks/useAdmin';
import { useUnreadMessagesCount } from '@/features/chat/hooks/useChat';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

export function PublicShell() {
  const { user, isAuthenticated } = useAuth();

  return (
    <PublicLayout
      banner={<MockRoleSwitcher />}
      headerRight={
        isAuthenticated && user ? (
          <Link to={user.role === 'ADMIN' ? '/admin' : '/portal'}>
            <Button size="sm">
              {user.role === 'ADMIN' ? 'Admin Console' : 'Go to Portal'}
            </Button>
          </Link>
        ) : undefined
      }
    />
  );
}

export function PortalShell() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const unreadMessagesCount = useUnreadMessagesCount(Boolean(user));

  const handleLogout = async () => {
    await logout();
    showToast({
      title: 'Signed out',
      message: 'You have been signed out safely.',
      variant: 'info',
    });
    navigate('/');
  };

  return (
    <PortalLayout
      banner={<MockRoleSwitcher />}
      unreadMessagesCount={unreadMessagesCount}
      user={
        user
          ? {
              fullName: user.fullName,
              roleLabel: user.department
                ? `${user.department} \u2022 ${user.universityId}`
                : user.universityId,
              isAdmin: user.role === 'ADMIN',
            }
          : undefined
      }
      onLogout={() => void handleLogout()}
    />
  );
}

export function AdminShell() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { pendingModerationCount, openDisputesCount } = useAdminQueueCounts(
    user?.role === 'ADMIN',
  );

  const handleLogout = async () => {
    await logout();
    showToast({
      title: 'Signed out',
      message: 'You have been signed out safely.',
      variant: 'info',
    });
    navigate('/');
  };

  return (
    <AdminLayout
      banner={<MockRoleSwitcher />}
      pendingModerationCount={pendingModerationCount}
      openDisputesCount={openDisputesCount}
      user={user ? { fullName: user.fullName } : undefined}
      onLogout={() => void handleLogout()}
    />
  );
}
