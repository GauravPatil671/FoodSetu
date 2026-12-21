import React, { useMemo } from 'react';
import { CheckCircle2, PackagePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DonorDonationsView } from '../../components/donor/DonorDonationsView';
import { PageHeader } from '../../components/ui/PageHeader';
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
      <PageHeader
        title="Donation History"
        subtitle="Archive of surplus food listings successfully collected by partner NGOs."
        actions={
          <Link to="/donor/add">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<PackagePlus size={18} />}
              className="bg-[#166534] hover:bg-[#14532D]"
            >
              Add New Donation
            </Button>
          </Link>
        }
      />

      {/* Compact Archive Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-white px-4 py-3.5 dark:border-zinc-800 dark:bg-[#111513]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400">
              <CheckCircle2 size={16} />
            </span>
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Completed Pickups
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {collectedDonations.length}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-white px-4 py-3.5 dark:border-zinc-800 dark:bg-[#111513]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-400">
              <PackagePlus size={16} />
            </span>
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Total Units Redistributed
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {totalUnitsShared}
          </span>
        </div>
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
