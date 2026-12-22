import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Navigation,
  PackagePlus,
  Phone,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { RiderTrackingModal } from '../../components/donor/RiderTrackingModal';
import { HandoverOtpModal } from '../../components/donor/HandoverOtpModal';
import { formatDateTime } from '../../utils/formatters';
import type { FoodDonation } from '../../types';

type DonationsTab = 'All' | 'Requests' | 'Active' | 'Available' | 'Completed';

export const MyDonationsPage: React.FC = () => {
  const {
    currentUser,
    donations,
    claimRequests,
    acceptClaimRequest,
    rejectClaimRequest,
    confirmHandover,
    cancelDonation,
  } = useApp();

  const [activeTab, setActiveTab] = useState<DonationsTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [handoverTarget, setHandoverTarget] = useState<FoodDonation | null>(null);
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

  const counts = useMemo(() => {
    const active = myDonations.filter(
      (d) => d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up'
    ).length;
    const available = myDonations.filter((d) => d.status === 'Available').length;
    const completed = myDonations.filter(
      (d) => d.status === 'Collected' || d.status === 'Completed'
    ).length;
    return {
      all: myDonations.length,
      requests: pendingRequests.length,
      active,
      available,
      completed,
    };
  }, [myDonations, pendingRequests.length]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myDonations
      .filter((d) => {
        if (activeTab === 'Available') return d.status === 'Available';
        if (activeTab === 'Active') {
          return d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up';
        }
        if (activeTab === 'Completed') {
          return d.status === 'Collected' || d.status === 'Completed';
        }
        return true;
      })
      .filter((d) => {
        if (!q) return true;
        return (
          d.foodName.toLowerCase().includes(q) ||
          d.pickupLocation.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q) ||
          (d.claimedByOrg ?? '').toLowerCase().includes(q)
        );
      });
  }, [myDonations, activeTab, searchQuery]);

  const handleCancel = async (id: string) => {
    setBusyId(id);
    await cancelDonation(id);
    setBusyId(null);
  };

  const tabs: Array<{ id: DonationsTab; label: string; count: number; alert?: boolean }> = [
    { id: 'All', label: 'All', count: counts.all },
    { id: 'Requests', label: 'Requests', count: counts.requests, alert: counts.requests > 0 },
    { id: 'Active', label: 'Active Pickups', count: counts.active },
    { id: 'Available', label: 'Available', count: counts.available },
    { id: 'Completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Donations"
        subtitle="Review incoming NGO requests, coordinate active pickups, and manage your listings."
        actions={
          <Link to="/donor/add">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<PackagePlus size={18} />}
              className="bg-[#166534] hover:bg-[#14532D] sm:w-auto"
            >
              Add New Donation
            </Button>
          </Link>
        }
      />

      {/* Unified Filter & Search Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200/80 bg-white p-3.5 lg:flex-row lg:items-center dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Donation views">
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#166534] text-white'
                    : 'bg-stone-100/80 text-zinc-600 hover:bg-stone-200/70 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                {tab.alert && !isSelected && (
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                )}
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-stone-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {activeTab !== 'Requests' && (
          <div className="relative w-full lg:w-64">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food, NGO, or location..."
              className="min-h-[36px] w-full rounded-lg border border-stone-200 bg-stone-50/70 pl-8 pr-3 text-xs text-zinc-800 focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'Requests' ? (
        pendingRequests.length === 0 ? (
          <EmptyState
            title="No pending NGO requests"
            description="When an NGO requests one of your available surplus food listings, you can review and approve it here."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {pendingRequests.map((req) => {
              const target = myDonations.find((d) => d.id === req.donationId);
              return (
                <div
                  key={req.id}
                  className="flex flex-col justify-between rounded-xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                        Pending Approval
                      </span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {formatDateTime(req.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                      {req.ngoName}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                      Requesting{' '}
                      <strong className="text-zinc-900 dark:text-zinc-100">
                        {req.requestedQuantity} {target?.unit ?? 'units'}
                      </strong>{' '}
                      of {target?.foodName ?? 'Food'}
                    </p>
                    {req.note && (
                      <p className="mt-2 rounded-lg bg-stone-50 px-3 py-2 text-xs italic text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                        “{req.note}”
                      </p>
                    )}
                    <div className="mt-3 space-y-1 border-t border-stone-100 pt-3 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                      <p className="flex items-center gap-1.5">
                        <Phone size={12} className="text-[#166534] dark:text-emerald-400" />
                        <span>
                          {req.ngoPhone || 'No phone'} • {req.ngoEmail}
                        </span>
                      </p>
                      {req.ngoLocation && <p>{req.ngoLocation}</p>}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1 bg-[#166534] hover:bg-[#14532D]"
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
                      Decline
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredDonations.length === 0 ? (
        <EmptyState
          title="No donations match this view"
          description="Try switching tabs, clearing your search, or publish a new surplus food listing."
          action={
            <Link to="/donor/add">
              <Button variant="primary" size="sm" leftIcon={<PackagePlus size={15} />}>
                Add New Donation
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="space-y-3 md:hidden">
            {filteredDonations.map((d) => {
              const isActiveClaim =
                d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up';
              const isDone = d.status === 'Collected' || d.status === 'Completed';
              return (
                <div
                  key={d.id}
                  className="rounded-xl border border-stone-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-[#111513]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={d.imageUrl}
                        alt={d.foodName}
                        className="h-11 w-11 shrink-0 rounded-lg bg-stone-100 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                          {d.foodName}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {d.quantity} {d.unit} • {d.category}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={d.status} size="sm" />
                  </div>

                  <p className="mt-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Deadline: <strong className="text-zinc-700 dark:text-zinc-300">{formatDateTime(d.collectionDeadline)}</strong>
                    {d.claimedByOrg && isActiveClaim && ` • Claimed by ${d.claimedByOrg}`}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {isActiveClaim ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          leftIcon={<Navigation size={13} />}
                          onClick={() =>
                            setTrackingState({ donation: d, ngoName: d.claimedByOrg })
                          }
                        >
                          Track Rider
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          className="flex-1 bg-[#166534] hover:bg-[#14532D]"
                          leftIcon={<CheckCircle2 size={13} />}
                          onClick={() => setHandoverTarget(d)}
                        >
                          Confirm Handover
                        </Button>
                      </>
                    ) : isDone ? (
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Handover completed
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        loading={busyId === d.id}
                        leftIcon={<Trash2 size={13} />}
                        onClick={() => handleCancel(d.id)}
                        className="text-red-600 hover:bg-red-50 dark:text-red-400"
                      >
                        Cancel Listing
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <section className="hidden overflow-hidden rounded-xl border border-stone-200/80 bg-white md:block dark:border-zinc-800 dark:bg-[#111513]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200/80 bg-stone-50/70 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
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
                      <tr key={d.id} className="hover:bg-stone-50/60 dark:hover:bg-zinc-900/40">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={d.imageUrl}
                              alt={d.foodName}
                              className="h-9 w-9 shrink-0 rounded-lg bg-stone-100 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                                {d.foodName}
                              </p>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                {d.category}
                                {d.claimedByOrg && isActiveClaim ? ` • ${d.claimedByOrg}` : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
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
                            <div className="inline-flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                leftIcon={<Navigation size={13} />}
                                onClick={() =>
                                  setTrackingState({ donation: d, ngoName: d.claimedByOrg })
                                }
                              >
                                Track Rider
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                className="bg-[#166534] hover:bg-[#14532D]"
                                leftIcon={<CheckCircle2 size={13} />}
                                onClick={() => setHandoverTarget(d)}
                              >
                                Confirm Handover
                              </Button>
                            </div>
                          ) : isDone ? (
                            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                              Completed
                            </span>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              loading={busyId === d.id}
                              leftIcon={<Trash2 size={13} />}
                              onClick={() => handleCancel(d.id)}
                              className="text-red-600 hover:bg-red-50 dark:text-red-400"
                            >
                              Cancel
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <RiderTrackingModal
        donation={trackingState?.donation ?? null}
        ngoName={trackingState?.ngoName}
        ngoPhone={trackingState?.ngoPhone}
        onClose={() => setTrackingState(null)}
      />

      <HandoverOtpModal
        donation={handoverTarget}
        onClose={() => setHandoverTarget(null)}
        onVerify={confirmHandover}
      />
    </div>
  );
};
