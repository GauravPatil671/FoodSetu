import React, { useState } from 'react';
import {
  Building2,
  Camera,
  Check,
  Edit3,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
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
    if (!fullName.trim() || !organizationName.trim() || !email.trim() || !phone.trim() || !location.trim()) {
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

  const accountBadgeLabel =
    currentUser.accountType === 'admin'
      ? 'Platform Administrator'
      : currentUser.accountType === 'donor'
        ? 'Food Donor'
        : 'Recipient Organization / NGO';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            Organization Profile
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Manage your contact information and pickup coordinates.
          </p>
        </div>

        {!isEditing && (
          <Button
            variant="primary"
            onClick={startEditing}
            leftIcon={<Edit3 size={16} />}
          >
            Edit Profile
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-xs ring-1 ring-[#202820]/8">
        {/* Top banner */}
        <div className="h-28 bg-gradient-to-r from-[#176B45] via-[#1c7c51] to-[#4CAF78]" />

        <div className="px-6 pb-8 sm:px-8">
          <div className="-mt-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="relative">
              {(isEditing ? avatarUrl : currentUser.avatarUrl) ? (
                <img
                  src={isEditing ? avatarUrl : currentUser.avatarUrl}
                  alt={currentUser.fullName}
                  className="h-24 w-24 rounded-2xl border-4 border-white bg-white object-cover shadow-md"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-[#176B45] font-[Manrope] text-2xl font-extrabold text-white shadow-md">
                  {getInitials(currentUser.fullName)}
                </div>
              )}

              {isEditing && (
                <label
                  htmlFor="profile-avatar-upload"
                  title="Upload profile photo"
                  className="absolute -bottom-2 -right-2 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#F4A340] text-[#202820] shadow-md ring-2 ring-white hover:bg-[#e5922d]"
                >
                  <Camera size={16} />
                  <input
                    id="profile-avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#176B45]/10 px-3.5 py-1 text-xs font-semibold text-[#176B45]">
                <ShieldCheck size={14} aria-hidden="true" />
                {accountBadgeLabel}
              </span>
              <span className="rounded-full bg-[#F8FAF7] px-3 py-1 text-xs font-medium text-[#202820]/65">
                Member since {formatDisplayDate(currentUser.joinedDate)}
              </span>
            </div>
          </div>

          {isEditing ? (
            <form onSubmit={handleSave} className="mt-7 space-y-5" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-fullname" className="block text-sm font-semibold text-[#202820]">
                    Full name
                  </label>
                  <input
                    id="prof-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prof-org" className="block text-sm font-semibold text-[#202820]">
                    Organization name
                  </label>
                  <input
                    id="prof-org"
                    type="text"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prof-email" className="block text-sm font-semibold text-[#202820]">
                    Email address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prof-phone" className="block text-sm font-semibold text-[#202820]">
                    Phone number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prof-location" className="block text-sm font-semibold text-[#202820]">
                  Location
                </label>
                <input
                  id="prof-location"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="field-control mt-1.5 min-h-[46px] w-full rounded-xl border border-[#202820]/20 bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={isLoading}
                  leftIcon={<Check size={16} />}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          ) : (
            <dl className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#F8FAF7] p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                  <User size={14} className="text-[#176B45]" /> Full Name
                </dt>
                <dd className="mt-1.5 text-sm font-bold text-[#202820]">
                  {currentUser.fullName}
                </dd>
              </div>

              <div className="rounded-2xl bg-[#F8FAF7] p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                  <Building2 size={14} className="text-[#176B45]" /> Organization Name
                </dt>
                <dd className="mt-1.5 text-sm font-bold text-[#202820]">
                  {currentUser.organizationName}
                </dd>
              </div>

              <div className="rounded-2xl bg-[#F8FAF7] p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                  <Mail size={14} className="text-[#176B45]" /> Email Address
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[#202820]">
                  {currentUser.email}
                </dd>
              </div>

              <div className="rounded-2xl bg-[#F8FAF7] p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                  <Phone size={14} className="text-[#176B45]" /> Phone Number
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[#202820]">
                  {currentUser.phone}
                </dd>
              </div>

              <div className="rounded-2xl bg-[#F8FAF7] p-4 sm:col-span-2">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                  <MapPin size={14} className="text-[#176B45]" /> Location
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[#202820]">
                  {currentUser.location}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </div>
    </div>
  );
};
