import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  LayoutGrid,
  List,
  MapPin,
  PackagePlus,
  Search,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DonationStatus, FoodCategory, FoodDonation } from '../../types';
import { FOOD_CATEGORIES, QUANTITY_UNITS } from '../../data/mockData';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';
import { ModalDialog } from '../ui/ModalDialog';
import { formatDateTime, formatDisplayDate, formatDisplayTime } from '../../utils/formatters';

interface DonorDonationsViewProps {
  donations: FoodDonation[];
  title: string;
  subtitle?: string;
  defaultStatusFilter?: 'All' | DonationStatus;
  hideStatusTabs?: boolean;
  onMarkCollected: (id: string) => Promise<void>;
  onCancelDonation: (id: string) => Promise<void>;
  onUpdateDonation?: (
    id: string,
    updates: {
      foodName?: string;
      description?: string;
      category?: FoodCategory;
      quantity?: number;
      unit?: string;
      pickupLocation?: string;
      collectionDeadline?: string;
    }
  ) => Promise<boolean>;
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
  onUpdateDonation,
  maxItems,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | DonationStatus>(defaultStatusFilter);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<FoodDonation | null>(null);
  const [editFoodName, setEditFoodName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState<FoodCategory>('Prepared Meals');
  const [editQuantity, setEditQuantity] = useState('1');
  const [editUnit, setEditUnit] = useState('Meals');
  const [editLocation, setEditLocation] = useState('');
  const [editDeadline, setEditDeadline] = useState('');
  const [editError, setEditError] = useState('');

  const openEdit = (item: FoodDonation) => {
    setEditingItem(item);
    setEditFoodName(item.foodName);
    setEditDescription(item.description);
    setEditCategory(item.category);
    setEditQuantity(String(item.quantity));
    setEditUnit(item.unit);
    setEditLocation(item.pickupLocation);
    setEditDeadline(item.collectionDeadline.slice(0, 16));
    setEditError('');
  };

  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingItem || !onUpdateDonation) return;
    if (editFoodName.trim().length < 3 || editDescription.trim().length < 10) {
      setEditError('Provide a valid food name (min 3 chars) and description (min 10 chars).');
      return;
    }
    const qty = Number(editQuantity);
    if (!editQuantity || Number.isNaN(qty) || qty <= 0) {
      setEditError('Quantity must be greater than 0.');
      return;
    }
    if (!editLocation.trim() || !editDeadline) {
      setEditError('Pickup location and collection deadline are required.');
      return;
    }
    setBusyId(editingItem.id);
    const ok = await onUpdateDonation(editingItem.id, {
      foodName: editFoodName,
      description: editDescription,
      category: editCategory,
      quantity: qty,
      unit: editUnit,
      pickupLocation: editLocation,
      collectionDeadline: editDeadline,
    });
    setBusyId(null);
    if (ok) {
      setEditingItem(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = donations.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' ||
        item.status === statusFilter ||
        (statusFilter === 'Claimed' &&
          (item.status === 'Reserved' || item.status === 'Picked Up')) ||
        (statusFilter === 'Collected' && item.status === 'Completed');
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
                              <>
                                {onUpdateDonation && (
                                  <button
                                    type="button"
                                    disabled={busyId === item.id}
                                    onClick={() => openEdit(item)}
                                    aria-label={`Edit ${item.foodName}`}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#202820]/10 text-[#202820]/65 transition-colors hover:border-[#176B45]/40 hover:bg-[#176B45]/5 hover:text-[#176B45] cursor-pointer"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={busyId === item.id}
                                  onClick={() => handleCancel(item.id)}
                                  aria-label={`Remove ${item.foodName}`}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#202820]/10 text-[#202820]/55 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </>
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
                        <>
                          {onUpdateDonation && (
                            <Button
                              size="sm"
                              variant="outline"
                              fullWidth
                              disabled={busyId === item.id}
                              onClick={() => openEdit(item)}
                              leftIcon={<Edit3 size={14} />}
                            >
                              Edit
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            fullWidth
                            loading={busyId === item.id}
                            onClick={() => handleCancel(item.id)}
                            leftIcon={<Trash2 size={14} />}
                          >
                            Remove
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      <ModalDialog
        open={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title="Edit Surplus Food Listing"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3.5">
          {editError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {editError}
            </p>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Food Name</label>
            <input
              type="text"
              value={editFoodName}
              onChange={(e) => setEditFoodName(e.target.value)}
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Description</label>
            <textarea
              rows={2}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Category</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value as FoodCategory)}
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2 py-2 text-xs"
              >
                {FOOD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Quantity</label>
              <input
                type="number"
                min={1}
                value={editQuantity}
                onChange={(e) => setEditQuantity(e.target.value)}
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-zinc-700">Unit</label>
              <select
                value={editUnit}
                onChange={(e) => setEditUnit(e.target.value)}
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-2 py-2 text-xs"
              >
                {QUANTITY_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Pickup Location</label>
            <input
              type="text"
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value)}
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700">Collection Deadline</label>
            <input
              type="datetime-local"
              value={editDeadline}
              onChange={(e) => setEditDeadline(e.target.value)}
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2.5 pt-2">
            <Button type="submit" variant="primary" className="flex-1" loading={Boolean(busyId)}>
              Save Changes
            </Button>
            <Button type="button" variant="outline" onClick={() => setEditingItem(null)}>
              Cancel
            </Button>
          </div>
        </form>
      </ModalDialog>
    </section>
  );
};
