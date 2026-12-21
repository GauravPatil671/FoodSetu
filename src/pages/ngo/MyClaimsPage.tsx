import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  MapPin,
  Phone,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { RiderTrackingModal } from '../../components/donor/RiderTrackingModal';
import { formatDateTime } from '../../utils/formatters';
import type { FoodDonation } from '../../types';

type ClaimsTab = 'Active' | 'Requests' | 'Offers' | 'Completed';

export const MyClaimsPage: React.FC = () => {
  const {
    currentUser,
    donations,
    claimRequests,
    cancelClaimRequest,
    acceptDirectOffer,
    rejectDirectOffer,
    markPickedUp,
    submitFeedback,
  } = useApp();
  const [activeTab, setActiveTab] = useState<ClaimsTab>('Active');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [chatOffer, setChatOffer] = useState<FoodDonation | null>(null);
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});

  const myPendingRequests = useMemo(() => {
    if (!currentUser) return [];
    return claimRequests.filter(
      (r) => r.ngoId === currentUser.id && r.status === 'Pending'
    );
  }, [claimRequests, currentUser]);

  const directOffers = useMemo(() => {
    if (!currentUser) return [];
    return donations.filter(
      (d) =>
        d.status === 'Available' &&
        d.targetNgoId &&
        (d.targetNgoId === currentUser.id ||
          d.targetNgoName === currentUser.organizationName)
    );
  }, [donations, currentUser]);

  const allMyClaims = useMemo(() => {
    if (!currentUser) return [];
    return donations.filter((d) => d.claimedById === currentUser.id);
  }, [donations, currentUser]);

  const counts = useMemo(() => {
    const active = allMyClaims.filter(
      (d) => d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up'
    ).length;
    const completed = allMyClaims.filter(
      (d) => d.status === 'Collected' || d.status === 'Completed'
    ).length;
    return {
      active,
      requests: myPendingRequests.length,
      offers: directOffers.length,
      completed,
    };
  }, [allMyClaims, myPendingRequests.length, directOffers.length]);

  const filteredClaims = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMyClaims
      .filter((d) => {
        if (activeTab === 'Active') {
          return d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up';
        }
        return d.status === 'Collected' || d.status === 'Completed';
      })
      .filter((d) => {
        if (!q) return true;
        return (
          d.foodName.toLowerCase().includes(q) ||
          d.donorName.toLowerCase().includes(q) ||
          d.pickupLocation.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
        );
      });
  }, [allMyClaims, activeTab, searchQuery]);

  const handleMarkPickedUp = async (id: string) => {
    setBusyId(id);
    await markPickedUp(id);
    setBusyId(null);
  };

  const tabs: Array<{ id: ClaimsTab; label: string; count: number; alert?: boolean }> = [
    { id: 'Active', label: 'Active Pickups', count: counts.active },
    { id: 'Requests', label: 'Pending Requests', count: counts.requests },
    { id: 'Offers', label: 'Direct Offers', count: counts.offers, alert: counts.offers > 0 },
    { id: 'Completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Claims"
        subtitle="Coordinate active pickups, share your 4-digit OTP at handover, and track pending requests."
        actions={
          <Link to="/ngo/browse">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<Search size={17} />}
              className="bg-[#166534] hover:bg-[#14532D] sm:w-auto"
            >
              Browse Food
            </Button>
          </Link>
        }
      />

      {/* Unified Tab Bar + Search */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200/80 bg-white p-3.5 lg:flex-row lg:items-center dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Claims views">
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
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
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

        {(activeTab === 'Active' || activeTab === 'Completed') && (
          <div className="relative w-full lg:w-64">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food, donor, or area..."
              className="min-h-[36px] w-full rounded-lg border border-stone-200 bg-stone-50/70 pl-8 pr-3 text-xs text-zinc-800 focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'Requests' ? (
        myPendingRequests.length === 0 ? (
          <EmptyState
            title="No pending requests"
            description="Requests awaiting donor approval will appear here."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {myPendingRequests.map((req) => {
              const target = donations.find((d) => d.id === req.donationId);
              return (
                <div
                  key={req.id}
                  className="flex flex-col justify-between rounded-xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]"
                >
                  <div>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                      Awaiting Donor Approval
                    </span>
                    <h3 className="mt-3 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                      {target?.foodName ?? 'Food Donation'}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {target?.donorName} • {req.requestedQuantity} {target?.unit ?? 'units'}
                    </p>
                    {req.note && (
                      <p className="mt-2 rounded-lg bg-stone-50 px-3 py-2 text-xs italic text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                        “{req.note}”
                      </p>
                    )}
                  </div>
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      className="text-red-600 hover:bg-red-50 dark:text-red-400"
                      onClick={() => cancelClaimRequest(req.id)}
                    >
                      Cancel Request
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : activeTab === 'Offers' ? (
        directOffers.length === 0 ? (
          <EmptyState
            title="No direct donation offers"
            description="When a donor sends a surplus food offer directly to your NGO, you can accept or decline it here."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {directOffers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col justify-between rounded-xl border border-emerald-200/90 bg-white p-5 dark:border-emerald-800/50 dark:bg-[#111513]"
              >
                <div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Direct Offer
                  </span>
                  <h3 className="mt-3 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {offer.foodName}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {offer.donorName} • {offer.quantity} {offer.unit}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                    By {formatDateTime(offer.collectionDeadline)}
                  </p>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1 bg-[#166534] hover:bg-[#14532D]"
                    onClick={async () => {
                      await acceptDirectOffer(offer.id);
                      setChatOffer(offer);
                    }}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-red-600 hover:bg-red-50 dark:text-red-400"
                    onClick={() => rejectDirectOffer(offer.id)}
                  >
                    Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredClaims.length === 0 ? (
        <EmptyState
          title={activeTab === 'Completed' ? 'No completed pickups yet' : 'No active pickups'}
          description="Browse available surplus food listings from nearby donors to reserve a pickup."
          action={
            <Link to="/ngo/browse">
              <Button variant="primary" size="sm" leftIcon={<Search size={15} />}>
                Browse Food
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredClaims.map((item) => {
            const isReserved = item.status === 'Reserved' || item.status === 'Claimed';
            const isPickedUp = item.status === 'Picked Up';
            const isCompleted = item.status === 'Completed' || item.status === 'Collected';
            return (
              <article
                key={item.id}
                className="flex flex-col rounded-xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]"
              >
                <div className="flex items-center justify-between gap-2">
                  {isReserved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      <AlertTriangle size={11} />
                      By {formatDateTime(item.collectionDeadline)}
                    </span>
                  ) : isPickedUp ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                      Picked Up • Awaiting Handover
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <CheckCircle2 size={11} />
                      Completed
                    </span>
                  )}

                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {isReserved
                      ? 'Reserved'
                      : isPickedUp
                      ? 'Picked Up'
                      : formatDateTime(item.collectedAt)}
                  </span>
                </div>

                <h3 className="mt-3 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                  {item.foodName}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {item.donorName} • {item.quantity} {item.unit}
                </p>

                <div className="mt-3 space-y-1.5 border-t border-stone-100 pt-3 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                  <p className="flex items-start gap-2">
                    <MapPin size={13} className="mt-0.5 shrink-0 text-zinc-400" />
                    <span className="line-clamp-1">{item.pickupLocation}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone size={13} className="shrink-0 text-zinc-400" />
                    <span>{item.donorPhone}</span>
                  </p>
                </div>

                {(isReserved || isPickedUp) && item.pickupOtp && (
                  <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 dark:border-emerald-800/50 dark:bg-emerald-950/40">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                        Pickup Handover OTP
                      </p>
                      <p className="text-[11px] text-emerald-700/90 dark:text-emerald-400">
                        Share with donor at pickup
                      </p>
                    </div>
                    <span className="rounded-lg bg-[#122D22] px-3 py-1 font-mono text-base font-extrabold tracking-[0.2em] text-amber-300">
                      {item.pickupOtp}
                    </span>
                  </div>
                )}

                {(isReserved || isPickedUp) && (
                  <div className="mt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      leftIcon={<Phone size={14} />}
                      onClick={() => setChatOffer(item)}
                    >
                      Contact Donor
                    </Button>
                  </div>
                )}

                <div className="mt-auto flex items-center gap-2 pt-3">
                  {isReserved ? (
                    <Button
                      variant="primary"
                      size="sm"
                      loading={busyId === item.id}
                      onClick={() => handleMarkPickedUp(item.id)}
                      leftIcon={<Check size={14} />}
                      className="flex-1 bg-[#166534] hover:bg-[#14532D]"
                    >
                      Mark as Picked Up
                    </Button>
                  ) : isPickedUp ? (
                    <span className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-50 px-3 text-xs font-semibold text-sky-800 dark:bg-sky-950/40 dark:text-sky-300">
                      Awaiting Donor Handover
                    </span>
                  ) : (
                    <span className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-stone-100 px-3 text-xs font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      <Check size={13} />
                      Completed
                    </span>
                  )}

                  <Link
                    to={`/ngo/donations/${item.id}`}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-3 text-xs font-semibold text-zinc-800 transition-colors hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <span>Details</span>
                    <ArrowUpRight size={13} />
                  </Link>
                </div>

                {isCompleted && (
                  <div className="mt-3 border-t border-stone-100 pt-3 dark:border-zinc-800">
                    {item.ngoFeedback ? (
                      <p className="text-xs italic text-zinc-500 dark:text-zinc-400">
                        Your feedback: “{item.ngoFeedback}”
                      </p>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={feedbackDrafts[item.id] ?? ''}
                          onChange={(e) =>
                            setFeedbackDrafts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Leave quick pickup feedback..."
                          className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            submitFeedback(item.id, 'ngo', feedbackDrafts[item.id] ?? '')
                          }
                        >
                          Send
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <RiderTrackingModal
        donation={chatOffer}
        ngoName={currentUser?.organizationName}
        ngoPhone={currentUser?.phone}
        initialView="info"
        onClose={() => setChatOffer(null)}
      />
    </div>
  );
};
