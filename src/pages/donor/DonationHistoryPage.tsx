import React, { useMemo } from 'react';
import { CheckCircle2, PackagePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DonorDonationsView } from '../../components/donor/DonorDonationsView';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';

export const DonationHistoryPage: React.FC = () => {
  const { currentUser, donations, markCollected, cancelDonation } = useApp();

  const collectedDonations = useMemo(
    () =>
      currentUser
        ? donations.filter(
            (d) =>
              d.donorId === currentUser.id &&
              (d.status === 'Collected' || d.status === 'Completed')
          )
        : [],
    [donations, currentUser]
  );

  const totalUnitsShared = useMemo(
    () => collectedDonations.reduce((acc, item) => acc + item.quantity, 0),
    [collectedDonations]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            Donation History
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Archive of surplus food listings successfully collected by partner NGOs.
          </p>
        </div>
        <Link to="/donor/add">
          <Button variant="primary" leftIcon={<PackagePlus size={17} />}>
            Add New Donation
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Completed Pickups"
          value={collectedDonations.length}
          subtitle="Verified handovers completed"
          tone="sky"
          icon={<CheckCircle2 size={22} />}
        />
        <StatCard
          label="Total Units Redistributed"
          value={totalUnitsShared}
          subtitle="Combined meals, kg & boxes collected"
          tone="fresh"
          icon={<PackagePlus size={22} />}
        />
      </div>

      <DonorDonationsView
        donations={collectedDonations}
        title="Collected Donations Archive"
        subtitle="All completed surplus food handovers from your organization."
        defaultStatusFilter="Collected"
        hideStatusTabs
        onMarkCollected={markCollected}
        onCancelDonation={cancelDonation}
      />
    </div>
  );
};
