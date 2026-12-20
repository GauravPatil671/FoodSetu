import React, { useMemo } from 'react';
import { MapPin, Search, Sparkles, Users, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { PARTNER_NGOS } from '../../data/mockData';
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';
import { Button } from '../../components/ui/Button';

export const LiveRescueMapPage: React.FC = () => {
  const { donations, currentUser } = useApp();
  const isDonor = currentUser?.accountType === 'donor';

  const summary = useMemo(() => {
    if (isDonor) {
      const totalCapacity = PARTNER_NGOS.reduce((acc, n) => acc + n.capacityMeals, 0);
      const nearest = PARTNER_NGOS.length
        ? Math.min(...PARTNER_NGOS.map((n) => n.distanceKm))
        : null;
      return {
        primaryCount: PARTNER_NGOS.length,
        primaryLabel: 'partner NGOs',
        secondaryCount: totalCapacity,
        secondaryLabel: 'meals capacity',
        nearestLabel:
          nearest === null
            ? '—'
            : nearest < 1
            ? `${Math.round(nearest * 1000)} m`
            : `${nearest.toFixed(1)} km`,
      };
    }

    const available = donations.filter((d) => d.status === 'Available');
    const totalUnits = available.reduce((acc, d) => acc + d.quantity, 0);
    const nearest = available.length
      ? Math.min(...available.map((d) => d.distanceKm))
      : null;

    return {
      primaryCount: available.length,
      primaryLabel: 'active donors',
      secondaryCount: totalUnits,
      secondaryLabel: 'units',
      nearestLabel:
        nearest === null
          ? '—'
          : nearest < 1
          ? `${Math.round(nearest * 1000)} m`
          : `${nearest.toFixed(1)} km`,
    };
  }, [donations, isDonor]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200/90 bg-white p-5 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-[#111513]">
        <div>
          <div className="flex items-center gap-2">
            <MapPin size={19} className="text-[#166534] dark:text-emerald-400" />
            <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {isDonor ? 'Nearby Partner NGOs Map' : 'Live Food Rescue Map'}
            </h1>
          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {isDonor
              ? 'Locate active NGOs near your kitchen ready to collect surplus food.'
              : 'Explore nearby restaurants, hotels, and canteens with surplus food ready for immediate pickup.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
            <span className="flex items-center gap-1">
              {isDonor ? (
                <Users size={14} className="text-[#166534] dark:text-emerald-400" />
              ) : (
                <Sparkles size={14} className="text-[#166534] dark:text-emerald-400" />
              )}
              <strong>{summary.primaryCount}</strong> {summary.primaryLabel}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <span className="flex items-center gap-1">
              <Utensils size={14} className="text-[#166534] dark:text-emerald-400" />
              <strong>{summary.secondaryCount}</strong> {summary.secondaryLabel}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <span>
              Nearest: <strong>{summary.nearestLabel}</strong>
            </span>
          </div>
          <Link to={isDonor ? '/donor/donations' : '/ngo/browse'}>
            <Button variant="outline" leftIcon={<Search size={15} />}>
              {isDonor ? 'My Donations' : 'List View'}
            </Button>
          </Link>
        </div>
      </div>

      <LiveFoodRescueMap mode={isDonor ? 'donor' : 'ngo'} />
    </div>
  );
};
