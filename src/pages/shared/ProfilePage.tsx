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
import { PageHeader } from '../../components/ui/PageHeader';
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
    ? ['Food Donor', currentUser.organizationType]
    : ['Partner NGO', currentUser.organizationType];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization Profile"
        subtitle="Manage your organization details, contact info, and pickup address."
        actions={
          <>
            <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300">
              {isDonor ? 'Food Donor Account' : 'Partner NGO Account'}
            </span>
            {!isEditing && (
              <Button
                variant="outline"
                size="sm"
                onClick={startEditing}
                leftIcon={<Edit3 size={15} />}
              >
                Edit Profile
              </Button>
            )}
          </>
        }
      />

      {/* Clean Account Summary Card */}
      <div className="rounded-xl border border-stone-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={currentUser.fullName}
                className="h-16 w-16 rounded-xl border border-stone-200 object-cover dark:border-zinc-700"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#166534] font-[Manrope] text-xl font-bold text-white">
                {getInitials(currentUser.organizationName)}
              </div>
            )}
            {isEditing && (
              <label className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-stone-200 bg-white text-zinc-800 shadow-xs hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                <Camera size={13} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="font-[Manrope] text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {currentUser.organizationName}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {isDonor ? 'Food Donor' : 'Recipient Organization / NGO'} • Member since{' '}
              {formatDisplayDate(currentUser.joinedDate)}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {credentials.map((cred) => (
                <span
                  key={cred}
                  className="rounded-md border border-stone-200/80 bg-stone-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  {cred}
                </span>
              ))}
            </div>
          </div>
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
                  label: 'Contact Details',
                  value: `Email: ${currentUser.email} • Phone: ${currentUser.phone || 'Not provided'}`,
                  verified: false,
                },
                {
                  icon: <FileText size={16} />,
                  label: 'Account Details',
                  value: `${currentUser.organizationType} • Member since ${formatDisplayDate(currentUser.joinedDate)}`,
                },
                {
                  icon: <MapPin size={16} />,
                  label: 'Primary Facility Location',
                  value: currentUser.location || 'Not provided',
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
