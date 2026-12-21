import React, { useState } from 'react';
import {
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Edit3,
  FileText,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { formatDisplayDate, getInitials } from '../../utils/formatters';

export const ProfilePage: React.FC = () => {
  const { currentUser, updateProfile, isLoading } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [organizationName, setOrganizationName] = useState(
    currentUser?.organizationName ?? ''
  );
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [location, setLocation] = useState(currentUser?.location ?? '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl ?? '');
  const [error, setError] = useState('');

  if (!currentUser) return null;

  const isDonor = currentUser.accountType === 'donor';

  const startEditing = () => {
    setFullName(currentUser.fullName);
    setOrganizationName(currentUser.organizationName);
    setEmail(currentUser.email);
    setPhone(currentUser.phone);
    setLocation(currentUser.location);
    setAvatarUrl(currentUser.avatarUrl);
    setError('');
    setIsEditing(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !fullName.trim() ||
      !organizationName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !location.trim()
    ) {
      setError('All profile fields are required.');
      return;
    }

    await updateProfile({
      fullName: fullName.trim(),
      organizationName: organizationName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      avatarUrl,
    });
    setIsEditing(false);
  };

  const credentials = isDonor
    ? ['Verified Donor', 'FSSAI Compliant', 'Zero-Waste Partner']
    : ['Verified NGO Credential', 'FCRA Compliant', 'Tax Exempt 80G'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Organization Profile
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Manage your contact credentials, impact statistics, and pickup coordinates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isEditing && (
            <Button
              variant="outline"
              onClick={startEditing}
              leftIcon={<Edit3 size={15} />}
            >
              Edit Profile
            </Button>
          )}
          <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300">
            {isDonor ? 'Verified Donor • ID: AHK-2026-04' : 'Verified NGO • ID: AKF-2026-09'}
          </span>
        </div>
      </div>

      {/* Hero Gradient Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] p-6 text-white shadow-sm">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={currentUser.fullName}
                className="h-20 w-20 rounded-xl border-2 border-amber-400/50 object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-amber-400/50 bg-[#122D22] font-[Manrope] text-2xl font-bold text-white">
                {getInitials(currentUser.organizationName)}
              </div>
            )}
            {isEditing && (
              <label className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-amber-400 text-zinc-950 shadow-sm hover:bg-amber-300">
                <Camera size={14} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <div className="space-y-1.5">
            <h2 className="font-[Manrope] text-2xl font-bold tracking-tight text-white">
              {currentUser.organizationName}
            </h2>
            <p className="text-xs text-emerald-100/85">
              {isDonor ? 'Food Donor' : 'Recipient Organization / NGO'} • Member since{' '}
              {formatDisplayDate(currentUser.joinedDate)}
            </p>
            <div className="flex flex-wrap gap-2 pt-1.5">
              {credentials.map((cred) => (
                <span
                  key={cred}
                  className="rounded-full bg-amber-200/90 px-2.5 py-0.5 text-[11px] font-bold text-zinc-900"
                >
                  {cred}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-[#E88D2A] p-4 text-zinc-950">
          <p className="font-[Manrope] text-2xl font-extrabold">24,850 kg</p>
          <p className="mt-1 text-xs font-bold">Total Food Rescued</p>
          <p className="text-[11px] opacity-80">62,120+ Meals Served</p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-[#DDE3DC] p-4 text-zinc-900 dark:border-zinc-800 dark:bg-[#19211B] dark:text-zinc-100">
          <p className="font-[Manrope] text-2xl font-extrabold">98.4%</p>
          <p className="mt-1 text-xs font-bold">Collection Completion</p>
          <p className="text-[11px] opacity-70">+2.1% this month</p>
        </div>
        <div className="rounded-xl bg-[#122D22] p-4 text-white">
          <p className="font-[Manrope] text-2xl font-extrabold">2</p>
          <p className="mt-1 text-xs font-bold">Designated Vans</p>
          <p className="text-[11px] text-emerald-200/80">Active Fleet &amp; Logistics</p>
        </div>
        <div className="rounded-xl border border-stone-200/80 bg-[#DDE3DC] p-4 text-zinc-900 dark:border-zinc-800 dark:bg-[#19211B] dark:text-zinc-100">
          <p className="font-[Manrope] text-2xl font-extrabold">12</p>
          <p className="mt-1 text-xs font-bold">
            {isDonor ? 'Partner NGOs' : 'Partner Donors'}
          </p>
          <p className="text-[11px] opacity-70">Regular Daily Sources</p>
        </div>
      </div>

      {/* Organization Details */}
      <div className="space-y-3">
          {isEditing ? (
            <form
              onSubmit={handleSave}
              className="space-y-4 rounded-xl border border-stone-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]"
            >
              <h3 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                Edit Organization Details
              </h3>
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Authorized Representative
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Organization Legal Name
                  </label>
                  <input
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Primary Facility Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  loading={isLoading}
                  leftIcon={<Check size={15} />}
                >
                  Save Changes
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <>
              {[
                {
                  icon: <User size={16} />,
                  label: 'Authorized Representative',
                  value: currentUser.fullName,
                  sub: 'Director / Authorized Representative',
                },
                {
                  icon: <Building2 size={16} />,
                  label: 'Organization Legal Name',
                  value: currentUser.organizationName,
                  sub: currentUser.organizationType,
                },
                {
                  icon: <Phone size={16} />,
                  label: 'Verified Contact Coordinates',
                  value: `Email: ${currentUser.email} • Phone: ${currentUser.phone}`,
                  verified: true,
                },
                {
                  icon: <FileText size={16} />,
                  label: 'Registration Details',
                  value: isDonor
                    ? 'FSSAI Reg: KA-BLR-2024-8821 • Active Status'
                    : 'Trust Registration: TRUST/KA-54921/2022 • Active Status',
                },
                {
                  icon: <MapPin size={16} />,
                  label: 'Primary Facility Location',
                  value: currentUser.location,
                  sub: 'Bengaluru Urban Zone',
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-[#111513]"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {row.icon}
                    </span>
                    <div>
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {row.label}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {row.value}
                      </p>
                      {row.sub && (
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {row.sub}
                        </p>
                      )}
                    </div>
                  </div>
                  {row.verified && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 size={14} />
                      Verified
                    </span>
                  )}
                </div>
              ))}
            </>
          )}
      </div>
    </div>
  );
};
