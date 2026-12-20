import {
  FileCheck2,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PackagePlus,
  Search,
  SearchX,
  Shield,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Drawer } from '@/components/ui/Drawer';
import { cn } from '@/utils/cn';

export interface PortalLayoutUser {
  fullName: string;
  roleLabel?: string;
  isAdmin?: boolean;
}

export interface PortalLayoutProps {
  user?: PortalLayoutUser;
  unreadMessagesCount?: number;
  onLogout?: () => void;
  banner?: ReactNode;
  children?: ReactNode;
}

interface SidebarNavItem {
  to: string;
  label: string;
  end?: boolean;
  icon: ReactNode;
  badgeCount?: number;
}

export function PortalLayout({
  user,
  unreadMessagesCount = 0,
  onLogout,
  banner,
  children,
}: PortalLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const allNavItems: SidebarNavItem[] = [
    {
      to: '/portal',
      label: 'Dashboard',
      end: true,
      icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
    },
    {
      to: '/portal/items',
      label: 'Browse Listings',
      icon: <Search className="h-4 w-4" aria-hidden="true" />,
    },
    {
      to: '/portal/report/lost',
      label: 'Report Lost',
      icon: <SearchX className="h-4 w-4" aria-hidden="true" />,
    },
    {
      to: '/portal/report/found',
      label: 'Report Found',
      icon: <PackagePlus className="h-4 w-4" aria-hidden="true" />,
    },
    {
      to: '/portal/my-posts',
      label: 'My Posts',
      icon: <FolderOpen className="h-4 w-4" aria-hidden="true" />,
    },
    {
      to: '/portal/my-claims',
      label: 'My Claims',
      icon: <FileCheck2 className="h-4 w-4" aria-hidden="true" />,
    },
    {
      to: '/portal/messages',
      label: 'Messages',
      icon: <MessageSquare className="h-4 w-4" aria-hidden="true" />,
      badgeCount: unreadMessagesCount,
    },
  ];

  const studentOnlyRoutes = new Set([
    '/portal/report/lost',
    '/portal/report/found',
    '/portal/my-posts',
    '/portal/my-claims',
  ]);
  const navItems = user?.isAdmin
    ? allNavItems.filter((item) => !studentOnlyRoutes.has(item.to))
    : allNavItems;

  const renderLinks = (dark: boolean, onNavigate?: () => void) => (
    <nav aria-label="Portal navigation" className="flex flex-col gap-1">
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
              aria-label={`${item.badgeCount} unread messages`}
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold text-white tabular-nums"
            >
              {item.badgeCount}
            </span>
          )}
        </NavLink>
      ))}

      {user?.isAdmin && (
        <NavLink
          to="/admin"
          onClick={onNavigate}
          className={cn(
            'mt-3 flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
            dark
              ? 'border-uiu-sky/40 text-amber-200 hover:bg-uiu-navy-light'
              : 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100',
          )}
        >
          <Shield className="h-4 w-4" aria-hidden="true" />
          <span>Admin Console</span>
        </NavLink>
      )}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-surface text-uiu-navy">
      {banner}
      <div className="flex flex-1 min-h-0">
        <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-uiu-navy text-white border-r border-uiu-navy-dark">
          <div className="flex items-center gap-3 px-5 py-4 border-b-2 border-uiu-orange">
            <Link to="/portal" className="flex items-center gap-3 min-w-0">
              <img
                src="/uiu-crest.png"
                alt="UIU Logo"
                className="h-10 w-auto shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-slate-200">
                  UIU Portal
                </p>
                <p className="text-sm font-semibold truncate">Lost &amp; Found</p>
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
                  {user.roleLabel && (
                    <p className="truncate text-xs text-slate-300">
                      {user.roleLabel}
                    </p>
                  )}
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
                aria-label="Open portal menu"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="truncate text-sm font-semibold text-uiu-navy">
                UIU Lost &amp; Found Portal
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
        title="Portal Menu"
      >
        {renderLinks(false, () => setMobileMenuOpen(false))}
      </Drawer>
    </div>
  );
}
