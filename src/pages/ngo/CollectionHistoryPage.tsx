import React, { useMemo } from 'react';
import { CheckCircle2, PackageCheck, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DonationCard } from '../../components/ui/DonationCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { formatDateTime } from '../../utils/formatters';

export const CollectionHistoryPage: React.FC = () => {
  const { currentUser, donations } = useApp();

  const collectedList = useMemo(() => {
    if (!currentUser) return [];
    return donations.filter(
      (d) =>
        d.claimedById === currentUser.id &&
        (d.status === 'Collected' || d.status === 'Completed')
    );
  }, [donations, currentUser]);

  const totalUnits = useMemo(
    () => collectedList.reduce((sum, d) => sum + d.quantity, 0),
    [collectedList]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collection History"
        subtitle={`Completed surplus food pickups collected by ${currentUser?.organizationName ?? 'your NGO'}.`}
        actions={
          <Link to="/ngo/browse">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Search size={17} />}
              className="bg-[#166534] hover:bg-[#14532D]"
            >
              Browse Food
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
              Completed Collections
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {collectedList.length}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-white px-4 py-3.5 dark:border-zinc-800 dark:bg-[#111513]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-400">
              <PackageCheck size={16} />
            </span>
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Total Food Units Collected
            </span>
          </div>
          <span className="font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {totalUnits}
          </span>
        </div>
      </div>

      {collectedList.length === 0 ? (
        <EmptyState
          title="No completed collections yet"
          description="Once you claim a donation and complete handover, it will appear in your organization's collection archive."
          action={
            <Link to="/ngo/claims">
              <Button variant="outline">View My Claims</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {collectedList.map((item) => (
            <DonationCard
              key={item.id}
              donation={item}
              actionSlot={
                <div className="flex items-center justify-between gap-2 rounded-xl bg-sky-50 px-3.5 py-2.5 text-xs font-medium text-sky-900 dark:bg-sky-950/40 dark:text-sky-300">
                  <span>Collected {formatDateTime(item.collectedAt)}</span>
                  <Link
                    to={`/ngo/donations/${item.id}`}
                    className="font-semibold text-[#166534] hover:underline dark:text-emerald-400"
                  >
                    View Details →
                  </Link>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
