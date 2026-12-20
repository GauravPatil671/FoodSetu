import React, { useEffect, useRef, useState } from 'react';
import {
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PackagePlus,
  Search,
  ShieldCheck,
  UserCircle,
  UtensilsCrossed,
  X,
  RotateCcw,
} from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { AccountType } from '../../types';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { getInitials } from '../../utils/formatters';

interface DashboardLayoutProps {
  requiredRole: AccountType;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  end?: boolean;
}

const DONOR_NAV: NavItem[] = [
  { label: 'Overview', to: '/donor', icon: <LayoutDashboard size={18} />, end: true },
  { label: 'Live Rescue Map', to: '/donor/map', icon: <MapPin size={18} /> },
  { label: 'My Donations', to: '/donor/donations', icon: <UtensilsCrossed size={18} /> },
  { label: 'Add Donation', to: '/donor/add', icon: <PackagePlus size={18} /> },
  { label: 'Donation History', to: '/donor/history', icon: <History size={18} /> },
  { label: 'Profile', to: '/donor/profile', icon: <UserCircle size={18} /> },
];

const NGO_NAV: NavItem[] = [
  { label: 'Overview', to: '/ngo', icon: <LayoutDashboard size={18} />, end: true },
  { label: 'Live Rescue Map', to: '/ngo/map', icon: <MapPin size={18} /> },
  { label: 'Browse Donations', to: '/ngo/browse', icon: <Search size={18} /> },
  { label: 'My Claims', to: '/ngo/claims', icon: <ClipboardList size={18} /> },
  { label: 'Collection History', to: '/ngo/history', icon: <History size={18} /> },
  { label: 'Profile', to: '/ngo/profile', icon: <UserCircle size={18} /> },
];

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: <ShieldCheck size={18} />, end: true },
  { label: 'Profile', to: '/admin/profile', icon: <UserCircle size={18} /> },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ requiredRole }) => {
  const { currentUser, logout, demoLogin, resetDemoData } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerDialogRef = useRef<HTMLDialogElement>(null);

  // If a user visits a dashboard route directly without logging in, auto-provision demo user or redirect
  useEffect(() => {
    if (!currentUser) {
      navigate('/login', { replace: true, state: { from: location.pathname } });
    } else if (currentUser.accountType !== requiredRole) {
      navigate(`/${currentUser.accountType}`, { replace: true });
    }
  }, [currentUser, requiredRole, navigate, location.pathname]);

  useEffect(() => {
    const dialog = drawerDialogRef.current;
    if (!dialog) return;
    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  if (!currentUser || currentUser.accountType !== requiredRole) {
    return null;
  }

  const navItems =
    requiredRole === 'admin'
      ? ADMIN_NAV
      : requiredRole === 'donor'
        ? DONOR_NAV
        : NGO_NAV;
  const roleLabel =
    requiredRole === 'admin'
      ? 'Admin Console'
      : requiredRole === 'donor'
        ? 'Food Donor Portal'
        : 'NGO Recipient Portal';
  const homePath = `/${requiredRole}`;

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigate('/login');
  };

  const handleSwitchDemoRole = async () => {
    if (requiredRole === 'admin') return;
    const targetRole: 'donor' | 'ngo' = requiredRole === 'donor' ? 'ngo' : 'donor';
    await demoLogin(targetRole);
    navigate(targetRole === 'donor' ? '/donor' : '/ngo');
  };

  const renderNavContent = (onItemClick?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="border-b border-[#202820]/8 px-5 py-5">
        <Logo to={homePath} />
        <p className="mt-2 inline-flex items-center rounded-full bg-[#176B45]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#176B45]">
          {roleLabel}
        </p>
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#176B45] text-white shadow-xs'
                  : 'text-[#202820]/75 hover:bg-[#F8FAF7] hover:text-[#176B45]'
              }`
            }
          >
            <span aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-[#202820]/8 p-3">
        <div className="flex items-center justify-between px-1 pb-1">
          <span className="text-xs font-medium text-[#202820]/60">Appearance</span>
          <ThemeToggle />
        </div>
        {requiredRole !== 'admin' && (
          <button
            type="button"
            onClick={handleSwitchDemoRole}
            className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl bg-[#F8FAF7] px-3.5 py-2 text-left text-xs font-semibold text-[#176B45] ring-1 ring-[#176B45]/15 transition-colors hover:bg-[#176B45]/10 cursor-pointer"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Switch to {requiredRole === 'donor' ? 'NGO View' : 'Donor View'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 cursor-pointer"
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-[#202820]">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#176B45] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-68 shrink-0 border-r border-[#202820]/8 bg-white lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            {renderNavContent()}
          </div>
        </aside>

        {/* Mobile/Tablet Native Dialog Drawer */}
        <dialog
          ref={drawerDialogRef}
          aria-label="Dashboard navigation drawer"
          onClose={() => setDrawerOpen(false)}
          onClick={(e) => {
            if (e.target === drawerDialogRef.current) {
              setDrawerOpen(false);
            }
          }}
          className="m-0 h-dvh max-h-none w-[min(20rem,85dvw)] border-r border-[#202820]/10 bg-white p-0 shadow-2xl"
        >
          <div className="relative h-full">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#202820]/60 hover:bg-[#F8FAF7] cursor-pointer"
            >
              <X size={20} />
            </button>
            {renderNavContent(() => setDrawerOpen(false))}
          </div>
        </dialog>

        {/* Main Shell */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#202820]/8 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#202820]/10 bg-white text-[#202820] lg:hidden cursor-pointer"
              >
                <Menu size={20} />
              </button>
              <div className="lg:hidden">
                <Logo to={homePath} size="sm" />
              </div>
              <div className="hidden lg:block">
                <p className="text-xs font-medium text-[#202820]/55">
                  Signed in organization
                </p>
                <p className="font-[Manrope] text-sm font-bold text-[#202820]">
                  {currentUser.organizationName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={resetDemoData}
                title="Reset sample donations"
                className="hidden items-center gap-1.5 rounded-xl border border-[#202820]/10 bg-[#F8FAF7] px-3 py-2 text-xs font-medium text-[#202820]/70 transition-colors hover:border-[#176B45]/25 hover:text-[#176B45] sm:inline-flex cursor-pointer"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>

              <NavLink
                to={`${homePath}/profile`}
                className="flex items-center gap-2.5 rounded-xl border border-[#202820]/10 bg-[#F8FAF7] py-1.5 pl-2 pr-3 transition-colors hover:border-[#176B45]/25"
              >
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                    className="h-8 w-8 rounded-lg object-cover"
                  />
                ) : (
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#176B45] text-xs font-bold text-white">
                    {getInitials(currentUser.fullName)}
                  </span>
                )}
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold leading-none text-[#202820]">
                    {currentUser.fullName}
                  </p>
                  <p className="mt-1 text-[11px] leading-none text-[#202820]/60">
                    {requiredRole === 'admin'
                      ? 'Administrator'
                      : requiredRole === 'donor'
                        ? 'Food Donor'
                        : 'Partner NGO'}
                  </p>
                </div>
              </NavLink>
            </div>
          </header>

          <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-6xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
