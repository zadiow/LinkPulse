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
        <div className="px-3 pb-6 border-b border-[#141513]/10 flex items-center justify-between">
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

        <nav className="mt-6 space-y-1.5" aria-label="Dashboard Navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-[#141513] text-[#F5F6F0]'
                      : 'text-[#141513]/70 hover:bg-[#141513]/[0.05] hover:text-[#141513]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#C8FF2E]' : 'text-[#141513]/55'}`} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="px-3 pt-4 border-t border-[#141513]/10">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#141513]/45">
          <span className="h-2 w-2 rounded-full bg-[#C8FF2E]" />
          <span>FREE WORKSPACE</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#141513] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 bg-[#FFFFFF] border-r border-[#141513]/10 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0E0F0D]/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#FFFFFF] h-full border-r border-[#141513]/10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#141513]/10 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 border border-[#141513]/15 rounded-md text-[#141513]"
            >
              <Menu className="w-4 h-4" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Search className="w-4 h-4 text-[#141513]/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search links..."
                aria-label="Search links"
                className="w-full pl-9 pr-3 py-2 bg-[#F7F8F4] border border-[#141513]/12 rounded-md text-sm text-[#141513] placeholder:text-[#141513]/40 focus:outline-none focus:border-[#141513]/40"
              />
            </form>
          </div>

          {/* Account Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex items-center gap-2.5 py-1.5 px-2.5 rounded-md hover:bg-[#141513]/[0.04] transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#141513] text-[#C8FF2E] font-mono text-xs font-semibold flex items-center justify-center">
                {initials}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-[#141513]">
                {fullName}
              </span>
              <ChevronDown className="w-4 h-4 text-[#141513]/50" />
            </button>

            {accountOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setAccountOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-[#FFFFFF] border border-[#141513]/15 rounded-md shadow-lg py-1.5 z-20">
                  <div className="px-4 py-2.5 border-b border-[#141513]/10">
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
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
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
