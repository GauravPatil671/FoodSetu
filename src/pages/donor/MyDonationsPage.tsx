import React, { useMemo } from 'react';
import { Check, PackagePlus, Phone, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { DonorDonationsView } from '../../components/donor/DonorDonationsView';

export const MyDonationsPage: React.FC = () => {
  const {
    currentUser,
    donations,
    claimRequests,
    acceptClaimRequest,
    rejectClaimRequest,
    markCollected,
    cancelDonation,
    updateDonation,
  } = useApp();

  const myDonations = useMemo(
    () => (currentUser ? donations.filter((d) => d.donorId === currentUser.id) : []),
    [donations, currentUser]
  );

  const pendingRequests = useMemo(() => {
    const myDonationIds = new Set(myDonations.map((d) => d.id));
    return claimRequests.filter(
      (r) => myDonationIds.has(r.donationId) && r.status === 'Pending'
    );
  }, [claimRequests, myDonations]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            My Donations
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Track active surplus food postings, incoming NGO requests, and pickup deadlines.
          </p>
        </div>
        <Link to="/donor/add">
          <Button variant="primary" leftIcon={<PackagePlus size={17} />}>
            Add New Donation
          </Button>
        </Link>
      </div>

      {/* Dedicated Pending Claim Requests Section */}
      <section className="space-y-3 rounded-xl border border-stone-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
              Pending Claim Requests ({pendingRequests.length})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Approve or decline NGO requests for your posted donations.
            </p>
          </div>
          {pendingRequests.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 dark:bg-red-950/50 dark:text-red-300">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Action Required
            </span>
          )}
        </div>

        {pendingRequests.length === 0 ? (
          <p className="rounded-lg bg-stone-50 px-4 py-3 text-xs text-zinc-500 dark:bg-zinc-900/60 dark:text-zinc-400">
            No pending NGO claim requests right now.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {pendingRequests.map((req) => {
              const target = myDonations.find((d) => d.id === req.donationId);
              return (
                <div
                  key={req.id}
                  className="rounded-xl border border-amber-200/90 bg-stone-50/50 p-4 dark:border-amber-800/40 dark:bg-zinc-900/40"
                >
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300">
                    Pending Approval
                  </span>
                  <h3 className="mt-2 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {req.ngoName}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Requesting: <strong>{req.requestedQuantity} {target?.unit ?? 'units'}</strong> of {target?.foodName ?? 'Food'}
                  </p>

                  <div className="mt-3 space-y-1 rounded-lg bg-white p-3 text-xs text-zinc-700 border border-stone-200/70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                    <p className="flex items-center gap-1.5">
                      <Phone size={12} className="text-[#166534] dark:text-emerald-400" />
                      <span>{req.ngoPhone} • {req.ngoEmail}</span>
                    </p>
                    <p className="text-zinc-500 dark:text-zinc-400">{req.ngoLocation}</p>
                    {req.note && (
                      <p className="pt-1 italic text-zinc-600 dark:text-zinc-400">
                        "{req.note}"
                      </p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      leftIcon={<Check size={14} />}
                      onClick={() => acceptClaimRequest(req.id)}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-red-600 hover:bg-red-50 dark:text-red-400"
                      leftIcon={<X size={14} />}
                      onClick={() => rejectClaimRequest(req.id)}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <DonorDonationsView
        donations={myDonations}
        title="All Posted Donations"
        subtitle={`${myDonations.length} total listing${myDonations.length === 1 ? '' : 's'}`}
        onMarkCollected={markCollected}
        onCancelDonation={cancelDonation}
        onUpdateDonation={updateDonation}
      />
    </div>
  );
};
