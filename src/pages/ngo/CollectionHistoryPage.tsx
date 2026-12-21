import React, { useMemo } from 'react';
import { CheckCircle2, PackageCheck, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DonationCard } from '../../components/ui/DonationCard';
import { EmptyState } from '../../components/ui/EmptyState';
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            Collection History
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Completed surplus food pickups collected by {currentUser?.organizationName}.
          </p>
        </div>
        <Link to="/ngo/browse">
          <Button variant="primary" leftIcon={<Search size={17} />}>
            Find More Donations
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] p-5 text-white shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-amber-300">
              <CheckCircle2 size={20} />
            </span>
            <p className="text-xs font-semibold text-emerald-100/90">
              Completed Collections
            </p>
          </div>
          <p className="mt-2.5 font-[Manrope] text-3xl font-bold tracking-tight text-white">
            {collectedList.length}
          </p>
          <p className="mt-0.5 text-xs text-emerald-100/80">
            Verified pickups finished
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] p-5 text-white shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-amber-300">
              <PackageCheck size={20} />
            </span>
            <p className="text-xs font-semibold text-emerald-100/90">
              Total Food Units Collected
            </p>
          </div>
          <p className="mt-2.5 font-[Manrope] text-3xl font-bold tracking-tight text-white">
            {totalUnits}
          </p>
          <p className="mt-0.5 text-xs text-emerald-100/80">
            Meals, kg &amp; boxes distributed
          </p>
        </div>
      </div>

      {collectedList.length === 0 ? (
        <EmptyState
          title="No completed collections yet"
          description="Once you claim a donation and mark it as collected, it will appear in your organization's collection archive."
          action={
            <Link to="/ngo/claims">
              <Button variant="outline">View Pending Claims</Button>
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
                <div className="flex items-center justify-between gap-2 rounded-xl bg-sky-50 px-3.5 py-2.5 text-xs font-medium text-sky-900">
                  <span>Collected {formatDateTime(item.collectedAt)}</span>
                  <Link
                    to={`/ngo/donations/${item.id}`}
                    className="font-bold text-[#176B45] hover:underline"
                  >
                    Details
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
