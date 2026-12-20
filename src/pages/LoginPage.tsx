import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  HeartHandshake,
  KeyRound,
  Leaf,
  Mail,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { ModalDialog } from '../components/ui/ModalDialog';
import { useApp } from '../context/AppContext';
import type { AccountType } from '../types';

export const LoginPage: React.FC = () => {
  const { login, demoLogin, isLoading, addToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const redirectForUser = (role: AccountType) => {
    const requestedFrom = (location.state as { from?: string } | null)?.from;
    if (requestedFrom && requestedFrom.startsWith(`/${role}`)) {
      return requestedFrom;
    }
    return role === 'donor' ? '/donor' : '/ngo';
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    const result = await login(trimmedEmail, password, rememberMe);
    if (!result.ok || !result.user) {
      setErrorMsg(result.error ?? 'Could not sign in.');
      return;
    }

    navigate(redirectForUser(result.user.accountType), { replace: true });
  };

  const handleDemoAccess = async (role: 'donor' | 'ngo') => {
    const user = await demoLogin(role);
    navigate(redirectForUser(user.accountType), { replace: true });
  };

  const handleForgotSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResetSent(true);
    addToast({
      type: 'info',
      title: 'Reset instructions simulated',
      message: `Password reset link prepared for ${resetEmail}.`,
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F4] text-[#18181B] dark:bg-[#090B0A] dark:text-zinc-100">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-sm lg:grid-cols-12 dark:border-zinc-800 dark:bg-[#111513]">
          {/* Left Brand Panel */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#113627] via-[#174834] to-[#D4831D] p-8 text-white lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
                <Leaf size={12} />
                FoodSetu Portal
              </span>
              <h1 className="mt-5 font-[Manrope] text-2xl font-extrabold tracking-tight">
                Welcome back to FoodSetu
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-emerald-100/85">
                Sign in to coordinate surplus food pickups, track live donations, and manage your organization profile.
              </p>
            </div>

            <div className="mt-8 space-y-2.5 border-t border-white/15 pt-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90">
                Instant Demo Access
              </p>
              <button
                type="button"
                onClick={() => handleDemoAccess('donor')}
                className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-left text-xs font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Building2 size={15} className="text-amber-300" />
                  Donor Demo Portal
                </span>
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => handleDemoAccess('ngo')}
                className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-left text-xs font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <HeartHandshake size={15} className="text-amber-300" />
                  NGO Demo Portal
                </span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-7 sm:p-9 lg:col-span-7">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#122D22] text-amber-400">
                <KeyRound size={18} />
              </div>
              <div>
                <h2 className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
                  Sign In
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Enter your organization credentials
                </p>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@organization.org"
                    className="min-h-[42px] w-full rounded-lg border border-stone-200 bg-stone-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(false);
                      setResetEmail(email);
                      setForgotOpen(true);
                    }}
                    className="text-xs font-semibold text-[#166534] hover:underline cursor-pointer dark:text-emerald-400"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="min-h-[42px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3.5 pr-10 text-sm text-zinc-900 focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-600 cursor-pointer dark:text-zinc-400">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded accent-[#166534]"
                />
                <span>Keep me signed in on this device</span>
              </label>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                className="bg-[#122D22] hover:bg-[#1B4131]"
              >
                Sign In to Portal
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
              New to FoodSetu?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#166534] hover:underline dark:text-emerald-400"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />

      <ModalDialog
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
      >
        {resetSent ? (
          <div className="space-y-4 text-sm text-zinc-600 dark:text-zinc-300">
            <p>
              If an account exists for <strong>{resetEmail}</strong>, a password reset link has been prepared.
            </p>
            <Button variant="primary" fullWidth onClick={() => setForgotOpen(false)}>
              Back to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Organization Email
              </label>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@organization.org"
                className="min-h-[42px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <Button type="submit" variant="primary" fullWidth>
              Send Reset Link
            </Button>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
