import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Mail, ArrowRight, Building2, HeartHandshake } from 'lucide-react';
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
    if (role === 'admin') return '/admin';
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
    <div className="flex min-h-screen flex-col bg-[#F8FAF7] text-[#202820]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="rounded-3xl bg-white p-7 shadow-xl shadow-[#176B45]/6 ring-1 ring-[#202820]/8 sm:p-9">
            <div className="text-center">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#176B45]/10 text-[#176B45]">
                <KeyRound size={22} aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
                Welcome Back to FoodSetu
              </h1>
              <p className="mt-1.5 text-sm text-[#202820]/65">
                Sign in to manage food donations or claim nearby surplus meals.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold text-[#202820]">
                  Email address
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    size={17}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#202820]/40"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@organization.org"
                    className="field-control min-h-[48px] w-full rounded-xl border border-[#202820]/20 bg-white pl-10 pr-4 py-2.5 text-sm transition-colors focus:border-[#176B45]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-[#202820]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetSent(false);
                      setForgotOpen(true);
                    }}
                    className="text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="field-control min-h-[48px] w-full rounded-xl border border-[#202820]/20 bg-white pl-4 pr-12 py-2.5 text-sm transition-colors focus:border-[#176B45]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#202820]/55 hover:bg-[#F8FAF7] hover:text-[#202820] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label
                  htmlFor="remember-me"
                  className="inline-flex items-center gap-2.5 text-sm text-[#202820]/80 cursor-pointer"
                >
                  <input
                    id="remember-me"
                    name="rememberMe"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#176B45]"
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                rightIcon={<ArrowRight size={17} />}
              >
                Login
              </Button>
            </form>

            {/* Quick Hackathon Demo Access */}
            <div className="mt-6 border-t border-[#202820]/8 pt-5">
              <p className="text-center text-xs font-semibold uppercase tracking-wider text-[#202820]/50">
                One-Click Demo Access
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoAccess('donor')}
                  leftIcon={<Building2 size={15} className="text-[#176B45]" />}
                >
                  Demo Donor
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDemoAccess('ngo')}
                  leftIcon={<HeartHandshake size={15} className="text-[#F4A340]" />}
                >
                  Demo NGO
                </Button>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-[#202820]/70">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#176B45] hover:underline"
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
        title="Reset Your Password"
        maxWidthClass="max-w-md"
      >
        {resetSent ? (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#202820]/80">
              If an account exists for <strong>{resetEmail}</strong>, a password reset
              email would be dispatched in production. For this frontend preview, you can
              also use One-Click Demo Access on the login card.
            </p>
            <Button variant="primary" fullWidth onClick={() => setForgotOpen(false)}>
              Back to Login
            </Button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <p className="text-sm text-[#202820]/70">
              Enter your registered organization email and we will send password reset
              instructions.
            </p>
            <div>
              <label htmlFor="reset-email" className="block text-sm font-semibold text-[#202820]">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@organization.org"
                className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="outline" onClick={() => setForgotOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Send Reset Link
              </Button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
