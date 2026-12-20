import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  MapPin,
  Phone,
  Plus,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export const MyClaimsPage: React.FC = () => {
  const { currentUser, donations, markCollected } = useApp();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Claimed' | 'Collected'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const allMyClaims = useMemo(() => {
    if (!currentUser) return [];
    return donations.filter((d) => d.claimedById === currentUser.id);
  }, [donations, currentUser]);

  const counts = useMemo(() => {
    const claimed = allMyClaims.filter((d) => d.status === 'Claimed').length;
    const collected = allMyClaims.filter((d) => d.status === 'Collected').length;
    return { total: allMyClaims.length, claimed, collected };
  }, [allMyClaims]);

  const filteredClaims = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMyClaims
      .filter((d) => statusFilter === 'All' || d.status === statusFilter)
      .filter((d) => {
        if (!q) return true;
        return (
          d.foodName.toLowerCase().includes(q) ||
          d.donorName.toLowerCase().includes(q) ||
          d.pickupLocation.toLowerCase().includes(q)
        );
      });
  }, [allMyClaims, statusFilter, searchQuery]);

  const handleMarkCollected = async (id: string) => {
    setBusyId(id);
    await markCollected(id);
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      {/* Pickup Timeline & Status Stepper */}
      <div className="rounded-2xl border border-stone-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[Manrope] text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Pickup Timeline &amp; Status
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Total: {counts.total} Batches
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-800 border border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/40">
              • {counts.claimed} Pending
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800 border border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/40">
              • {counts.collected} Collected
            </span>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto pb-1">
          <div className="grid min-w-[520px] grid-cols-5 gap-2 text-center">
          {[
            { label: 'Claimed', sub: 'Reserved', done: counts.total > 0, active: false },
            { label: 'Ready for Pickup', sub: `${counts.claimed} Active Batch`, done: false, active: counts.claimed > 0 },
            { label: 'En Route', sub: 'Dispatched', done: false, active: false },
            { label: 'Arrived', sub: 'Confirm Collection', done: false, active: false },
            { label: 'Completed', sub: `${counts.collected} Batches`, done: counts.collected > 0 && counts.claimed === 0, active: false },
          ].map((step, i) => (
            <div key={step.label} className="relative flex flex-col items-center">
              {i < 4 && (
                <div
                  className={`absolute left-1/2 top-3 h-0.5 w-full ${
                    step.done ? 'bg-amber-500' : 'bg-stone-200 dark:bg-zinc-800'
                  }`}
                />
              )}
              <div
                className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold ${
                  step.active
                    ? 'border-amber-500 bg-amber-500 text-white ring-4 ring-amber-500/20'
                    : step.done
                    ? 'border-amber-500 bg-white text-amber-600 dark:bg-zinc-900'
                    : 'border-stone-300 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900'
                }`}
              >
                {step.done ? <Check size={12} /> : null}
              </div>
              <p className="mt-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {step.label}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {step.sub}
              </p>
            </div>
          ))}
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            My Claims
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Track claimed donations, pickup deadlines, and confirm completed collections.
          </p>
        </div>
        <Link to="/ngo/browse">
          <Button variant="primary" leftIcon={<Plus size={16} />} className="bg-[#122D22] hover:bg-[#1B4131]">
            Browse More Food
          </Button>
        </Link>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter claims by status">
          {[
            { key: 'All' as const, count: counts.total },
            { key: 'Claimed' as const, count: counts.claimed },
            { key: 'Collected' as const, count: counts.collected },
          ].map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#122D22] text-white'
                    : 'border border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                <span>{tab.key}</span>
                <span
                  className={`inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                    active
                      ? 'bg-white text-[#122D22]'
                      : 'bg-stone-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search claims, donors, locations..."
            className="min-h-[38px] w-full rounded-lg border border-stone-200 bg-white pl-8 pr-3 text-xs text-zinc-800 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          />
        </div>
      </div>

      {/* Claims Cards Grid */}
      {filteredClaims.length === 0 ? (
        <EmptyState
          title="No claimed donations yet"
          description="Browse available surplus food listings from nearby donors and click Claim Batch to reserve a pickup."
          action={
            <Link to="/ngo/browse">
              <Button variant="primary" leftIcon={<Search size={16} />}>
                Find Food Donations
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredClaims.map((item) => {
            const isClaimed = item.status === 'Claimed';
            return (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-[#111513]"
              >
                <div className="flex items-center justify-between gap-2">
                  {isClaimed ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800 border border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/50">
                      <AlertTriangle size={11} />
                      By {formatDateTime(item.collectionDeadline)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/50">
                      <CheckCircle2 size={11} />
                      Collected
                    </span>
                  )}

                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {isClaimed ? 'Claimed' : formatDateTime(item.collectedAt)}
                  </span>
                </div>

                <h3 className="mt-3 font-[Manrope] text-base font-bold text-zinc-900 dark:text-zinc-100">
                  {item.foodName}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {item.donorName} • {item.donorOrgType}
                </p>

                <div className="mt-4 border-y border-stone-100 py-3.5 dark:border-zinc-800">
                  <p
                    className={`font-[Manrope] text-2xl font-extrabold ${
                      isClaimed
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {item.quantity} {item.unit}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {isClaimed
                      ? `Claimed ${formatDateTime(item.claimedAt)}`
                      : `Deadline was ${formatDateTime(item.collectionDeadline)}`}
                  </p>
                </div>

                <div className="mt-3.5 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <p className="flex items-start gap-2">
                    <MapPin size={13} className="mt-0.5 shrink-0 text-zinc-400" />
                    <span className="line-clamp-1">{item.pickupLocation}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone size={13} className="shrink-0 text-zinc-400" />
                    <span>{item.donorPhone}</span>
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-5">
                  {isClaimed ? (
                    <Button
                      variant="primary"
                      size="sm"
                      loading={busyId === item.id}
                      onClick={() => handleMarkCollected(item.id)}
                      leftIcon={<Check size={14} />}
                      className="flex-1 bg-[#122D22] hover:bg-[#1B4131]"
                    >
                      Mark Collected
                    </Button>
                  ) : (
                    <span className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-stone-100 px-3 text-xs font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      <Check size={13} />
                      Collected
                    </span>
                  )}

                  <Link
                    to={`/ngo/donations/${item.id}`}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-3 text-xs font-semibold text-zinc-800 transition-colors hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <span>{isClaimed ? 'View Full Details' : 'Receipt & Details'}</span>
                    <ArrowUpRight size={13} />
                  </Link>

                  {isClaimed && (
                    <Link
                      to="/ngo/map"
                      title="Open on Live Rescue Map"
                      className="inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-600 transition-colors hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      <MapPin size={14} />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
