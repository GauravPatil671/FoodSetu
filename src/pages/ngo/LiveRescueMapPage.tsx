import React, { useMemo } from 'react';
import { MapPin, Search, Sparkles, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { LiveFoodRescueMap } from '../../components/ngo/LiveFoodRescueMap';
import { Button } from '../../components/ui/Button';

export const LiveRescueMapPage: React.FC = () => {
  const { donations } = useApp();

  const summary = useMemo(() => {
    const available = donations.filter((d) => d.status === 'Available');
    const totalUnits = available.reduce((acc, d) => acc + d.quantity, 0);
    const nearest = available.length
      ? Math.min(...available.map((d) => d.distanceKm))
      : null;

    return {
      availableCount: available.length,
      totalUnits,
      nearestLabel:
        nearest === null
          ? '—'
          : nearest < 1
          ? `${Math.round(nearest * 1000)} m`
          : `${nearest.toFixed(1)} km`,
    };
  }, [donations]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <MapPin size={20} className="text-[#2E7D32]" />
            <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
              Live Food Rescue Map
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#202820]/65">
            Explore nearby restaurants, hotels, and canteens with surplus food
            ready for immediate pickup.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] px-3.5 py-2 text-xs font-medium text-[#202820]/80 ring-1 ring-[#202820]/8">
            <span className="flex items-center gap-1">
              <Sparkles size={14} className="text-[#2E7D32]" />
              <strong>{summary.availableCount}</strong> active donors
            </span>
            <span className="text-[#202820]/25">|</span>
            <span className="flex items-center gap-1">
              <Utensils size={14} className="text-[#2E7D32]" />
              <strong>{summary.totalUnits}</strong> units
            </span>
            <span className="text-[#202820]/25">|</span>
            <span>
              Nearest: <strong>{summary.nearestLabel}</strong>
            </span>
          </div>
          <Link to="/ngo/browse">
            <Button variant="outline" leftIcon={<Search size={16} />}>
              List View
            </Button>
          </Link>
        </div>
      </div>

      <LiveFoodRescueMap />
    </div>
  );
};
