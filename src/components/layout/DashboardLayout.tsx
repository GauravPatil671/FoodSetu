import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PackagePlus,
  Search,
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
  { label: 'Donations', to: '/donor/donations', icon: <UtensilsCrossed size={18} /> },
  { label: 'Rescue Map', to: '/donor/map', icon: <MapPin size={18} /> },
  { label: 'Notifications', to: '/donor/notifications', icon: <Bell size={18} /> },
  { label: 'Profile', to: '/donor/profile', icon: <UserCircle size={18} /> },
];

const NGO_NAV: NavItem[] = [
  { label: 'Overview', to: '/ngo', icon: <LayoutDashboard size={18} />, end: true },
  { label: 'Browse Food', to: '/ngo/browse', icon: <Search size={18} /> },
  { label: 'Rescue Map', to: '/ngo/map', icon: <MapPin size={18} /> },
  { label: 'My Claims', to: '/ngo/claims', icon: <ClipboardList size={18} /> },
  { label: 'Notifications', to: '/ngo/notifications', icon: <Bell size={18} /> },
  { label: 'Profile', to: '/ngo/profile', icon: <UserCircle size={18} /> },
];

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: <LayoutDashboard size={18} />, end: true },
  { label: 'Profile', to: '/admin/profile', icon: <UserCircle size={18} /> },
];

function getRoleHomePath(role: AccountType): string {
  if (role === 'admin') return '/admin';
  return role === 'donor' ? '/donor' : '/ngo';
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ requiredRole }) => {
  const {
    currentUser,
    isAuthReady,
    isDatabaseConnected,
    donations,
    claimRequests,
    notifications,
    logout,
    demoLogin,
    resetDemoData,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [prevSessionKey, setPrevSessionKey] = useState(`${currentUser?.id ?? ''}:${requiredRole}`);
  const drawerDialogRef = useRef<HTMLDialogElement>(null);

  const sessionKey = `${currentUser?.id ?? ''}:${requiredRole}`;
  if (sessionKey !== prevSessionKey) {
    setPrevSessionKey(sessionKey);
    if (drawerOpen) {
      setDrawerOpen(false);
    }
  }

  useEffect(() => {
    if (!isAuthReady) return;
    if (!currentUser) {
      navigate('/login', { replace: true, state: { from: location.pathname } });
    } else if (currentUser.accountType !== requiredRole) {
      navigate(getRoleHomePath(currentUser.accountType), { replace: true });
    }
  }, [currentUser, isAuthReady, requiredRole, navigate, location.pathname]);

  useEffect(() => {
    const dialog = drawerDialogRef.current;
    if (!dialog) return;
    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen, currentUser, requiredRole, isAuthReady]);

  if (!isAuthReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F7F4] text-sm font-medium text-zinc-600 dark:bg-[#090B0A] dark:text-zinc-300">
        Loading your FoodSetu portal...
      </div>
    );
  }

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
      ? 'Platform Admin Portal'
      : requiredRole === 'donor'
      ? 'Food Donor Portal'
      : 'NGO Recipient Portal';
  const roleBadge =
    requiredRole === 'admin'
      ? 'Administrator'
      : requiredRole === 'donor'
      ? 'Food Donor'
      : 'Partner NGO';
  const homePath = getRoleHomePath(requiredRole);

  const hasPendingDonorRequests =
    requiredRole === 'donor' &&
    Boolean(currentUser) &&
    claimRequests.some((r) => {
      if (r.status !== 'Pending') return false;
      const d = donations.find((item) => item.id === r.donationId);
      return d?.donorId === currentUser?.id;
    });

  const unreadNotifCount = notifications.filter(
    (n) => n.role === requiredRole && !n.read
  ).length;

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigate('/login');
  };

  const handleSwitchDemoRole = async () => {
    setDrawerOpen(false);
    const targetRole: AccountType = requiredRole === 'donor' ? 'ngo' : 'donor';
    await demoLogin(targetRole);
    navigate(targetRole === 'donor' ? '/donor' : '/ngo');
  };

  const renderNavContent = (onItemClick?: () => void) => (
    <div className="flex h-full flex-col bg-[#122D22] text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <Logo to={homePath} inverted />
        <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-emerald-200/70">
          {roleLabel}
        </p>
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 px-3 py-4">
        {requiredRole === 'donor' && (
          <NavLink
            to="/donor/add"
            onClick={onItemClick}
            className="mb-3 flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#166534] px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#14532D]"
          >
            <PackagePlus size={16} aria-hidden="true" />
            <span>New Donation</span>
          </NavLink>
        )}
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex min-h-[40px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-emerald-100/75 hover:bg-white/6 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <span className={isActive ? 'text-emerald-300' : 'text-emerald-200/70'} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.to === '/donor/donations' && hasPendingDonorRequests && (
                    <span
                      className="h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#122D22]"
                      title="Pending claim requests"
                    />
                  )}
                  {item.to.endsWith('/notifications') && unreadNotifCount > 0 && (
                    <span className="rounded-full bg-red-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                      {unreadNotifCount}
                    </span>
                  )}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2.5 border-t border-white/10 p-3.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium text-emerald-100/70">Appearance</span>
          <ThemeToggle className="border-white/15 bg-[#1A3B2D] text-emerald-100 hover:bg-[#224C3A]" />
        </div>
        {!isDatabaseConnected && requiredRole !== 'admin' && (
          <button
            type="button"
            onClick={handleSwitchDemoRole}
            className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg border border-white/12 bg-[#1A3B2D] px-3.5 py-2 text-left text-xs font-semibold text-emerald-100 transition-colors hover:bg-[#224C3A] cursor-pointer"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Switch to {requiredRole === 'donor' ? 'NGO View' : 'Donor View'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3.5 py-2 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-950/50 hover:text-rose-200 cursor-pointer"
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F4] text-[#18181B] dark:bg-[#090B0A] dark:text-zinc-100">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#166534] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 bg-[#122D22] lg:block">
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
          className="m-0 h-dvh max-h-none w-[min(20rem,85dvw)] border-r border-white/10 bg-[#122D22] p-0 shadow-2xl"
        >
          <div className="relative h-full">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-emerald-100/70 hover:bg-white/10 cursor-pointer"
            >
              <X size={18} />
            </button>
            {renderNavContent(() => setDrawerOpen(false))}
          </div>
        </dialog>

        {/* Main Shell */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-stone-200/80 bg-[#F6F7F4]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8 dark:border-zinc-800 dark:bg-[#090B0A]/95">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-800 lg:hidden cursor-pointer dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <Menu size={18} />
              </button>
              <div className="lg:hidden">
                <Logo to={homePath} size="sm" />
              </div>
              <div className="hidden lg:block">
                <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Signed in organization:
                </p>
                <div className="flex items-center gap-2">
                  <p className="font-[Manrope] text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {currentUser.organizationName}
                  </p>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                    {roleBadge}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="lg:hidden">
                <ThemeToggle />
              </div>
              {!isDatabaseConnected && (
                <button
                  type="button"
                  onClick={resetDemoData}
                  title="Reset sample donations"
                  className="hidden items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-50 sm:inline-flex cursor-pointer dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Reset Demo Data</span>
                </button>
              )}

              <NavLink
                to={`${homePath}/profile`}
                className="flex items-center gap-2.5 rounded-lg border border-stone-200 bg-white py-1.5 pl-2 pr-3 transition-colors hover:border-stone-300 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600"
              >
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                    className="h-7 w-7 rounded-md object-cover"
                  />
                ) : (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#122D22] text-xs font-bold text-white">
                    {getInitials(currentUser.fullName)}
                  </span>
                )}
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold leading-none text-zinc-900 dark:text-zinc-100">
                    {currentUser.fullName}
                  </p>
                  <p className="mt-1 text-[10px] leading-none text-zinc-500 dark:text-zinc-400">
                    {roleBadge}
                  </p>
                </div>
              </NavLink>
            </div>
          </header>

          <main id="main-content" tabIndex={-1} className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8">
            <div className="mx-auto max-w-6xl">
              <Outlet />
            </div>
          </main>

          {/* Dedicated Mobile Bottom Navigation Bar (White surface matching reference) */}
          <nav
            aria-label="Mobile bottom navigation"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/90 bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden dark:border-zinc-800 dark:bg-[#111513]/95"
          >
            <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
              {navItems.slice(0, 5).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#122D22] text-white dark:bg-emerald-700'
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`
                  }
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <span className="max-w-full truncate px-1">
                    {item.label
                      .replace('Live Rescue ', '')
                      .replace('Browse ', '')
                      .replace('Collection ', '')
                      .replace('Donation ', '')
                      .replace('My ', '')}
                  </span>
                </NavLink>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
};
