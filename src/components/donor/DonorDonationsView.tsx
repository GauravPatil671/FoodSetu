import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  LayoutGrid,
  List,
  MapPin,
  PackagePlus,
  Search,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DonationStatus, FoodDonation } from '../../types';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';
import { formatDateTime, formatDisplayDate, formatDisplayTime } from '../../utils/formatters';

interface DonorDonationsViewProps {
  donations: FoodDonation[];
  title: string;
  subtitle?: string;
  defaultStatusFilter?: 'All' | DonationStatus;
  hideStatusTabs?: boolean;
  onMarkCollected: (id: string) => Promise<void>;
  onCancelDonation: (id: string) => Promise<void>;
  maxItems?: number;
}

const STATUS_FILTERS: Array<'All' | DonationStatus> = [
  'All',
  'Available',
  'Claimed',
  'Collected',
];

export const DonorDonationsView: React.FC<DonorDonationsViewProps> = ({
  donations,
  title,
  subtitle,
  defaultStatusFilter = 'All',
  hideStatusTabs = false,
  onMarkCollected,
  onCancelDonation,
  maxItems,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | DonationStatus>(defaultStatusFilter);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = donations.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.foodName.toLowerCase().includes(q) ||
        item.pickupLocation.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
    return typeof maxItems === 'number' ? list.slice(0, maxItems) : list;
  }, [donations, query, statusFilter, maxItems]);

  const handleMarkCollected = async (id: string) => {
    setBusyId(id);
    await onMarkCollected(id);
    setBusyId(null);
  };

  const handleCancel = async (id: string) => {
    setBusyId(id);
    await onCancelDonation(id);
    setBusyId(null);
  };

  return (
    <section className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#202820]/8 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-[#202820]/8 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-[Manrope] text-lg font-bold text-[#202820]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-[#202820]/65">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <search className="relative flex-1 sm:w-64 sm:flex-none">
            <label htmlFor="donor-search" className="visually-hidden">
              Search donations
            </label>
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#202820]/45"
              aria-hidden="true"
            />
            <input
              id="donor-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search food or location..."
              className="min-h-[42px] w-full rounded-xl border border-[#202820]/15 bg-[#F8FAF7] pl-9 pr-3.5 py-2 text-sm text-[#202820] placeholder:text-[#202820]/45 focus:border-[#176B45] focus:bg-white"
            />
          </search>

          <div
            role="group"
            aria-label="Toggle layout view"
            className="hidden items-center rounded-xl border border-[#202820]/12 bg-[#F8FAF7] p-1 sm:inline-flex"
          >
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              aria-label="Table view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-[#176B45] shadow-xs'
                  : 'text-[#202820]/55 hover:text-[#202820]'
              }`}
            >
              <List size={16} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-pressed={viewMode === 'cards'}
              aria-label="Card view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-[#176B45] shadow-xs'
                  : 'text-[#202820]/55 hover:text-[#202820]'
              }`}
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        </div>
      </div>

      {!hideStatusTabs && (
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by donation status">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={active}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#176B45] text-white shadow-xs'
                    : 'bg-[#F8FAF7] text-[#202820]/70 hover:bg-[#176B45]/10 hover:text-[#176B45]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            title="No matching donations"
            description="Try adjusting your search or status filter, or publish a new surplus food donation."
            action={
              <Link to="/donor/add">
                <Button variant="primary" leftIcon={<PackagePlus size={16} />}>
                  Add New Donation
                </Button>
              </Link>
            }
          />
        ) : (
          <>
            {/* Table view on sm+ when selected */}
            {viewMode === 'table' && (
              <div
                tabIndex={0}
                role="region"
                aria-label={title}
                className="table-scroll-container hidden sm:block"
              >
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <caption className="visually-hidden">{title}</caption>
                  <thead>
                    <tr className="border-b border-[#202820]/10 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                      <th scope="col" className="pb-3 pr-4">Food Item</th>
                      <th scope="col" className="pb-3 pr-4">Quantity</th>
                      <th scope="col" className="pb-3 pr-4">Pickup Location</th>
                      <th scope="col" className="pb-3 pr-4">Prepared</th>
                      <th scope="col" className="pb-3 pr-4">Deadline</th>
                      <th scope="col" className="pb-3 pr-4">Status</th>
                      <th scope="col" className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202820]/8">
                    {filtered.map((item) => (
                      <tr key={item.id} className="transition-colors hover:bg-[#F8FAF7]/70">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.imageUrl}
                              alt={item.foodName}
                              className="h-12 w-14 shrink-0 rounded-xl object-cover ring-1 ring-[#202820]/8"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#202820] line-clamp-1">
                                {item.foodName}
                              </p>
                              <p className="text-xs text-[#202820]/55">{item.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-3.5 pr-4 font-medium text-[#202820]">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#202820]/75 max-w-[200px]">
                          <span className="line-clamp-2">{item.pickupLocation}</span>
                        </td>
                        <td className="whitespace-nowrap py-3.5 pr-4 text-xs text-[#202820]/75">
                          <div>{formatDisplayDate(item.prepDate)}</div>
                          <div className="text-[#202820]/55">
                            {formatDisplayTime(item.prepTime)}
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-3.5 pr-4 text-xs font-medium text-[#b76c14]">
                          {formatDateTime(item.collectionDeadline)}
                        </td>
                        <td className="whitespace-nowrap py-3.5 pr-4">
                          <StatusBadge status={item.status} size="sm" />
                          {item.claimedByOrg && (
                            <p className="mt-1 text-[11px] text-[#202820]/60">
                              By {item.claimedByOrg}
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
                                Confirm Pickup
                              </Button>
                            )}
                            {item.status === 'Available' && (
                              <button
                                type="button"
                                disabled={busyId === item.id}
                                onClick={() => handleCancel(item.id)}
                                aria-label={`Remove ${item.foodName}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#202820]/10 text-[#202820]/55 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                            {item.status === 'Collected' && (
                              <span className="text-xs font-medium text-[#202820]/45">
                                Completed
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Card layout (always shown on mobile, or on desktop when card view selected) */}
            <div
              className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${
                viewMode === 'table' ? 'sm:hidden' : ''
              }`}
            >
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#202820]/10 bg-[#F8FAF7]/50"
                >
                  <div className="relative aspect-[16/9] bg-white">
                    <img
                      src={item.imageUrl}
                      alt={item.foodName}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute right-3 top-3">
                      <StatusBadge status={item.status} size="sm" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs font-semibold text-[#176B45]">{item.category}</p>
                    <h3 className="mt-1 font-[Manrope] text-base font-bold text-[#202820]">
                      {item.foodName}
                    </h3>
                    <p className="mt-2 text-xs font-semibold text-[#202820]">
                      Quantity: {item.quantity} {item.unit}
                    </p>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-[#202820]/70">
                      <MapPin size={13} className="mt-0.5 shrink-0 text-[#4CAF78]" />
                      <span>{item.pickupLocation}</span>
                    </p>
                    <p className="mt-1 text-xs text-[#202820]/65">
                      Prepared: {formatDisplayDate(item.prepDate)} at{' '}
                      {formatDisplayTime(item.prepTime)}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#b76c14]">
                      Deadline: {formatDateTime(item.collectionDeadline)}
                    </p>

                    <div className="mt-auto flex items-center gap-2 pt-4">
                      {item.status === 'Claimed' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          fullWidth
                          loading={busyId === item.id}
                          onClick={() => handleMarkCollected(item.id)}
                          leftIcon={<CheckCircle2 size={14} />}
                        >
                          Confirm Pickup
                        </Button>
                      )}
                      {item.status === 'Available' && (
                        <Button
                          size="sm"
                          variant="outline"
                          fullWidth
                          loading={busyId === item.id}
                          onClick={() => handleCancel(item.id)}
                          leftIcon={<Trash2 size={14} />}
                        >
                          Remove Listing
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
