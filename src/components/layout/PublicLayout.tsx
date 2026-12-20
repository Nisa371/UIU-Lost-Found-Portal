import { Menu, ShieldCheck } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Drawer } from '@/components/ui/Drawer';
import { cn } from '@/utils/cn';

export interface PublicLayoutProps {
  banner?: ReactNode;
  headerRight?: ReactNode;
  children?: ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/found', label: 'Browse Found Items', end: false },
];

export function PublicLayout({
  banner,
  headerRight,
  children,
}: PublicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-surface text-uiu-navy">
      {banner}
      <header className="sticky top-0 z-30 border-b-2 border-uiu-orange bg-uiu-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-1.5 text-slate-200 hover:bg-uiu-navy-light hover:text-white md:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link to="/" className="flex items-center gap-3 min-w-0">
              <img
                src="/uiu-crest.png"
                alt="UIU Logo"
                className="h-10 w-auto shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="hidden sm:block text-[11px] uppercase tracking-wider text-slate-200 truncate">
                  United International University
                </p>
                <h1 className="text-base sm:text-lg font-semibold leading-tight truncate">
                  UIU Lost &amp; Found Portal
                </h1>
              </div>
            </Link>
          </div>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-uiu-navy-dark text-white'
                      : 'text-slate-200 hover:bg-uiu-navy-light/80 hover:text-white',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {headerRight ?? (
              <Link
                to="/login"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-uiu-orange px-4 text-sm font-medium text-white hover:bg-uiu-orange-hover transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Navigation"
      >
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-uiu-orange-light text-uiu-orange-hover'
                    : 'text-uiu-slate hover:bg-slate-100 hover:text-uiu-navy',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-3 inline-flex h-10 items-center justify-center rounded-lg bg-uiu-orange px-4 text-sm font-medium text-white hover:bg-uiu-orange-hover transition-colors"
          >
            Sign In
          </Link>
        </nav>
      </Drawer>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8">
        {children ?? <Outlet />}
      </main>

      <footer className="border-t border-surface-border bg-white">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-4 sm:px-6 py-4 text-xs text-slate-500">
          <p>UIU Lost &amp; Found Portal &mdash; United International University</p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            Guest listings display non-sensitive found item info only.
          </p>
        </div>
      </footer>
    </div>
  );
}
