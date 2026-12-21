import React, { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Search,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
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
    const totalClaimed = myClaimedList.length;
    const successfulCollections = myClaimedList.filter(
      (d) => d.status === 'Collected'
    ).length;
    const pendingCollections = myClaimedList.filter(
      (d) => d.status === 'Claimed'
    ).length;

    return {
      availableNearby,
      totalClaimed,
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
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] p-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-white">
            NGO Overview
          </h1>
          <p className="mt-1 text-sm text-emerald-100/85">
            Welcome, <span className="font-semibold text-white">{currentUser?.organizationName}</span>.
            Claim nearby surplus food before collection deadlines.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            leftIcon={<BarChart3 size={16} />}
            onClick={() => setReportsOpen(true)}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 dark:border-white/25 dark:bg-white/10 dark:text-white"
          >
            Reports &amp; Stats
          </Button>
          <Link to="/ngo/claims">
            <Button
              variant="outline"
              leftIcon={<ClipboardList size={16} />}
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 dark:border-white/25 dark:bg-white/10 dark:text-white"
            >
              My Claims ({stats.pendingCollections} Pending)
            </Button>
          </Link>
          <Link to="/ngo/browse">
            <Button variant="accent" leftIcon={<Search size={16} />}>
              Browse All
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Available Nearby"
          value={stats.availableNearby}
          subtitle="Ready to claim now"
          tone="fresh"
          icon={<Sparkles size={20} />}
        />
        <StatCard
          label="Total Claimed"
          value={stats.totalClaimed}
          subtitle="All claims by your NGO"
          tone="forest"
          icon={<ClipboardList size={20} />}
        />
        <StatCard
          label="Collected"
          value={stats.successfulCollections}
          subtitle="Picked up & completed"
          tone="sky"
          icon={<CheckCircle2 size={20} />}
        />
        <StatCard
          label="Pending Pickup"
          value={stats.pendingCollections}
          subtitle="Awaiting volunteer"
          tone="orange"
          icon={<Clock size={20} />}
        />
      </div>

      {/* Live Food Rescue Map */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Live Food Rescue Map
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Click any nearby donor pin to inspect and claim available food.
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

      {/* Nearest Available Preview (3 cards) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Nearest Available Donations
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Top 3 closest surplus food batches ready for pickup.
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
