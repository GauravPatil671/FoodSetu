import React, { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Package, Store } from 'lucide-react';
import type { FoodDonation } from '../../types';
import { ModalDialog } from '../ui/ModalDialog';
import { Button } from '../ui/Button';
import { formatDateTime } from '../../utils/formatters';

interface ClaimConfirmModalProps {
  donation: FoodDonation | null;
  onClose: () => void;
  onSubmit: (donationId: string, requestedQuantity: number, note?: string) => Promise<void>;
}

export const ClaimConfirmModal: React.FC<ClaimConfirmModalProps> = ({
  donation,
  onClose,
  onSubmit,
}) => {
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!donation) return null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await onSubmit(donation.id, donation.quantity, note);
    setSubmitting(false);
    setNote('');
    onClose();
  };

  return (
    <ModalDialog
      open={Boolean(donation)}
      onClose={onClose}
      title="Confirm Claim Request"
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Review the pickup details below. Your request will be sent to the donor for approval.
        </p>

        <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-start gap-2.5">
            <Package size={15} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
            <div>
              <p className="text-zinc-500 dark:text-zinc-400">Food &amp; Quantity</p>
              <p className="font-bold text-zinc-900 dark:text-zinc-100">
                {donation.foodName} ({donation.quantity} {donation.unit})
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Store size={15} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
            <div>
              <p className="text-zinc-500 dark:text-zinc-400">Donor</p>
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                {donation.donorName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin size={15} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
            <div>
              <p className="text-zinc-500 dark:text-zinc-400">Pickup Location</p>
              <p className="font-medium text-zinc-800 dark:text-zinc-200">
                {donation.pickupLocation}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar size={15} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="text-zinc-500 dark:text-zinc-400">Available Pickup Time</p>
              <p className="font-semibold text-amber-700 dark:text-amber-400">
                Collect by {formatDateTime(donation.collectionDeadline)}
              </p>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Pickup Note for Donor (optional)
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Our volunteer van can arrive in 30 minutes."
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-zinc-900 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <Button
            type="submit"
            variant="primary"
            className="flex-1"
            loading={submitting}
            leftIcon={<CheckCircle2 size={15} />}
          >
            Submit Claim Request
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
};
