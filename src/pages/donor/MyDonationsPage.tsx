import React, { useMemo } from 'react';
import { PackagePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { DonorDonationsView } from '../../components/donor/DonorDonationsView';

export const MyDonationsPage: React.FC = () => {
  const { currentUser, donations, markCollected, cancelDonation } = useApp();

  const myDonations = useMemo(
    () => (currentUser ? donations.filter((d) => d.donorId === currentUser.id) : []),
    [donations, currentUser]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            My Donations
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Track active surplus food postings, NGO claims, and pickup deadlines.
          </p>
        </div>
        <Link to="/donor/add">
          <Button variant="primary" leftIcon={<PackagePlus size={17} />}>
            Add New Donation
          </Button>
        </Link>
      </div>

      <DonorDonationsView
        donations={myDonations}
        title="All Posted Donations"
        subtitle={`${myDonations.length} total listing${myDonations.length === 1 ? '' : 's'}`}
        onMarkCollected={markCollected}
        onCancelDonation={cancelDonation}
      />
    </div>
  );
};
