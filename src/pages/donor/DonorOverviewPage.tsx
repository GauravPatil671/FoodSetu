import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  PackagePlus,
  Search,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';
import { ReportsModal } from '../../components/ui/ReportsModal';
import { HandoverOtpModal } from '../../components/donor/HandoverOtpModal';
import type { FoodDonation } from '../../types';

export const DonorOverviewPage: React.FC = () => {
  const { currentUser, donations, confirmHandover } = useApp();
  const navigate = useNavigate();
  const [reportsOpen, setReportsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [handoverTarget, setHandoverTarget] = useState<FoodDonation | null>(null);

  const myDonations = useMemo(() => {
    if (!currentUser) return [];
    return donations.filter((d) => d.donorId === currentUser.id);
  }, [donations, currentUser]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return myDonations;
    return myDonations.filter(
      (d) =>
        d.foodName.toLowerCase().includes(q) ||
        d.pickupLocation.toLowerCase().includes(q) ||
        d.cityArea.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.status.toLowerCase().includes(q) ||
        (d.claimedByOrg ?? '').toLowerCase().includes(q)
    );
  }, [myDonations, searchQuery]);

  const stats = useMemo(() => {
    const available = myDonations.filter((d) => d.status === 'Available').length;
    const claimed = myDonations.filter(
      (d) => d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up'
    ).length;
    const collected = myDonations.filter(
      (d) => d.status === 'Collected' || d.status === 'Completed'
    ).length;
    return { available, claimed, collected };
  }, [myDonations]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Donor Overview"
        subtitle={`Welcome back, ${currentUser?.organizationName ?? 'Partner'}. Manage surplus listings and confirm pickups.`}
        actions={
          <>
            <Link to="/donor/add" className="shrink-0">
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
              Available
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {stats.available}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-[#111513]">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
              <Clock size={15} />
            </span>
            <span className="truncate text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Awaiting pickup
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {stats.claimed}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-[#111513]">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400">
              <CheckCircle2 size={15} />
            </span>
            <span className="truncate text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Collected
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {stats.collected}
          </span>
        </div>
      </div>

      {/* Recent Donations (Actionable First) */}
      <section className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex flex-col justify-between gap-3 border-b border-stone-200/80 px-5 py-4 sm:flex-row sm:items-center dark:border-zinc-800">
          <div>
            <h2 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
              Recent Donations
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Track active pickups and confirm handovers
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:w-56">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search donations..."
                className="min-h-[36px] w-full rounded-lg border border-stone-200 bg-stone-50/70 pl-8 pr-3 text-xs text-zinc-800 focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              />
            </div>
            <Link
              to="/donor/donations"
              className="text-xs font-semibold text-[#166534] hover:underline dark:text-emerald-400"
            >
              View all →
            </Link>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="divide-y divide-stone-100 md:hidden dark:divide-zinc-800/80">
          {filteredDonations.slice(0, 5).map((d) => {
            const isActiveClaim =
              d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up';
            const isDone = d.status === 'Collected' || d.status === 'Completed';
            return (
              <div key={d.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={d.imageUrl}
                      alt={d.foodName}
                      className="h-10 w-10 shrink-0 rounded-lg bg-stone-100 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {d.foodName}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {d.quantity} {d.unit} • {d.category}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={d.status} size="sm" />
                </div>

                {d.claimedByOrg && isActiveClaim && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Claimed by <strong className="text-zinc-700 dark:text-zinc-300">{d.claimedByOrg}</strong>
                  </p>
                )}

                <div className="flex items-center justify-end">
                  {isActiveClaim ? (
                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      onClick={() => setHandoverTarget(d)}
                    >
                      Confirm Pickup
                    </Button>
                  ) : isDone ? (
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Completed
                    </span>
                  ) : (
                    <Link
                      to="/donor/donations"
                      className="text-xs font-semibold text-[#166534] hover:underline dark:text-emerald-400"
                    >
                      Manage →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
          {filteredDonations.length === 0 && (
            <p className="px-4 py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
              No donations yet. Click <strong>Add New Donation</strong> above to publish surplus food.
            </p>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200/80 bg-stone-50/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
                <th className="px-5 py-3">Food Item</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/80">
              {filteredDonations.slice(0, 5).map((d) => {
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
                          className="h-9 w-9 shrink-0 rounded-lg bg-stone-100 object-cover"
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
                    <td className="px-4 py-3.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                      {d.quantity} {d.unit}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={d.status} size="sm" />
                      {d.claimedByOrg && isActiveClaim && (
                        <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                          by {d.claimedByOrg}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {isActiveClaim ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setHandoverTarget(d)}
                        >
                          Confirm Pickup
                        </Button>
                      ) : isDone ? (
                        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          Completed
                        </span>
                      ) : (
                        <Link
                          to="/donor/donations"
                          className="text-xs font-semibold text-zinc-700 hover:text-[#166534] dark:text-zinc-300"
                        >
                          Manage
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredDonations.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
                    No donations yet. Click <strong>Add New Donation</strong> above to publish surplus food.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Nearby Partner NGOs Map (Secondary) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
              Nearby Partner NGOs
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Active partner organizations near your pickup location
            </p>
          </div>
          <Link
            to="/donor/map"
            className="text-xs font-semibold text-[#166534] hover:underline dark:text-emerald-400"
          >
            Open Full Map →
          </Link>
        </div>
        <LiveFoodRescueMap
          compact
          hideFilters
          mode="donor"
          onMapClick={() => navigate('/donor/map')}
        />
      </section>

      <ReportsModal
        open={reportsOpen}
        onClose={() => setReportsOpen(false)}
        donations={myDonations}
        title="Donor Statistics & Report"
      />

      <HandoverOtpModal
        donation={handoverTarget}
        onClose={() => setHandoverTarget(null)}
        onVerify={confirmHandover}
      />
    </div>
  );
};
