import React, { useMemo, useState } from 'react';
import { ArrowUpDown, FilterX, MapPin, Search } from 'lucide-react';
import { FOOD_CATEGORIES } from '../../data/mockData';
import type { FoodDonation } from '../../types';
import { DonationCard } from '../ui/DonationCard';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';

interface BrowseDonationsSectionProps {
  donations: FoodDonation[];
  title?: string;
  subtitle?: string;
  includeAllStatusesToggle?: boolean;
}

export const BrowseDonationsSection: React.FC<BrowseDonationsSectionProps> = ({
  donations,
  title = 'Available Food Donations',
  subtitle = 'Discover fresh surplus food from verified donors near your organization.',
  includeAllStatusesToggle = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'nearest'>('newest');
  const [onlyAvailable, setOnlyAvailable] = useState(true);

  const uniqueLocations = useMemo(() => {
    const areas = Array.from(new Set(donations.map((d) => d.cityArea).filter(Boolean)));
    return areas.sort();
  }, [donations]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = donations.filter((item) => {
      if (onlyAvailable && item.status !== 'Available') return false;
      if (locationFilter !== 'All' && item.cityArea !== locationFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.foodName.toLowerCase().includes(q) ||
        item.donorName.toLowerCase().includes(q) ||
        item.pickupLocation.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'nearest') {
        return a.distanceKm - b.distanceKm;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [donations, searchQuery, locationFilter, categoryFilter, sortBy, onlyAvailable]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    locationFilter !== 'All' ||
    categoryFilter !== 'All' ||
    !onlyAvailable;

  const resetFilters = () => {
    setSearchQuery('');
    setLocationFilter('All');
    setCategoryFilter('All');
    setSortBy('newest');
    setOnlyAvailable(true);
  };

  return (
    <section className="space-y-5">
      <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#202820]/8 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-[Manrope] text-xl font-bold text-[#202820]">{title}</h2>
            <p className="mt-0.5 text-sm text-[#202820]/65">{subtitle}</p>
          </div>
          {includeAllStatusesToggle && (
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#202820]/75 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="h-4 w-4 rounded accent-[#176B45]"
              />
              <span>Show Available only</span>
            </label>
          )}
        </div>

        {/* Search & Filters Bar */}
        <search className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <label htmlFor="ngo-search" className="visually-hidden">
              Search food donations
            </label>
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#202820]/45"
              aria-hidden="true"
            />
            <input
              id="ngo-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food name, donor, or area..."
              className="min-h-[44px] w-full rounded-xl border border-[#202820]/15 bg-[#F8FAF7] pl-10 pr-4 py-2 text-sm text-[#202820] focus:border-[#176B45] focus:bg-white"
            />
          </div>

          <div className="relative lg:col-span-3">
            <label htmlFor="ngo-location-filter" className="visually-hidden">
              Filter by location
            </label>
            <MapPin
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#176B45]"
              aria-hidden="true"
            />
            <select
              id="ngo-location-filter"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#202820]/15 bg-[#F8FAF7] pl-9 pr-3 py-2 text-sm text-[#202820] focus:border-[#176B45] focus:bg-white"
            >
              <option value="All">All Locations</option>
              {uniqueLocations.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="ngo-category-filter" className="visually-hidden">
              Filter by food category
            </label>
            <select
              id="ngo-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#202820]/15 bg-[#F8FAF7] px-3 py-2 text-sm text-[#202820] focus:border-[#176B45] focus:bg-white"
            >
              <option value="All">All Categories</option>
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="relative lg:col-span-2">
            <label htmlFor="ngo-sort" className="visually-hidden">
              Sort donations
            </label>
            <ArrowUpDown
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#202820]/55"
              aria-hidden="true"
            />
            <select
              id="ngo-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'nearest')}
              className="min-h-[44px] w-full rounded-xl border border-[#202820]/15 bg-[#F8FAF7] pl-8 pr-3 py-2 text-sm font-medium text-[#202820] focus:border-[#176B45] focus:bg-white"
            >
              <option value="newest">Sort: Newest</option>
              <option value="nearest">Sort: Nearest</option>
            </select>
          </div>
        </search>

        <div className="mt-3 flex items-center justify-between text-xs text-[#202820]/60">
          <span>
            Showing <strong>{filteredDonations.length}</strong> donation
            {filteredDonations.length === 1 ? '' : 's'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#176B45] hover:underline cursor-pointer"
            >
              <FilterX size={13} /> Clear filters
            </button>
          )}
        </div>
      </div>

      {filteredDonations.length === 0 ? (
        <EmptyState
          title="No donations match your filters"
          description="Try broadening your location or category filter to view more surplus food available nearby."
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={resetFilters} leftIcon={<FilterX size={16} />}>
                Reset All Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredDonations.map((item) => (
            <DonationCard
              key={item.id}
              donation={item}
              detailsTo={`/ngo/donations/${item.id}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
