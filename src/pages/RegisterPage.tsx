import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartHandshake,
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
      setServerError(res.error ?? 'Registration failed.');
      return;
    }

    navigate(res.user.accountType === 'donor' ? '/donor' : '/ngo', { replace: true });
  };

  const clearFieldError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF7] text-[#202820]">
      <Navbar />

      <main className="flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-3xl bg-white p-6 shadow-xl shadow-[#176B45]/6 ring-1 ring-[#202820]/8 sm:p-10">
            <div className="text-center">
              <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820] sm:text-3xl">
                Create Your FoodSetu Account
              </h1>
              <p className="mt-2 text-sm text-[#202820]/65">
                Choose your role below to unlock your dedicated Donor or NGO dashboard.
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-6" noValidate>
              {/* Account Type Selection Cards */}
              <fieldset>
                <legend className="text-sm font-semibold text-[#202820]">
                  Select Account Type <span className="text-red-600">*</span>
                </legend>
                <div className="mt-2.5 grid gap-3.5 sm:grid-cols-2">
                  <label
                    htmlFor="role-donor"
                    className={`relative flex cursor-pointer flex-col rounded-2xl border-2 p-4 transition-all ${
                      accountType === 'donor'
                        ? 'border-[#176B45] bg-[#176B45]/6 shadow-xs'
                        : 'border-[#202820]/12 bg-white hover:border-[#176B45]/40'
                    }`}
                  >
                    <input
                      id="role-donor"
                      type="radio"
                      name="accountType"
                      value="donor"
                      checked={accountType === 'donor'}
                      onChange={() => setAccountType('donor')}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          accountType === 'donor'
                            ? 'bg-[#176B45] text-white'
                            : 'bg-[#F8FAF7] text-[#176B45]'
                        }`}
                        aria-hidden="true"
                      >
                        <Building2 size={20} />
                      </span>
                      {accountType === 'donor' && (
                        <CheckCircle2 size={20} className="text-[#176B45]" aria-hidden="true" />
                      )}
                    </div>
                    <span className="mt-3 font-[Manrope] text-base font-bold text-[#202820]">
                      Food Donor
                    </span>
                    <span className="mt-1 text-xs leading-relaxed text-[#202820]/65">
                      Restaurants, hotels, caterers, hostels & bakeries listing surplus food.
                    </span>
                  </label>

                  <label
                    htmlFor="role-ngo"
                    className={`relative flex cursor-pointer flex-col rounded-2xl border-2 p-4 transition-all ${
                      accountType === 'ngo'
                        ? 'border-[#176B45] bg-[#176B45]/6 shadow-xs'
                        : 'border-[#202820]/12 bg-white hover:border-[#176B45]/40'
                    }`}
                  >
                    <input
                      id="role-ngo"
                      type="radio"
                      name="accountType"
                      value="ngo"
                      checked={accountType === 'ngo'}
                      onChange={() => setAccountType('ngo')}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          accountType === 'ngo'
                            ? 'bg-[#176B45] text-white'
                            : 'bg-[#F8FAF7] text-[#F4A340]'
                        }`}
                        aria-hidden="true"
                      >
                        <HeartHandshake size={20} />
                      </span>
                      {accountType === 'ngo' && (
                        <CheckCircle2 size={20} className="text-[#176B45]" aria-hidden="true" />
                      )}
                    </div>
                    <span className="mt-3 font-[Manrope] text-base font-bold text-[#202820]">
                      Recipient Organization / NGO
                    </span>
                    <span className="mt-1 text-xs leading-relaxed text-[#202820]/65">
                      NGOs, charitable trusts & community kitchens claiming food pickups.
                    </span>
                  </label>
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-fullname" className="block text-sm font-semibold text-[#202820]">
                    Full name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-fullname"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    aria-invalid={Boolean(errors.fullName)}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError('fullName');
                    }}
                    placeholder="e.g. Priya Deshmukh"
                    className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-org" className="block text-sm font-semibold text-[#202820]">
                    Organization name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-org"
                    name="organizationName"
                    type="text"
                    autoComplete="organization"
                    required
                    value={organizationName}
                    aria-invalid={Boolean(errors.organizationName)}
                    onChange={(e) => {
                      setOrganizationName(e.target.value);
                      clearFieldError('organizationName');
                    }}
                    placeholder={
                      accountType === 'donor'
                        ? 'e.g. Annapurna Kitchen'
                        : 'e.g. Asha Kiran Foundation'
                    }
                    className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                  />
                  {errors.organizationName && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.organizationName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-email" className="block text-sm font-semibold text-[#202820]">
                    Email address <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    aria-invalid={Boolean(errors.email)}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    placeholder="contact@organization.org"
                    className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-phone" className="block text-sm font-semibold text-[#202820]">
                    Phone number <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    aria-invalid={Boolean(errors.phone)}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                    placeholder="+91 98450 00000"
                    className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="reg-location" className="block text-sm font-semibold text-[#202820]">
                  Location <span className="text-red-600">*</span>
                </label>
                <input
                  id="reg-location"
                  name="location"
                  type="text"
                  autoComplete="street-address"
                  required
                  value={location}
                  aria-invalid={Boolean(errors.location)}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    clearFieldError('location');
                  }}
                  placeholder="Street, Neighborhood, City"
                  className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                />
                {errors.location && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.location}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-password" className="block text-sm font-semibold text-[#202820]">
                    Password <span className="text-red-600">*</span>
                  </label>
                  <p id="reg-pwd-hint" className="mt-0.5 text-xs text-[#202820]/55">
                    Minimum 6 characters.
                  </p>
                  <div className="relative mt-1">
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      aria-describedby="reg-pwd-hint"
                      required
                      minLength={6}
                      value={password}
                      aria-invalid={Boolean(errors.password)}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      placeholder="Create a password"
                      className="field-control min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white pl-3.5 pr-11 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-pressed={showPassword}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#202820]/55 hover:bg-[#F8FAF7] cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm-password"
                    className="block text-sm font-semibold text-[#202820]"
                  >
                    Confirm password <span className="text-red-600">*</span>
                  </label>
                  <p className="mt-0.5 text-xs text-transparent select-none" aria-hidden="true">
                    Spacer
                  </p>
                  <div className="relative mt-1">
                    <input
                      id="reg-confirm-password"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearFieldError('confirmPassword');
                      }}
                      placeholder="Re-enter password"
                      className="field-control min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white pl-3.5 pr-11 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-pressed={showConfirmPassword}
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                      className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#202820]/55 hover:bg-[#F8FAF7] cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs font-medium text-red-600">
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
                rightIcon={<ArrowRight size={17} />}
              >
                Create {accountType === 'donor' ? 'Donor' : 'NGO'} Account
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#202820]/70">
              Already registered on FoodSetu?{' '}
              <Link to="/login" className="font-semibold text-[#176B45] hover:underline">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
