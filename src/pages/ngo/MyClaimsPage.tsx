import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Eye, MapPin, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export const MyClaimsPage: React.FC = () => {
  const { currentUser, donations, markCollected } = useApp();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Claimed' | 'Collected'>('All');
  const [busyId, setBusyId] = useState<string | null>(null);

  const myClaims = useMemo(() => {
    if (!currentUser) return [];
    return donations
      .filter((d) => d.claimedById === currentUser.id)
      .filter((d) => statusFilter === 'All' || d.status === statusFilter);
  }, [donations, currentUser, statusFilter]);

  const handleMarkCollected = async (id: string) => {
    setBusyId(id);
    await markCollected(id);
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820]">
            My Claims
          </h1>
          <p className="mt-1 text-sm text-[#202820]/65">
            Track claimed donations, pickup deadlines, and confirm completed collections.
          </p>
        </div>
        <Link to="/ngo/browse">
          <Button variant="primary" leftIcon={<Search size={17} />}>
            Browse More Food
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter claims by status">
        {(['All', 'Claimed', 'Collected'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            aria-pressed={statusFilter === tab}
            className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === tab
                ? 'bg-[#176B45] text-white'
                : 'bg-white text-[#202820]/75 ring-1 ring-[#202820]/10 hover:bg-[#176B45]/8'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {myClaims.length === 0 ? (
        <EmptyState
          title="No claimed donations yet"
          description="Browse available surplus food listings from nearby donors and click Claim Donation to reserve a pickup."
          action={
            <Link to="/ngo/browse">
              <Button variant="primary" leftIcon={<Search size={16} />}>
                Find Food Donations
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#202820]/8 sm:p-6">
          {/* Desktop Table */}
          <div
            tabIndex={0}
            role="region"
            aria-label="My claimed donations"
            className="table-scroll-container hidden md:block"
          >
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <caption className="visually-hidden">Claimed food donations</caption>
              <thead>
                <tr className="border-b border-[#202820]/10 text-xs font-semibold uppercase tracking-wider text-[#202820]/55">
                  <th scope="col" className="pb-3 pr-4">Food Name</th>
                  <th scope="col" className="pb-3 pr-4">Donor Organization</th>
                  <th scope="col" className="pb-3 pr-4">Quantity</th>
                  <th scope="col" className="pb-3 pr-4">Pickup Location</th>
                  <th scope="col" className="pb-3 pr-4">Claim Date</th>
                  <th scope="col" className="pb-3 pr-4">Collection Deadline</th>
                  <th scope="col" className="pb-3 pr-4">Status</th>
                  <th scope="col" className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#202820]/8">
                {myClaims.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAF7]/70">
                    <td className="py-4 pr-4 font-semibold text-[#202820]">
                      <Link
                        to={`/ngo/donations/${item.id}`}
                        className="hover:text-[#176B45] hover:underline"
                      >
                        {item.foodName}
                      </Link>
                    </td>
                    <td className="py-4 pr-4 text-[#202820]/80">{item.donorName}</td>
                    <td className="whitespace-nowrap py-4 pr-4 font-medium">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-4 pr-4 text-xs text-[#202820]/70 max-w-[200px]">
                      <span className="line-clamp-2">{item.pickupLocation}</span>
                    </td>
                    <td className="whitespace-nowrap py-4 pr-4 text-xs text-[#202820]/70">
                      {formatDateTime(item.claimedAt)}
                    </td>
                    <td className="whitespace-nowrap py-4 pr-4 text-xs font-medium text-[#b76c14]">
                      {formatDateTime(item.collectionDeadline)}
                    </td>
                    <td className="whitespace-nowrap py-4 pr-4">
                      <StatusBadge status={item.status} size="sm" />
                    </td>
                    <td className="whitespace-nowrap py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/ngo/donations/${item.id}`}
                          aria-label={`View details for ${item.foodName}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#202820]/12 text-[#202820]/70 hover:bg-[#F8FAF7] hover:text-[#176B45]"
                        >
                          <Eye size={16} />
                        </Link>
                        {item.status === 'Claimed' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={busyId === item.id}
                            onClick={() => handleMarkCollected(item.id)}
                            leftIcon={<CheckCircle2 size={14} />}
                          >
                            Mark Collected
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-4 md:hidden">
            {myClaims.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#202820]/10 bg-[#F8FAF7]/60 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#176B45]">{item.donorName}</p>
                    <h3 className="mt-0.5 font-[Manrope] text-base font-bold text-[#202820]">
                      {item.foodName}
                    </h3>
                  </div>
                  <StatusBadge status={item.status} size="sm" />
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-[#202820]/75">
                  <p className="font-semibold text-[#202820]">
                    Quantity: {item.quantity} {item.unit}
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin size={14} className="mt-0.5 shrink-0 text-[#4CAF78]" />
                    <span>{item.pickupLocation}</span>
                  </p>
                  <p>Claimed: {formatDateTime(item.claimedAt)}</p>
                  <p className="flex items-center gap-1.5 font-medium text-[#b76c14]">
                    <Calendar size={14} />
                    <span>Collect by {formatDateTime(item.collectionDeadline)}</span>
                  </p>
                </div>
                <div className="mt-4 flex gap-2">
                  <Link to={`/ngo/donations/${item.id}`} className="flex-1">
                    <Button variant="outline" size="sm" fullWidth>
                      View Details
                    </Button>
                  </Link>
                  {item.status === 'Claimed' && (
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      loading={busyId === item.id}
                      onClick={() => handleMarkCollected(item.id)}
                    >
                      Mark Collected
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
