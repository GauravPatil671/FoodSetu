import React from 'react';
import { useApp } from '../../context/AppContext';
import { BrowseDonationsSection } from '../../components/ngo/BrowseDonationsSection';

export const BrowseDonationsPage: React.FC = () => {
  const { donations } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
          Browse Surplus Donations
        </h1>
        <p className="mt-1 text-sm text-[#202820]/65">
          Explore food listings from partner restaurants, hotels, bakeries, and canteens.
        </p>
      </div>

      <BrowseDonationsSection
        donations={donations}
        title="Live Food Listings"
        subtitle="Click View Details on any listing to inspect donor info and claim the batch."
        includeAllStatusesToggle
      />
    </div>
  );
};
