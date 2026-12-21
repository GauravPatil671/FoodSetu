import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  PackageCheck,
  PackagePlus,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { DonorDonationsView } from '../../components/donor/DonorDonationsView';
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';

export const DonorOverviewPage: React.FC = () => {
  const {
    currentUser,
    donations,
    confirmHandover,
    submitFeedback,
    markCollected,
    cancelDonation,
    updateDonation,
  } = useApp();
  const navigate = useNavigate();
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});

  const myDonations = useMemo(() => {
    if (!currentUser) return [];
    return donations.filter((d) => d.donorId === currentUser.id);
  }, [donations, currentUser]);

  const acceptedDonations = useMemo(() => {
    return myDonations.filter(
      (d) => d.status === 'Reserved' || d.status === 'Picked Up' || d.status === 'Claimed'
    );
  }, [myDonations]);

  const completedDonations = useMemo(() => {
    return myDonations.filter(
      (d) => d.status === 'Completed' || d.status === 'Collected'
    );
  }, [myDonations]);

  const stats = useMemo(() => {
    const total = myDonations.length;
    const available = myDonations.filter((d) => d.status === 'Available').length;
    const claimed = myDonations.filter((d) => d.status === 'Claimed').length;
    const collected = myDonations.filter((d) => d.status === 'Collected').length;
    return { total, available, claimed, collected };
  }, [myDonations]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200/90 bg-white p-5 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-[#111513]">
        <div>
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Donor Overview
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Welcome, <span className="font-semibold text-zinc-900 dark:text-zinc-100">{currentUser?.organizationName}</span>.
            Manage your surplus food listings and track collections.
          </p>
        </div>
        <Link to="/donor/add" className="shrink-0">
          <Button variant="primary" size="lg" leftIcon={<PackagePlus size={18} />}>
            Add New Donation
          </Button>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Total Donations"
          value={stats.total}
          subtitle="All listings created"
          tone="forest"
          icon={<PackageCheck size={20} />}
        />
        <StatCard
          label="Available"
          value={stats.available}
          subtitle="Open for NGO claim"
          tone="fresh"
          icon={<Sparkles size={20} />}
        />
        <StatCard
          label="Claimed"
          value={stats.claimed}
          subtitle="Awaiting NGO pickup"
          tone="orange"
          icon={<Clock size={20} />}
        />
        <StatCard
          label="Collected"
          value={stats.collected}
          subtitle="Successfully handed over"
          tone="sky"
          icon={<CheckCircle2 size={20} />}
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
          mode="donor"
          onMapClick={() => navigate('/donor/map')}
        />
      </section>

      {/* Accepted / Reserved Donations */}
      {acceptedDonations.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-[Manrope] text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Accepted &amp; Active Pickups ({acceptedDonations.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {acceptedDonations.map((d) => (
              <div
                key={d.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-[#111513]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {d.status}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500">
                      {d.quantity} {d.unit}
                    </span>
                  </div>
                  <h3 className="mt-2 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {d.foodName}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Reserved for: <strong>{d.claimedByOrg ?? 'Partner NGO'}</strong>
                  </p>
                </div>
                <div className="mt-3 pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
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

      {/* Completed Donations + Feedback */}
      {completedDonations.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-[Manrope] text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Completed Donations ({completedDonations.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {completedDonations.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-stone-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-[#111513]"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 dark:bg-sky-950/50 dark:text-sky-300">
                    Completed
                  </span>
                  <span className="text-xs text-zinc-500">{d.quantity} {d.unit}</span>
                </div>
                <h3 className="mt-2 font-[Manrope] text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {d.foodName}
                </h3>
                {d.donorFeedback ? (
                  <p className="mt-2 rounded-lg bg-stone-50 p-2.5 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
                    Your feedback: "{d.donorFeedback}"
                  </p>
                ) : (
                  <div className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      value={feedbackDrafts[d.id] ?? ''}
                      onChange={(e) =>
                        setFeedbackDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))
                      }
                      placeholder="Leave pickup feedback..."
                      className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<MessageSquare size={13} />}
                      onClick={() => submitFeedback(d.id, 'donor', feedbackDrafts[d.id] ?? '')}
                    >
                      Send
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Donations */}
      <DonorDonationsView
        donations={myDonations}
        title="Recent Donations"
        subtitle="Filter by status or search your listed surplus food items."
        onMarkCollected={markCollected}
        onCancelDonation={cancelDonation}
        onUpdateDonation={updateDonation}
      />
    </div>
  );
};
