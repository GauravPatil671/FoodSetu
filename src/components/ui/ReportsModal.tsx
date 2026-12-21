import React, { useMemo } from 'react';
import { BarChart3, Download } from 'lucide-react';
import type { FoodDonation } from '../../types';
import { ModalDialog } from './ModalDialog';
import { Button } from './Button';

interface ReportsModalProps {
  open: boolean;
  onClose: () => void;
  donations: FoodDonation[];
  title?: string;
}

export const ReportsModal: React.FC<ReportsModalProps> = ({
  open,
  onClose,
  donations,
  title = 'Donation & Collection Statistics',
}) => {
  const stats = useMemo(() => {
    const total = donations.length;
    const available = donations.filter((d) => d.status === 'Available').length;
    const reserved = donations.filter(
      (d) => d.status === 'Reserved' || d.status === 'Claimed' || d.status === 'Picked Up'
    ).length;
    const completed = donations.filter(
      (d) => d.status === 'Completed' || d.status === 'Collected'
    ).length;
    const totalUnits = donations.reduce((sum, d) => sum + d.quantity, 0);
    const completedUnits = donations
      .filter((d) => d.status === 'Completed' || d.status === 'Collected')
      .reduce((sum, d) => sum + d.quantity, 0);
    return { total, available, reserved, completed, totalUnits, completedUnits };
  }, [donations]);

  const handleDownloadCsv = () => {
    const headers = [
      'ID',
      'Food Name',
      'Category',
      'Quantity',
      'Unit',
      'Donor',
      'City Area',
      'Status',
      'Deadline',
    ];
    const rows = donations.map((d) => [
      d.id,
      `"${d.foodName.replace(/"/g, '""')}"`,
      d.category,
      String(d.quantity),
      d.unit,
      `"${d.donorName.replace(/"/g, '""')}"`,
      `"${d.cityArea.replace(/"/g, '""')}"`,
      d.status,
      d.collectionDeadline,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foodsetu-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ModalDialog open={open} onClose={onClose} title={title}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-[11px] font-semibold text-zinc-500">Total Listings</p>
            <p className="mt-1 font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-100">
              {stats.total}
            </p>
            <p className="text-[11px] text-zinc-500">{stats.totalUnits} total units</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-800/50 dark:bg-emerald-950/40">
            <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
              Completed / Collected
            </p>
            <p className="mt-1 font-[Manrope] text-xl font-bold text-emerald-900 dark:text-emerald-200">
              {stats.completed}
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
              {stats.completedUnits} units rescued
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-[11px] font-semibold text-zinc-500">Available Now</p>
            <p className="mt-1 font-[Manrope] text-xl font-bold text-zinc-900 dark:text-zinc-100">
              {stats.available}
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-800/50 dark:bg-amber-950/40">
            <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              Active / Reserved
            </p>
            <p className="mt-1 font-[Manrope] text-xl font-bold text-amber-900 dark:text-amber-200">
              {stats.reserved}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-2">
          <Button
            variant="primary"
            className="flex-1"
            leftIcon={<Download size={15} />}
            onClick={handleDownloadCsv}
          >
            Download CSV Report
          </Button>
          <Button
            variant="outline"
            leftIcon={<BarChart3 size={15} />}
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
};
