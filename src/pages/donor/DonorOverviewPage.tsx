import React, { useMemo } from 'react';
import { CheckCircle2, Clock, PackageCheck, PackagePlus, Sparkles } from 'lucide-react';
<<<<<<< HEAD
import { Link, useNavigate } from 'react-router-dom';
=======
import { Link } from 'react-router-dom';
>>>>>>> origin/main
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { DonorDonationsView } from '../../components/donor/DonorDonationsView';
<<<<<<< HEAD
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';

export const DonorOverviewPage: React.FC = () => {
  const { currentUser, donations, markCollected, cancelDonation } = useApp();
  const navigate = useNavigate();
=======

export const DonorOverviewPage: React.FC = () => {
  const { currentUser, donations, markCollected, cancelDonation } = useApp();
>>>>>>> origin/main

  const myDonations = useMemo(() => {
    if (!currentUser) return [];
    const own = donations.filter((d) => d.donorId === currentUser.id);
    // If a newly registered donor hasn't added donations yet, keep own list clean (empty or their newly added items)
    return own;
  }, [donations, currentUser]);

  const stats = useMemo(() => {
    const total = myDonations.length;
    const available = myDonations.filter((d) => d.status === 'Available').length;
    const claimed = myDonations.filter((d) => d.status === 'Claimed').length;
    const collected = myDonations.filter((d) => d.status === 'Collected').length;
    return { total, available, claimed, collected };
  }, [myDonations]);

  return (
    <div className="space-y-7">
<<<<<<< HEAD
      {/* Live Partner NGOs Map (Top) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-lg font-bold text-[#202820]">
              Nearby Partner NGOs Map
            </h2>
            <p className="text-xs text-[#202820]/65">
              See active NGOs near your kitchen, or click the map to open full view.
            </p>
          </div>
          <Link
            to="/donor/map"
            className="text-xs font-semibold text-[#2E7D32] hover:underline"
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

=======
>>>>>>> origin/main
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            Donor Overview
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Welcome, <span className="font-semibold text-[#202820]">{currentUser?.organizationName}</span>.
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
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Donations"
          value={stats.total}
          subtitle="All listings created"
          tone="forest"
          icon={<PackageCheck size={22} />}
        />
        <StatCard
          label="Available Donations"
          value={stats.available}
          subtitle="Open for NGO claim"
          tone="fresh"
          icon={<Sparkles size={22} />}
        />
        <StatCard
          label="Claimed Donations"
          value={stats.claimed}
          subtitle="Awaiting NGO pickup"
          tone="orange"
          icon={<Clock size={22} />}
        />
        <StatCard
          label="Collected Donations"
          value={stats.collected}
          subtitle="Successfully handed over"
          tone="sky"
          icon={<CheckCircle2 size={22} />}
        />
      </div>

      {/* Recent Donations */}
      <DonorDonationsView
        donations={myDonations}
        title="Recent Donations"
        subtitle="Filter by status or search your listed surplus food items."
        onMarkCollected={markCollected}
        onCancelDonation={cancelDonation}
      />
    </div>
  );
};
