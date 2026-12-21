import React, { useMemo, useState } from 'react';
import { FilterX, Search, Sparkles } from 'lucide-react';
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
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(9999);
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
      if (maxDistanceKm < 9999 && item.distanceKm > maxDistanceKm) return false;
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
    maxDistanceKm !== 9999 ||
    !onlyAvailable;

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setMaxDistanceKm(9999);
    setOnlyAvailable(true);
  };

  return (
    <section className="space-y-5">
      {/* Compact Live Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-400">
            <Sparkles size={14} />
          </span>
          <span>
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              {summary.availableCount}
            </strong>{' '}
            available listings •{' '}
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              {summary.totalUnits}
            </strong>{' '}
            total units ready for pickup
          </span>
        </div>
        <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          Sorted by nearest first
        </span>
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
            <option value={9999}>Any distance</option>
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
