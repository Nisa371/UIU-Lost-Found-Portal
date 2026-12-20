import { RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { env } from '@/config/env';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { getMockUsers } from '@/services/mockControls';
import type { UserRole } from '@/types';

const ROLE_DEFAULT_ROUTE: Record<UserRole, string> = {
  GUEST: '/found',
  STUDENT_STAFF: '/portal',
  ADMIN: '/admin',
};

export function MockRoleSwitcher() {
  const { user, switchMockUser, resetMockData } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (!env.isMockMode) return null;

  const mockUsers = getMockUsers();

  const handleSwitchAccount = async (nextUserId: string) => {
    if (!nextUserId) {
      await switchMockUser(null);
      showToast({
        title: 'Account switched (Mock)',
        message: 'Now viewing as Guest (Public).',
        variant: 'info',
        durationMs: 2500,
      });
      navigate(ROLE_DEFAULT_ROUTE.GUEST);
      return;
    }

    const selected = mockUsers.find((u) => u.id === nextUserId);
    if (!selected) return;

    await switchMockUser(selected.id);
    showToast({
      title: 'Account switched (Mock)',
      message: `Now viewing as ${selected.fullName}.`,
      variant: 'info',
      durationMs: 2500,
    });
    navigate(ROLE_DEFAULT_ROUTE[selected.role]);
  };

  const handleReset = async () => {
    await resetMockData();
    showToast({
      title: 'Demo data reset',
      message: 'Mock database restored to initial UIU seed data.',
      variant: 'success',
      durationMs: 3000,
    });
    navigate('/');
  };

  return (
    <div
      role="region"
      aria-label="Mock mode controls"
      className="bg-uiu-topbar text-slate-200 border-b-2 border-uiu-orange"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-1.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-amber-500/20 px-2 py-0.5 font-semibold text-amber-300 ring-1 ring-amber-400/40">
            API Mode: {env.apiMode}
          </span>
          <label
            htmlFor="mock-account-switcher"
            className="text-slate-400 hidden sm:inline"
          >
            Account:
          </label>
          <select
            id="mock-account-switcher"
            aria-label="Switch mock account"
            value={user?.id ?? ''}
            onChange={(e) => void handleSwitchAccount(e.target.value)}
            className="rounded-md border border-white/20 bg-[#241c1d] px-2.5 py-0.5 text-xs font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uiu-orange cursor-pointer"
          >
            <option value="">Guest (Public)</option>
            {mockUsers.map((account) => (
              <option key={account.id} value={account.id}>
                {account.fullName} (
                {account.role === 'ADMIN' ? 'Admin' : 'Student/Staff'} &bull;{' '}
                {account.universityId})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => void handleReset()}
          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </div>
  );
}
