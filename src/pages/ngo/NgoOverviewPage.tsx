import React, { useMemo } from 'react';
import { CheckCircle2, ClipboardList, Clock, Search, Sparkles } from 'lucide-react';
<<<<<<< HEAD
import { Link, useNavigate } from 'react-router-dom';
=======
import { Link } from 'react-router-dom';
>>>>>>> origin/main
import { useApp } from '../../context/AppContext';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { BrowseDonationsSection } from '../../components/ngo/BrowseDonationsSection';
<<<<<<< HEAD
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';

export const NgoOverviewPage: React.FC = () => {
  const { currentUser, donations } = useApp();
  const navigate = useNavigate();
=======

export const NgoOverviewPage: React.FC = () => {
  const { currentUser, donations } = useApp();
>>>>>>> origin/main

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

  return (
    <div className="space-y-7">
<<<<<<< HEAD
      {/* Live Food Rescue Map (Top) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-lg font-bold text-[#202820]">
              Live Food Rescue Map
            </h2>
            <p className="text-xs text-[#202820]/65">
              Click any nearby donor pin to inspect, or click the map to open full view.
            </p>
          </div>
          <Link
            to="/ngo/map"
            className="text-xs font-semibold text-[#2E7D32] hover:underline"
          >
            Open Full Map →
          </Link>
        </div>
        <LiveFoodRescueMap compact onMapClick={() => navigate('/ngo/map')} />
      </section>

=======
>>>>>>> origin/main
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            NGO Overview
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Welcome, <span className="font-semibold text-[#202820]">{currentUser?.organizationName}</span>.
            Claim nearby surplus food donations before collection deadlines.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/ngo/claims">
            <Button variant="outline" leftIcon={<ClipboardList size={17} />}>
              My Claims ({stats.pendingCollections} Pending)
            </Button>
          </Link>
          <Link to="/ngo/browse">
            <Button variant="primary" leftIcon={<Search size={17} />}>
              Browse All
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Available Donations Nearby"
          value={stats.availableNearby}
          subtitle="Ready to claim now"
          tone="fresh"
          icon={<Sparkles size={22} />}
        />
        <StatCard
          label="Total Donations Claimed"
          value={stats.totalClaimed}
          subtitle="All claims by your NGO"
          tone="forest"
          icon={<ClipboardList size={22} />}
        />
        <StatCard
          label="Successful Collections"
          value={stats.successfulCollections}
          subtitle="Picked up & completed"
          tone="sky"
          icon={<CheckCircle2 size={22} />}
        />
        <StatCard
          label="Pending Collections"
          value={stats.pendingCollections}
          subtitle="Awaiting volunteer pickup"
          tone="orange"
          icon={<Clock size={22} />}
        />
      </div>

      {/* Available Food Donations Section */}
      <BrowseDonationsSection
        donations={donations}
        title="Available Food Donations"
        subtitle="Search, filter by location or category, and sort by newest or nearest."
      />
    </div>
  );
};
