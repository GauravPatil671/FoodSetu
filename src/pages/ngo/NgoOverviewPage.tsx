import React, { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Search,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { DonationCard } from '../../components/ui/DonationCard';
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';
import { ClaimConfirmModal } from '../../components/ngo/ClaimConfirmModal';
import { ReportsModal } from '../../components/ui/ReportsModal';
import type { FoodDonation } from '../../types';

export const NgoOverviewPage: React.FC = () => {
  const { currentUser, donations, claimRequests, requestClaim } = useApp();
  const [claimTarget, setClaimTarget] = React.useState<FoodDonation | null>(null);
  const [reportsOpen, setReportsOpen] = React.useState(false);
  const navigate = useNavigate();

  const pendingDonationIds = useMemo(() => {
    if (!currentUser) return new Set<string>();
    return new Set(
      claimRequests
        .filter((r) => r.ngoId === currentUser.id && r.status === 'Pending')
        .map((r) => r.donationId)
    );
  }, [claimRequests, currentUser]);

  const stats = useMemo(() => {
    const availableNearby = donations.filter((d) => d.status === 'Available').length;
    const myClaimedList = currentUser
      ? donations.filter((d) => d.claimedById === currentUser.id)
      : [];
    const successfulCollections = myClaimedList.filter(
      (d) => d.status === 'Collected' || d.status === 'Completed'
    ).length;
    const pendingCollections = myClaimedList.filter(
      (d) => d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up'
    ).length;

    return {
      availableNearby,
      successfulCollections,
      pendingCollections,
    };
  }, [donations, currentUser]);

  const nearestAvailable = useMemo(() => {
    return donations
      .filter((d) => d.status === 'Available')
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3);
  }, [donations]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="NGO Overview"
        subtitle={`Welcome back, ${currentUser?.organizationName ?? 'Partner NGO'}. Claim nearby surplus food before collection deadlines.`}
        actions={
          <>
            <Link to="/ngo/browse" className="shrink-0">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<Search size={18} />}
                className="bg-[#166534] hover:bg-[#14532D] sm:w-auto"
              >
                Browse Food
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<BarChart3 size={15} />}
              onClick={() => setReportsOpen(true)}
              className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Reports &amp; Stats
            </Button>
          </>
        }
      />

      {/* Compact Status Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-[#111513]">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-400">
              <Sparkles size={15} />
            </span>
            <span className="truncate text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Available nearby
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {stats.availableNearby}
          </span>
        </div>

        <Link
          to="/ngo/claims"
          className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-white px-4 py-3 transition-colors hover:border-stone-300 dark:border-zinc-800 dark:bg-[#111513] dark:hover:border-zinc-700"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
              <Clock size={15} />
            </span>
            <span className="truncate text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Pending pickup
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {stats.pendingCollections}
          </span>
        </Link>

        <Link
          to="/ngo/history"
          className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-white px-4 py-3 transition-colors hover:border-stone-300 dark:border-zinc-800 dark:bg-[#111513] dark:hover:border-zinc-700"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400">
              <CheckCircle2 size={15} />
            </span>
            <span className="truncate text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Collected
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {stats.successfulCollections}
          </span>
        </Link>
      </div>

      {/* Nearest Available Donations (Prioritized Above Map) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
              Nearest Available Donations
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Closest surplus food batches ready for immediate pickup
            </p>
          </div>
          <Link
            to="/ngo/browse"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline dark:text-emerald-400"
          >
            View All <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {nearestAvailable.map((donation, idx) => (
            <DonationCard
              key={donation.id}
              donation={donation}
              detailsTo={`/ngo/donations/${donation.id}`}
              isRecommended={idx === 0}
              isPendingRequest={pendingDonationIds.has(donation.id)}
              onClaim={(id) => {
                const found = nearestAvailable.find((d) => d.id === id);
                if (found) setClaimTarget(found);
              }}
            />
          ))}
        </div>
      </section>

      {/* Live Food Rescue Map (Secondary) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
              Live Food Rescue Map
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Explore nearby donor pins or expand for full-screen filtering
            </p>
          </div>
          <Link
            to="/ngo/map"
            className="text-xs font-semibold text-[#166534] hover:underline dark:text-emerald-400"
          >
            Open Full Map →
          </Link>
        </div>
        <LiveFoodRescueMap compact onMapClick={() => navigate('/ngo/map')} />
      </section>

      <ClaimConfirmModal
        donation={claimTarget}
        onClose={() => setClaimTarget(null)}
        onSubmit={async (id, qty, note) => {
          await requestClaim(id, qty, note);
        }}
      />

      <ReportsModal
        open={reportsOpen}
        onClose={() => setReportsOpen(false)}
        donations={donations}
        title="NGO Rescue Statistics & Report"
      />
    </div>
  );
};
