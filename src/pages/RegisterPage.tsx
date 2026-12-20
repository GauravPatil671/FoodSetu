import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartHandshake,
  Leaf,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { useApp } from '../context/AppContext';
import type { AccountType } from '../types';

interface FormErrors {
  fullName?: string;
  organizationName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  phone?: string;
  location?: string;
}

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole: AccountType =
    searchParams.get('role') === 'ngo' ? 'ngo' : 'donor';

  const { register, isLoading } = useApp();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState<AccountType>(initialRole);
  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState('');

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!fullName.trim()) next.fullName = 'Full name is required.';
    if (!organizationName.trim()) next.organizationName = 'Organization name is required.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter an email address in the format you@example.com.';
    }
    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 8) {
      next.phone = 'Enter a valid contact phone number.';
    }
    if (!location.trim()) next.location = 'City or pickup/service address is required.';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const res = await register({
      fullName,
      organizationName,
      email,
      password,
      phone,
      location,
      accountType,
    });

    if (!res.ok || !res.user) {
      setServerError(res.error ?? 'Could not complete registration.');
      return;
    }

    navigate(res.user.accountType === 'donor' ? '/donor' : '/ngo', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F4] text-[#18181B] dark:bg-[#090B0A] dark:text-zinc-100">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#111513]">
          {/* Top Gradient Header */}
          <div className="bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] px-7 py-6 text-white sm:px-9">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
              <Leaf size={12} />
              Join FoodSetu
            </span>
            <h1 className="mt-2 font-[Manrope] text-2xl font-extrabold tracking-tight">
              Create Your Organization Account
            </h1>
            <p className="mt-1 text-xs text-emerald-100/85">
              Choose your role and start coordinating surplus food pickups in minutes.
            </p>
          </div>

          <div className="p-7 sm:p-9">
            {/* Role Selector */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setAccountType('donor')}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  accountType === 'donor'
                    ? 'border-[#166534] bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40'
                    : 'border-stone-200 bg-stone-50 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900'
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#122D22] text-amber-400">
                  <Building2 size={17} />
                </span>
                <div>
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Food Donor
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Restaurant, Hotel, Canteen
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAccountType('ngo')}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  accountType === 'ngo'
                    ? 'border-[#166534] bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40'
                    : 'border-stone-200 bg-stone-50 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900'
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F59E0B] text-zinc-950">
                  <HeartHandshake size={17} />
                </span>
                <div>
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    Partner NGO
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Trust, Shelter, Relief
                  </p>
                </div>
              </button>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Kulkarni"
                    className="min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-[11px] text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder={
                      accountType === 'donor'
                        ? 'Annapurna Heritage Kitchen'
                        : 'Asha Kiran Foundation'
                    }
                    className="min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  {errors.organizationName && (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.organizationName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@organization.org"
                    className="min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  {errors.email && (
                    <p className="mt-1 text-[11px] text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98450 32190"
                    className="min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-[11px] text-red-600">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  City / Pickup Address
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Indiranagar 100ft Road, Bengaluru"
                  className="min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
                {errors.location && (
                  <p className="mt-1 text-[11px] text-red-600">{errors.location}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3 pr-9 text-sm focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-[11px] text-red-600">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 px-3 pr-9 text-sm focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-[11px] text-red-600">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                leftIcon={<CheckCircle2 size={17} />}
                className="bg-[#122D22] hover:bg-[#1B4131]"
              >
                Create {accountType === 'donor' ? 'Donor' : 'NGO'} Account
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#166534] hover:underline dark:text-emerald-400"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
