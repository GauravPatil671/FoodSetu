import React, { useMemo } from 'react';
import { Search, Sparkles, Users, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';
import { PageHeader } from '../../components/ui/PageHeader';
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
      <PageHeader
        title={isDonor ? 'Nearby Partner NGOs' : 'Live Food Rescue Map'}
        subtitle={
          isDonor
            ? 'Locate active NGOs near your kitchen ready to collect surplus food.'
            : 'Explore nearby restaurants, hotels, and canteens with surplus food ready for pickup.'
        }
        actions={
          <>
            <div className="flex items-center gap-3 rounded-lg border border-stone-200/80 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-[#111513] dark:text-zinc-300">
              <span className="flex items-center gap-1.5">
                {isDonor ? (
                  <Users size={14} className="text-[#166534] dark:text-emerald-400" />
                ) : (
                  <Sparkles size={14} className="text-[#166534] dark:text-emerald-400" />
                )}
                <strong>{summary.primaryCount}</strong> {summary.primaryLabel}
              </span>
              <span className="text-stone-300 dark:text-zinc-700">|</span>
              <span className="flex items-center gap-1.5">
                <Utensils size={14} className="text-[#166534] dark:text-emerald-400" />
                <strong>{summary.secondaryCount}</strong> {summary.secondaryLabel}
              </span>
              <span className="text-stone-300 dark:text-zinc-700">|</span>
              <span>
                Nearest: <strong>{summary.nearestLabel}</strong>
              </span>
            </div>
            <Link to={isDonor ? '/donor/donations' : '/ngo/browse'}>
              <Button variant="outline" size="sm" leftIcon={<Search size={15} />}>
                {isDonor ? 'My Donations' : 'List View'}
              </Button>
            </Link>
          </>
        }
      />

      <LiveFoodRescueMap mode={isDonor ? 'donor' : 'ngo'} />
    </div>
  );
};
