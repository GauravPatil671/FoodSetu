import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  PackageCheck,
  PackagePlus,
  Search,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';
import { ReportsModal } from '../../components/ui/ReportsModal';

export const DonorOverviewPage: React.FC = () => {
  const {
    currentUser,
    donations,
    confirmHandover,
  } = useApp();
  const navigate = useNavigate();
  const [reportsOpen, setReportsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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
    const total = myDonations.length;
    const available = myDonations.filter((d) => d.status === 'Available').length;
    const claimed = myDonations.filter((d) => d.status === 'Claimed' || d.status === 'Reserved' || d.status === 'Picked Up').length;
    const collected = myDonations.filter((d) => d.status === 'Collected' || d.status === 'Completed').length;
    return { total, available, claimed, collected };
  }, [myDonations]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Donor Overview
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Welcome back, <span className="font-semibold text-zinc-900 dark:text-zinc-100">{currentUser?.organizationName}</span>.
            Manage your surplus food listings and track collections.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            leftIcon={<BarChart3 size={16} />}
            onClick={() => setReportsOpen(true)}
          >
            Reports &amp; Stats
          </Button>
          <Link to="/donor/add" className="shrink-0">
            <Button variant="primary" leftIcon={<PackagePlus size={16} />} className="bg-[#122D22] hover:bg-[#1B4131]">
              Add New Donation
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Total Donations"
          value={stats.total}
          subtitle="All time listings"
          tone="forest"
          icon={<PackageCheck size={18} />}
        />
        <StatCard
          label="Available"
          value={stats.available}
          subtitle="Open for NGO claim"
          badge="Open for NGO claim"
          tone="fresh"
          icon={<Sparkles size={18} />}
        />
        <StatCard
          label="Claimed"
          value={stats.claimed}
          subtitle="Awaiting NGO pickup"
          badge="Awaiting NGO pickup"
          tone="orange"
          icon={<Clock size={18} />}
        />
        <StatCard
          label="Collected"
          value={stats.collected}
          subtitle="Handed over"
          badge="Handed over"
          tone="sky"
          icon={<CheckCircle2 size={18} />}
        />
      </div>

      {/* Live Partner NGOs Map */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Nearby Partner NGOs Map
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Locate active NGOs near your kitchen or expand for full-screen view.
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

      {/* Recent Donations Table */}
      <section className="overflow-hidden rounded-xl border border-stone-200/90 bg-white dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 bg-[#122D22] px-5 py-4 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="font-[Manrope] text-base font-bold text-white">
              Recent Donations
            </h2>
            <p className="text-xs text-emerald-100/80">
              Filter by status or search listed surplus food items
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

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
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
                          onClick={() => confirmHandover(d.id)}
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

      <ReportsModal
        open={reportsOpen}
        onClose={() => setReportsOpen(false)}
        donations={myDonations}
        title="Donor Statistics & Report"
      />
    </div>
  );
};
