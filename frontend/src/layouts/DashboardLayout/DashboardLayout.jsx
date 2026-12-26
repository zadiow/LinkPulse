import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Plus,
  QrCode,
  X,
} from 'lucide-react';
import { LinkPulseLogo } from '../../components/LinkPulseLogo';
import { useSession } from '../../store/sessionStore';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Shorten link', to: '/links/new', icon: Plus, highlight: true },
  { label: 'My links', to: '/links', icon: Link2, end: true },
  { label: 'QR codes', to: '/qr', icon: QrCode },
];

/**
 * Shared workspace layout with a persistent left sidebar on desktop
 * and a top bar with slide-over menu drawer on mobile.
 */
export function DashboardLayout() {
  const { user: sessionUser, clearSession } = useSession();
  const { user: authUser, logout: authLogout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeUser = sessionUser ?? authUser;
  const userEmail = activeUser?.email ?? 'alex@linkpulse.dev';

  const handleLogout = () => {
    clearSession();
    authLogout?.();
    setMobileOpen(false);
    navigate('/login', { replace: true });
  };

  const renderSidebarInner = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pb-5 border-b border-border">
          <NavLink
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            aria-label="LinkPulse Dashboard home"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <LinkPulseLogo variant="dark" className="text-2xl" showPulseRing={false} />
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="px-2 pt-5 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          Workspace
        </div>
        <nav aria-label="Workspace navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => {
                  const base =
                    'flex items-center gap-3 min-h-[44px] px-3.5 text-sm font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1 focus-visible:ring-offset-canvas';
                  if (item.highlight) {
                    return `${base} ${
                      isActive
                        ? 'bg-pulse text-ink border-ink font-semibold'
                        : 'bg-pulse text-ink border-ink/40 hover:bg-pulse-hover hover:border-ink font-semibold'
                    }`;
                  }
                  return `${base} ${
                    isActive
                      ? 'bg-obsidian text-canvas border-ink'
                      : 'border-transparent text-ink/75 hover:bg-surface-muted hover:text-ink'
                  }`;
                }}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        item.highlight
                          ? 'text-ink'
                          : isActive
                          ? 'text-pulse'
                          : 'text-muted'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Info & Logout */}
      <div className="pt-4 border-t border-border space-y-2">
        <div className="px-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Signed in as
          </div>
          <div
            className="mt-0.5 font-mono text-xs text-ink truncate"
            title={userEmail}
          >
            {userEmail}
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-sm font-medium text-danger border border-transparent hover:bg-danger-bg hover:border-danger/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink bg-arch-grid flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-canvas border-r border-border sticky top-0 h-screen">
        {renderSidebarInner()}
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-16 bg-canvas/95 backdrop-blur-md border-b border-border px-4 flex items-center justify-between gap-3">
        <NavLink
          to="/dashboard"
          aria-label="LinkPulse Dashboard home"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <LinkPulseLogo variant="dark" className="text-xl" showPulseRing={false} />
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-border-strong bg-surface text-ink hover:bg-surface-muted transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-obsidian/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full bg-canvas border-r border-ink shadow-xl">
            {renderSidebarInner()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
