import React, { useMemo } from 'react';
import { MapPin, Search, Sparkles, Users, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';
import { Button } from '../../components/ui/Button';

export const LiveRescueMapPage: React.FC = () => {
  const { donations, currentUser, partnerNgos } = useApp();
  const isDonor = currentUser?.accountType === 'donor';

  const summary = useMemo(() => {
    if (isDonor) {
      const totalCapacity = partnerNgos.reduce((acc, n) => acc + n.capacityMeals, 0);
      const nearest = partnerNgos.length
        ? Math.min(...partnerNgos.map((n) => n.distanceKm))
        : null;
      return {
        primaryCount: partnerNgos.length,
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
  }, [donations, isDonor, partnerNgos]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] p-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <MapPin size={19} className="text-amber-300" />
            <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-white">
              {isDonor ? 'Nearby Partner NGOs Map' : 'Live Food Rescue Map'}
            </h1>
          </div>
          <p className="mt-1 text-sm text-emerald-100/85">
            {isDonor
              ? 'Locate active NGOs near your kitchen ready to collect surplus food.'
              : 'Explore nearby restaurants, hotels, and canteens with surplus food ready for immediate pickup.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-xs">
            <span className="flex items-center gap-1">
              {isDonor ? (
                <Users size={14} className="text-amber-300" />
              ) : (
                <Sparkles size={14} className="text-amber-300" />
              )}
              <strong>{summary.primaryCount}</strong> {summary.primaryLabel}
            </span>
            <span className="text-white/30">|</span>
            <span className="flex items-center gap-1">
              <Utensils size={14} className="text-amber-300" />
              <strong>{summary.secondaryCount}</strong> {summary.secondaryLabel}
            </span>
            <span className="text-white/30">|</span>
            <span>
              Nearest: <strong>{summary.nearestLabel}</strong>
            </span>
          </div>
          <Link to={isDonor ? '/donor/donations' : '/ngo/browse'}>
            <Button
              variant="outline"
              leftIcon={<Search size={15} />}
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 dark:border-white/25 dark:bg-white/10 dark:text-white"
            >
              {isDonor ? 'My Donations' : 'List View'}
            </Button>
          </Link>
        </div>
      </div>

      <LiveFoodRescueMap mode={isDonor ? 'donor' : 'ngo'} />
    </div>
  );
};
