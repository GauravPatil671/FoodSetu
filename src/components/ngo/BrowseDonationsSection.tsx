import React, { useMemo, useState } from 'react';
import { FilterX, Search, Zap, MapPin, Clock } from 'lucide-react';
import { FOOD_CATEGORIES } from '../../data/mockData';
import type { FoodDonation } from '../../types';
import { useApp } from '../../context/AppContext';
import { DonationCard } from '../ui/DonationCard';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';
import { ClaimConfirmModal } from './ClaimConfirmModal';

interface BrowseDonationsSectionProps {
  donations: FoodDonation[];
  title?: string;
  subtitle?: string;
  includeAllStatusesToggle?: boolean;
}

export const BrowseDonationsSection: React.FC<BrowseDonationsSectionProps> = ({
  donations,
  includeAllStatusesToggle = false,
}) => {
  const { currentUser, claimRequests, requestClaim } = useApp();
  const [claimTarget, setClaimTarget] = useState<FoodDonation | null>(null);

  const pendingDonationIds = useMemo(() => {
    if (!currentUser) return new Set<string>();
    return new Set(
      claimRequests
        .filter((r) => r.ngoId === currentUser.id && r.status === 'Pending')
        .map((r) => r.donationId)
    );
  }, [claimRequests, currentUser]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(10);
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [nowMs] = useState(() => Date.now());

  const summary = useMemo(() => {
    const available = donations.filter((d) => d.status === 'Available');
    const totalUnits = available.reduce((acc, d) => acc + d.quantity, 0);
    return {
      availableCount: available.length,
      totalUnits,
    };
  }, [donations]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = donations.filter((item) => {
      if (onlyAvailable) {
        if (item.status !== 'Available') return false;
        const deadlineMs = new Date(item.collectionDeadline).getTime();
        if (!Number.isNaN(deadlineMs) && deadlineMs <= nowMs) return false;
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (item.distanceKm > maxDistanceKm) return false;
      if (!q) return true;
      return (
        item.foodName.toLowerCase().includes(q) ||
        item.donorName.toLowerCase().includes(q) ||
        item.pickupLocation.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => a.distanceKm - b.distanceKm);
  }, [donations, searchQuery, categoryFilter, maxDistanceKm, onlyAvailable, nowMs]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'All' ||
    maxDistanceKm !== 10 ||
    !onlyAvailable;

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setMaxDistanceKm(10);
    setOnlyAvailable(true);
  };

  return (
    <section className="space-y-5">
      {/* Live Tracker Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] p-6 text-white shadow-sm">
        {/* Subtle decorative network lines */}
        <svg
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-25"
          viewBox="0 0 400 200"
          fill="none"
        >
          <path d="M40 160 Q 140 80 240 120 T 380 60" stroke="#FBBF24" strokeWidth="2" />
          <path d="M20 40 Q 160 140 290 50 T 390 140" stroke="#A7F3D0" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="240" cy="120" r="5" fill="#FBBF24" />
          <circle cx="310" cy="85" r="4" fill="#34D399" />
          <circle cx="150" cy="95" r="3" fill="#FDE68A" />
        </svg>

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-4">
            <div>
              <h2 className="font-[Manrope] text-2xl font-bold tracking-tight text-white">
                Mumbai Surplus Rescue Live Tracker
              </h2>
              <p className="mt-1 text-xs text-emerald-100/85">
                {summary.availableCount} Immediate Pickup Windows Open • {summary.totalUnits} Units Ready Today
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/80">
                  <Clock size={12} className="text-amber-300" />
                  Active Pickups
                </p>
                <p className="mt-1 font-[Manrope] text-lg font-bold text-white">
                  {summary.availableCount} Open Spots
                </p>
                <span className="mt-1.5 inline-block rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-zinc-950">
                  Next in 25 mins
                </span>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/80">
                  <MapPin size={12} className="text-amber-300" />
                  Peak Areas
                </p>
                <p className="mt-1 text-xs font-semibold leading-snug text-white">
                  Bandra, Andheri, Dadar
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/80">
                  <Zap size={12} className="text-amber-300" />
                  Fast Claim Rate
                </p>
                <p className="mt-1 font-[Manrope] text-lg font-bold text-white">
                  92%
                </p>
                <p className="text-[10px] text-emerald-100/75">
                  Claims fulfilled within 45 mins
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-black/20 p-3.5 backdrop-blur-xs lg:w-64">
            <p className="text-[11px] font-semibold text-emerald-100">
              Live Deliveries & Pickups En Route
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-emerald-400 to-amber-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Category Pills + Search + Distance */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:pb-0">
          <button
            type="button"
            onClick={() => setCategoryFilter('All')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              categoryFilter === 'All'
                ? 'bg-[#122D22] text-white'
                : 'border border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            All Surplus
          </button>

          {FOOD_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#122D22] text-white font-semibold'
                  : 'border border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {includeAllStatusesToggle && (
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 cursor-pointer dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded accent-[#166534]"
              />
              <span>Available only</span>
            </label>
          )}

          <div className="relative flex-1 sm:w-56 sm:flex-initial">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food name, donor, or area..."
              className="min-h-[36px] w-full rounded-lg border border-stone-200 bg-white pl-8 pr-3 text-xs text-zinc-800 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>

          <select
            aria-label="Filter by maximum distance"
            value={maxDistanceKm}
            onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
            className="min-h-[36px] rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium text-zinc-700 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value={10}>Any distance</option>
            <option value={2.5}>Within 2.5 km</option>
            <option value={5}>Within 5 km</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filteredDonations.length === 0 ? (
        <EmptyState
          title="No donations match your filters"
          description="Try clearing the search query or widening the distance filter."
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={resetFilters} leftIcon={<FilterX size={16} />}>
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDonations.map((donation, idx) => (
            <DonationCard
              key={donation.id}
              donation={donation}
              detailsTo={`/ngo/donations/${donation.id}`}
              isRecommended={idx === 0}
              isPendingRequest={pendingDonationIds.has(donation.id)}
              onClaim={(id) => {
                const found = filteredDonations.find((d) => d.id === id);
                if (found) setClaimTarget(found);
              }}
            />
          ))}
        </div>
      )}

      <ClaimConfirmModal
        donation={claimTarget}
        onClose={() => setClaimTarget(null)}
        onSubmit={async (id, qty, note) => {
          await requestClaim(id, qty, note);
        }}
      />
    </section>
  );
};
