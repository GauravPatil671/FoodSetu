import React, { useState } from 'react';
import { Menu, X, LayoutDashboard } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { Button } from '../ui/Button';
import { useApp } from '../../context/AppContext';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === '/';

  const handleAnchorClick = (hash: string) => {
    setMobileOpen(false);
    if (!isLanding) {
      navigate(`/${hash}`);
      return;
    }
    const target = document.getElementById(hash.replace('#', ''));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const dashboardPath =
    currentUser?.accountType === 'admin'
      ? '/admin'
      : currentUser?.accountType === 'ngo'
      ? '/ngo'
      : '/donor';

  return (
    <header className="sticky top-0 z-40 border-b border-[#202820]/8 bg-[#F8FAF7]/90 backdrop-blur-md dark:border-zinc-800 dark:bg-[#090B0A]/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Logo to="/" />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <Link
            to="/"
            aria-current={location.pathname === '/' && !location.hash ? 'page' : undefined}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              location.pathname === '/'
                ? 'text-[#176B45] bg-[#176B45]/8 font-semibold dark:text-emerald-400 dark:bg-emerald-950/50'
                : 'text-[#202820]/75 hover:bg-[#176B45]/6 hover:text-[#176B45] dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-emerald-400'
            }`}
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => handleAnchorClick('#how-it-works')}
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#202820]/75 transition-colors hover:bg-[#176B45]/6 hover:text-[#176B45] cursor-pointer dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-emerald-400"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleAnchorClick('#about-us')}
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#202820]/75 transition-colors hover:bg-[#176B45]/6 hover:text-[#176B45] cursor-pointer dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-emerald-400"
          >
            About Us
          </button>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {currentUser ? (
            <Link to={dashboardPath}>
              <Button variant="primary" leftIcon={<LayoutDashboard size={16} />}>
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                aria-current={location.pathname === '/login' ? 'page' : undefined}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  location.pathname === '/login'
                    ? 'bg-[#176B45]/10 text-[#176B45]'
                    : 'text-[#202820] hover:bg-[#176B45]/8 hover:text-[#176B45]'
                }`}
              >
                Login
              </Link>
              <Link to="/register">
                <Button variant="primary">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-site-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#202820]/10 bg-white text-[#202820] md:hidden cursor-pointer"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-site-menu"
          aria-label="Mobile navigation"
          className="border-t border-[#202820]/8 bg-white px-4 py-4 md:hidden"
        >
          <ul className="space-y-1.5">
            <li>
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#202820] hover:bg-[#F8FAF7]"
              >
                Home
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleAnchorClick('#how-it-works')}
                className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#202820]/80 hover:bg-[#F8FAF7] cursor-pointer"
              >
                How It Works
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleAnchorClick('#about-us')}
                className="w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#202820]/80 hover:bg-[#F8FAF7] cursor-pointer"
              >
                About Us
              </button>
            </li>
          </ul>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#202820]/8 pt-4">
            {currentUser ? (
              <Link to={dashboardPath} onClick={() => setMobileOpen(false)}>
                <Button variant="primary" fullWidth leftIcon={<LayoutDashboard size={16} />}>
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" fullWidth>
                    Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" fullWidth>
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
