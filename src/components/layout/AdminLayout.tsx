import {
  ArrowLeft,
  BarChart3,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Scale,
  Tags,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Drawer } from '@/components/ui/Drawer';
import { cn } from '@/utils/cn';

export interface AdminLayoutProps {
  user?: { fullName: string };
  pendingModerationCount?: number;
  openDisputesCount?: number;
  onLogout?: () => void;
  banner?: ReactNode;
  children?: ReactNode;
}

interface AdminNavItem {
  to: string;
  label: string;
  end?: boolean;
  icon: ReactNode;
  badgeCount?: number;
  badgeLabel?: string;
}

export function AdminLayout({
  user,
  pendingModerationCount = 0,
  openDisputesCount = 0,
  onLogout,
  banner,
  children,
}: AdminLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: AdminNavItem[] = [
    {
      to: '/admin',
      label: 'Overview',
      end: true,
      icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
    },
    {
      to: '/admin/moderation',
      label: 'Post Moderation',
      icon: <ClipboardCheck className="h-4 w-4" aria-hidden="true" />,
      badgeCount: pendingModerationCount,
      badgeLabel: `${pendingModerationCount} pending moderation items`,
    },
    {
      to: '/admin/categories',
      label: 'Categories',
      icon: <Tags className="h-4 w-4" aria-hidden="true" />,
    },
    {
      to: '/admin/disputes',
      label: 'Disputed Claims',
      icon: <Scale className="h-4 w-4" aria-hidden="true" />,
      badgeCount: openDisputesCount,
      badgeLabel: `${openDisputesCount} open disputes`,
    },
    {
      to: '/admin/reports',
      label: 'Statistics & Reports',
      icon: <BarChart3 className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  const renderLinks = (dark: boolean, onNavigate?: () => void) => (
    <nav aria-label="Admin navigation" className="flex flex-col gap-1">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              dark
                ? isActive
                  ? 'bg-uiu-orange text-white'
                  : 'text-slate-200 hover:bg-uiu-navy-light hover:text-white'
                : isActive
                  ? 'bg-uiu-orange-light text-uiu-orange-hover'
                  : 'text-uiu-slate hover:bg-slate-100 hover:text-uiu-navy',
            )
          }
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {item.icon}
            <span className="truncate">{item.label}</span>
          </span>
          {item.badgeCount !== undefined && item.badgeCount > 0 && (
            <span
              aria-label={item.badgeLabel}
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[11px] font-semibold text-slate-950 tabular-nums"
            >
              {item.badgeCount}
            </span>
          )}
        </NavLink>
      ))}

      <Link
        to="/portal"
        onClick={onNavigate}
        className={cn(
          'mt-3 flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
          dark
            ? 'border-uiu-navy-light text-slate-200 hover:bg-uiu-navy-light hover:text-white'
            : 'border-slate-200 text-uiu-slate hover:bg-slate-100 hover:text-uiu-navy',
        )}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Portal</span>
      </Link>
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-surface text-uiu-navy">
      {banner}
      <div className="flex flex-1 min-h-0">
        <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-uiu-navy text-white border-r border-uiu-navy-dark">
          <div className="flex items-center gap-3 px-5 py-4 border-b-2 border-uiu-orange">
            <Link to="/admin" className="flex items-center gap-3 min-w-0">
              <img
                src="/uiu-crest.png"
                alt="UIU Logo"
                className="h-10 w-auto shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-amber-300">
                  Admin Console
                </p>
                <p className="text-sm font-semibold truncate">
                  UIU Lost &amp; Found
                </p>
              </div>
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            {renderLinks(true)}
          </div>

          {user && (
            <div className="border-t border-uiu-navy-light/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {user.fullName}
                  </p>
                  <p className="truncate text-xs text-amber-300">Administrator</p>
                </div>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    aria-label="Sign out"
                    className="rounded-lg p-1.5 text-slate-300 hover:bg-uiu-navy-light hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>

        <div className="flex flex-1 min-w-0 flex-col">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-surface-border bg-white px-4 py-3 lg:hidden">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin menu"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="truncate text-sm font-semibold text-uiu-navy">
                Admin Console
              </span>
            </div>
            {user && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </header>

          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {children ?? <Outlet />}
          </main>
        </div>
      </div>

      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Admin Menu"
      >
        {renderLinks(false, () => setMobileMenuOpen(false))}
      </Drawer>
    </div>
  );
}
