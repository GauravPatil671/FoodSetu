import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DonationStatus } from '../../types';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDateTime, formatDisplayDate } from '../../utils/formatters';

export const AdminOverviewPage: React.FC = () => {
  const { donations, registeredUsers, markCollected, cancelDonation } = useApp();

  const [activeTab, setActiveTab] = useState<'donations' | 'users'>('donations');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | DonationStatus>('All');
  const [busyId, setBusyId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const totalDonations = donations.length;
    const availableCount = donations.filter((d) => d.status === 'Available').length;
    const collectedCount = donations.filter((d) => d.status === 'Collected').length;
    const totalOrgs = registeredUsers.filter((u) => u.accountType !== 'admin').length;
    return { totalDonations, availableCount, collectedCount, totalOrgs };
  }, [donations, registeredUsers]);

  const filteredDonations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donations.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' ||
        item.status === statusFilter ||
        (statusFilter === 'Claimed' &&
          (item.status === 'Reserved' || item.status === 'Picked Up')) ||
        (statusFilter === 'Collected' && item.status === 'Completed');
      const matchesQuery =
        !q ||
        item.foodName.toLowerCase().includes(q) ||
        item.donorName.toLowerCase().includes(q) ||
        item.pickupLocation.toLowerCase().includes(q) ||
        (item.claimedByOrg ?? '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [donations, query, statusFilter]);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return registeredUsers
      .filter((u) => u.accountType !== 'admin')
      .filter(
        (u) =>
          !q ||
          u.fullName.toLowerCase().includes(q) ||
          u.organizationName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.location.toLowerCase().includes(q)
      );
  }, [registeredUsers, query]);

  const handleMarkCollected = async (id: string) => {
    setBusyId(id);
    await markCollected(id);
    setBusyId(null);
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    await cancelDonation(id);
    setBusyId(null);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#176B45]/10 px-3 py-1 text-xs font-semibold text-[#176B45]">
            <ShieldCheck size={14} aria-hidden="true" />
            Internal Admin Console
          </span>
          <h1 className="mt-2 font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Monitor all surplus food listings, pickups, and registered donor & NGO
            organizations.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Donations"
          value={stats.totalDonations}
          subtitle="Across all donors"
          tone="forest"
          icon={<PackageCheck size={22} />}
        />
        <StatCard
          label="Available Listings"
          value={stats.availableCount}
          subtitle="Open for pickup"
          tone="fresh"
          icon={<Sparkles size={22} />}
        />
        <StatCard
          label="Collected Donations"
          value={stats.collectedCount}
          subtitle="Completed handovers"
          tone="sky"
          icon={<CheckCircle2 size={22} />}
        />
        <StatCard
          label="Registered Organizations"
          value={stats.totalOrgs}
          subtitle="Donors & partner NGOs"
          tone="orange"
          icon={<Users size={22} />}
        />
      </div>

      {/* Tabbed Management Section */}
      <section className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#202820]/8 sm:p-6">
        <div className="flex flex-col gap-4 border-b border-[#202820]/8 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Admin sections" className="inline-flex gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'donations'}
              onClick={() => {
                setActiveTab('donations');
                setQuery('');
              }}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'donations'
                  ? 'bg-[#176B45] text-white shadow-xs'
                  : 'bg-[#F8FAF7] text-[#202820]/75 hover:bg-[#176B45]/10'
              }`}
            >
              All Donations ({donations.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'users'}
              onClick={() => {
                setActiveTab('users');
                setQuery('');
              }}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-[#176B45] text-white shadow-xs'
                  : 'bg-[#F8FAF7] text-[#202820]/75 hover:bg-[#176B45]/10'
              }`}
            >
              Organizations ({stats.totalOrgs})
            </button>
          </div>

          <search className="relative w-full lg:w-72">
            <label htmlFor="admin-search" className="visually-hidden">
              Search {activeTab === 'donations' ? 'donations' : 'organizations'}
            </label>
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#202820]/45"
              aria-hidden="true"
            />
            <input
              id="admin-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeTab === 'donations'
                  ? 'Search food, donor, or NGO...'
                  : 'Search org, contact, or email...'
              }
              className="min-h-[42px] w-full rounded-xl border border-[#202820]/15 bg-[#F8FAF7] pl-9 pr-3.5 py-2 text-sm text-[#202820] focus:border-[#176B45] focus:bg-white"
            />
          </search>
        </div>

        {activeTab === 'donations' ? (
          <>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {(['All', 'Available', 'Claimed', 'Collected'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={statusFilter === status}
                  className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#176B45] text-white'
                      : 'bg-[#F8FAF7] text-[#202820]/70 hover:bg-[#176B45]/10'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="mt-5">
              {filteredDonations.length === 0 ? (
                <EmptyState
                  title="No matching donations"
                  description="Try clearing your search query or selecting a different status filter."
                />
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="All platform donations"
                  className="table-scroll-container"
                >
                  <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                    <caption className="visually-hidden">All FoodSetu donations</caption>
                    <thead>
                      <tr className="border-b border-[#202820]/10 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                        <th scope="col" className="pb-3 pr-4">Food Item</th>
                        <th scope="col" className="pb-3 pr-4">Donor</th>
                        <th scope="col" className="pb-3 pr-4">Quantity</th>
                        <th scope="col" className="pb-3 pr-4">Deadline</th>
                        <th scope="col" className="pb-3 pr-4">Status</th>
                        <th scope="col" className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#202820]/8">
                      {filteredDonations.map((item) => (
                        <tr key={item.id} className="hover:bg-[#F8FAF7]/70">
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.imageUrl}
                                alt={item.foodName}
                                className="h-11 w-14 shrink-0 rounded-xl object-cover ring-1 ring-[#202820]/8"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#202820] line-clamp-1">
                                  {item.foodName}
                                </p>
                                <p className="text-xs text-[#202820]/55">{item.category}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 pr-4 text-xs">
                            <p className="font-semibold text-[#202820]">{item.donorName}</p>
                            <p className="text-[#202820]/55">{item.cityArea}</p>
                          </td>
                          <td className="whitespace-nowrap py-3.5 pr-4 font-medium text-[#202820]">
                            {item.quantity} {item.unit}
                          </td>
                          <td className="whitespace-nowrap py-3.5 pr-4 text-xs font-medium text-[#b76c14]">
                            {formatDateTime(item.collectionDeadline)}
                          </td>
                          <td className="whitespace-nowrap py-3.5 pr-4">
                            <StatusBadge status={item.status} size="sm" />
                            {item.claimedByOrg && (
                              <p className="mt-1 text-[11px] text-[#202820]/60">
                                Claimed by {item.claimedByOrg}
                              </p>
                            )}
                          </td>
                          <td className="whitespace-nowrap py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              {item.status === 'Claimed' && (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  loading={busyId === item.id}
                                  onClick={() => handleMarkCollected(item.id)}
                                  leftIcon={<CheckCircle2 size={14} />}
                                >
                                  Mark Collected
                                </Button>
                              )}
                              <button
                                type="button"
                                disabled={busyId === item.id}
                                onClick={() => handleDelete(item.id)}
                                aria-label={`Delete ${item.foodName}`}
                                title="Delete listing"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#202820]/10 text-[#202820]/55 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="mt-5">
            {filteredUsers.length === 0 ? (
              <EmptyState
                icon={<Building2 size={24} />}
                title="No matching organizations"
                description="No registered donors or NGOs match your search query."
              />
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-label="Registered organizations"
                className="table-scroll-container"
              >
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <caption className="visually-hidden">
                    Registered donor and NGO organizations
                  </caption>
                  <thead>
                    <tr className="border-b border-[#202820]/10 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                      <th scope="col" className="pb-3 pr-4">Organization</th>
                      <th scope="col" className="pb-3 pr-4">Role</th>
                      <th scope="col" className="pb-3 pr-4">Contact Person</th>
                      <th scope="col" className="pb-3 pr-4">Email</th>
                      <th scope="col" className="pb-3 pr-4">Location</th>
                      <th scope="col" className="pb-3 text-right">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202820]/8">
                    {filteredUsers.map((org) => (
                      <tr key={org.id} className="hover:bg-[#F8FAF7]/70">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-[#202820]">{org.organizationName}</p>
                          <p className="text-xs text-[#202820]/55">{org.organizationType}</p>
                        </td>
                        <td className="whitespace-nowrap py-3.5 pr-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              org.accountType === 'donor'
                                ? 'bg-[#176B45]/10 text-[#176B45]'
                                : 'bg-[#F4A340]/20 text-[#9a570c]'
                            }`}
                          >
                            {org.accountType === 'donor' ? 'Food Donor' : 'Partner NGO'}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-xs">
                          <p className="font-medium text-[#202820]">{org.fullName}</p>
                          <p className="text-[#202820]/55">{org.phone}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#202820]/75">{org.email}</td>
                        <td className="py-3.5 pr-4 text-xs text-[#202820]/75 max-w-[200px]">
                          <span className="line-clamp-1">{org.location}</span>
                        </td>
                        <td className="whitespace-nowrap py-3.5 text-right text-xs text-[#202820]/60">
                          {formatDisplayDate(org.joinedDate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
