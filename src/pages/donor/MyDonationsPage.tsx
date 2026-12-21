import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Navigation,
  PackagePlus,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { RiderTrackingModal } from '../../components/donor/RiderTrackingModal';
import { formatDateTime } from '../../utils/formatters';
import type { FoodDonation } from '../../types';

export const MyDonationsPage: React.FC = () => {
  const {
    currentUser,
    donations,
    claimRequests,
    acceptClaimRequest,
    rejectClaimRequest,
    confirmHandover,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'All' | 'Available' | 'Claimed' | 'Collected'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [trackingState, setTrackingState] = useState<{
    donation: FoodDonation;
    ngoName?: string;
    ngoPhone?: string;
  } | null>(null);

  const myDonations = useMemo(
    () => (currentUser ? donations.filter((d) => d.donorId === currentUser.id) : []),
    [donations, currentUser]
  );

  const pendingRequests = useMemo(() => {
    const myDonationIds = new Set(myDonations.map((d) => d.id));
    return claimRequests.filter(
      (r) => myDonationIds.has(r.donationId) && r.status === 'Pending'
    );
  }, [claimRequests, myDonations]);

  const acceptedDonations = useMemo(() => {
    return myDonations.filter(
      (d) => d.status === 'Reserved' || d.status === 'Picked Up' || d.status === 'Claimed'
    );
  }, [myDonations]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myDonations
      .filter((d) => {
        if (statusFilter === 'All') return true;
        if (statusFilter === 'Available') return d.status === 'Available';
        if (statusFilter === 'Claimed') {
          return d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up';
        }
        return d.status === 'Collected' || d.status === 'Completed';
      })
      .filter((d) => {
        if (!q) return true;
        return (
          d.foodName.toLowerCase().includes(q) ||
          d.pickupLocation.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
        );
      });
  }, [myDonations, statusFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            My Donations
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Track active surplus food postings, incoming NGO requests, and pickup deadlines.
          </p>
        </div>
        <Link to="/donor/add">
          <Button
            variant="primary"
            leftIcon={<PackagePlus size={16} />}
            className="bg-[#122D22] hover:bg-[#1B4131]"
          >
            Add New Donation
          </Button>
        </Link>
      </div>

      {/* Pending Claim Requests (when any exist) */}
      {pendingRequests.length > 0 && (
        <section className="space-y-3 rounded-xl border border-amber-200/90 bg-white p-5 dark:border-amber-800/40 dark:bg-[#111513]">
          <div className="flex items-center justify-between">
            <h2 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
              Pending Claim Requests ({pendingRequests.length})
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 dark:bg-red-950/50 dark:text-red-300">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Action Required
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {pendingRequests.map((req) => {
              const target = myDonations.find((d) => d.id === req.donationId);
              return (
                <div
                  key={req.id}
                  className="rounded-xl border border-amber-200/90 bg-stone-50/50 p-4 dark:border-amber-800/40 dark:bg-zinc-900/40"
                >
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300">
                    Pending Approval
                  </span>
                  <h3 className="mt-2 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {req.ngoName}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Requesting: <strong>{req.requestedQuantity} {target?.unit ?? 'units'}</strong> of {target?.foodName ?? 'Food'}
                  </p>
                  <div className="mt-3 space-y-1 rounded-lg bg-white p-3 text-xs text-zinc-700 border border-stone-200/70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                    <p className="flex items-center gap-1.5">
                      <Phone size={12} className="text-[#166534] dark:text-emerald-400" />
                      <span>{req.ngoPhone} • {req.ngoEmail}</span>
                    </p>
                    <p className="text-zinc-500 dark:text-zinc-400">{req.ngoLocation}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      leftIcon={<Check size={14} />}
                      onClick={async () => {
                        await acceptClaimRequest(req.id);
                        if (target) {
                          setTrackingState({
                            donation: target,
                            ngoName: req.ngoName,
                            ngoPhone: req.ngoPhone,
                          });
                        }
                      }}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-red-600 hover:bg-red-50 dark:text-red-400"
                      leftIcon={<X size={14} />}
                      onClick={() => rejectClaimRequest(req.id)}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Active Pickups & Claims */}
      {acceptedDonations.length > 0 && (
        <section className="space-y-3 rounded-xl border border-stone-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]">
          <h2 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
            Active Pickups &amp; Claims ({acceptedDonations.length})
          </h2>
          <div className="space-y-3">
            {acceptedDonations.map((d) => (
              <div
                key={d.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200/90 bg-stone-50/50 p-4 lg:flex-row lg:items-center dark:border-zinc-800 dark:bg-zinc-900/40"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Accepted &amp; Active Pickup
                  </span>
                  <p className="mt-2 font-[Manrope] text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {d.foodName}{' '}
                    <span className="font-normal text-zinc-500 dark:text-zinc-400">
                      {d.quantity} {d.unit}, {d.category}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Reserved for: <strong className="text-zinc-800 dark:text-zinc-200">{d.claimedByOrg ?? 'Partner NGO'}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    Pickup scheduled: <strong>{formatDateTime(d.collectionDeadline)}</strong>
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Navigation size={14} />}
                    onClick={() =>
                      setTrackingState({
                        donation: d,
                        ngoName: d.claimedByOrg,
                      })
                    }
                  >
                    Track Rider
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-[#122D22] hover:bg-[#1B4131]"
                    leftIcon={<CheckCircle2 size={14} />}
                    onClick={() => confirmHandover(d.id)}
                  >
                    Confirm Handover
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All Posted Donations Table */}
      <section className="overflow-hidden rounded-xl border border-stone-200/90 bg-white dark:border-zinc-800 dark:bg-[#111513]">
        <div className="space-y-3 border-b border-stone-200/80 bg-[#ECF3EC]/60 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                All Posted Donations
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {myDonations.length} total listing{myDonations.length === 1 ? '' : 's'}
              </p>
            </div>
            <div className="relative sm:w-64">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food or location..."
                className="min-h-[36px] w-full rounded-lg border border-stone-200 bg-white pl-8 pr-3 text-xs text-zinc-800 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['All', 'Available', 'Claimed', 'Collected'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-[#122D22] text-white'
                    : 'border border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="px-5 py-3">Food Item</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/80">
              {filteredDonations.map((d) => {
                const isActiveClaim =
                  d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up';
                const isDone = d.status === 'Collected' || d.status === 'Completed';
                return (
                  <tr key={d.id} className="hover:bg-stone-50/70 dark:hover:bg-zinc-900/40">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={d.imageUrl}
                          alt={d.foodName}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover bg-stone-100"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                            {d.foodName}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {d.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                      {d.quantity} {d.unit}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-zinc-600 dark:text-zinc-400">
                      {formatDateTime(d.collectionDeadline)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={d.status} size="sm" />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {isActiveClaim ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => confirmHandover(d.id)}
                        >
                          Confirm Handover
                        </Button>
                      ) : isDone ? (
                        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          Completed
                        </span>
                      ) : (
                        <Link
                          to="/donor/add"
                          className="text-xs font-semibold text-zinc-700 hover:text-[#166534] dark:text-zinc-300"
                        >
                          Edit / View
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <RiderTrackingModal
        donation={trackingState?.donation ?? null}
        ngoName={trackingState?.ngoName}
        ngoPhone={trackingState?.ngoPhone}
        onClose={() => setTrackingState(null)}
      />
    </div>
  );
};
