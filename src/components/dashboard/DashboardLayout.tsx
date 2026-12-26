import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ChevronDown,
  Link2,
  List,
  LogOut,
  Menu,
  QrCode,
  Search,
  X,
} from 'lucide-react';
import { LinkPulseLogo } from '../LinkPulseLogo';
import { MagneticButton } from '../MagneticButton';
import { useAuth } from '../../context/AuthContext';

const SIDEBAR_ITEMS = [
  { label: 'Shortener', to: '/app/shortener', icon: Link2 },
  { label: 'Links', to: '/app/links', icon: List },
  { label: 'QR Codes', to: '/app/qr-codes', icon: QrCode },
  { label: 'Analytics', to: '/app/analytics', icon: BarChart3 },
];

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const initials = `${user?.firstName?.[0] ?? 'U'}${user?.lastName?.[0] ?? ''}`.toUpperCase();
  const fullName = `${user?.firstName ?? 'User'} ${user?.lastName ?? ''}`.trim();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/app/links?q=${encodeURIComponent(q)}` : '/app/links');
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between py-6 px-4">
      <div>
        <div className="px-2 pb-5 border-b border-[#141513]/15 flex items-center justify-between">
          <NavLink to="/app/shortener" onClick={() => setSidebarOpen(false)}>
            <LinkPulseLogo variant="dark" className="text-2xl" showPulseRing={false} />
          </NavLink>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-[#141513]/60 hover:text-[#141513]"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-2 pt-5 pb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#141513]/45">
          WORKSPACE // MODULES
        </div>

        <nav className="mt-1 space-y-1" aria-label="Dashboard Navigation">
          {SIDEBAR_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                data-cursor="OPEN"
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3.5 py-3 text-sm font-medium border transition-all duration-200 ${
                    isActive
                      ? 'bg-[#0E0F0D] text-[#F5F6F0] border-[#141513]'
                      : 'border-transparent text-[#141513]/70 hover:border-[#141513]/20 hover:bg-[#141513]/[0.03] hover:text-[#141513]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#C8FF2E]' : 'text-[#141513]/55 group-hover:text-[#141513]'}`} />
                      <span className="tracking-tight">{item.label}</span>
                    </span>
                    <span className={`font-mono text-[10px] ${isActive ? 'text-[#C8FF2E]' : 'text-[#141513]/35'}`}>
                      0{idx + 1}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="px-3 pt-4 border-t border-[#141513]/15">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#141513]/60">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C8FF2E] opacity-80" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C8FF2E] ring-1 ring-[#141513]/30" />
          </span>
          <span>PULSE // FREE TIER</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F6F0] text-[#141513] bg-grain bg-arch-grid flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#F5F6F0] border-r border-[#141513]/15 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0E0F0D]/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#F5F6F0] h-full border-r border-[#141513]/20">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#F5F6F0]/90 backdrop-blur-md border-b border-[#141513]/15 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 border border-[#141513]/20 text-[#141513] hover:bg-[#141513] hover:text-[#C8FF2E] transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="w-4 h-4 text-[#141513]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search links..."
                aria-label="Search links"
                className="w-full pl-9 pr-3 py-2 bg-[#FFFFFF]/70 border border-[#141513]/15 text-sm font-mono text-[#141513] placeholder:text-[#141513]/40 focus:outline-none focus:border-[#141513] focus:bg-[#FFFFFF] transition-colors"
              />
            </form>
          </div>

          {/* Account Dropdown */}
          <div className="relative">
            <MagneticButton
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex items-center gap-2.5 py-1.5 px-2.5 border border-[#141513]/15 bg-[#FFFFFF]/70 hover:border-[#141513] transition-colors"
            >
              <div className="w-7 h-7 bg-[#0E0F0D] text-[#C8FF2E] font-mono text-xs font-semibold flex items-center justify-center">
                {initials}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-[#141513]">
                {fullName}
              </span>
              <ChevronDown className="w-4 h-4 text-[#141513]/55" />
            </MagneticButton>

            {accountOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setAccountOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-[#F5F6F0] border border-[#141513] shadow-[4px_4px_0px_#141513] py-1.5 z-20">
                  <div className="px-4 py-2.5 border-b border-[#141513]/15">
                    <div className="text-sm font-semibold text-[#141513] truncate">
                      {fullName}
                    </div>
                    <div className="font-mono text-[11px] text-[#141513]/55 truncate">
                      {user?.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left font-mono text-xs uppercase tracking-[0.12em] text-red-600 hover:bg-[#141513] hover:text-[#C8FF2E] flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
