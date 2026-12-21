import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import type { FoodDonation } from '../../types';
import { ModalDialog } from '../ui/ModalDialog';
import { Button } from '../ui/Button';

interface HandoverOtpModalProps {
  donation: FoodDonation | null;
  onClose: () => void;
  onVerify: (donationId: string, otp: string) => Promise<boolean>;
}

export const HandoverOtpModal: React.FC<HandoverOtpModalProps> = ({
  donation,
  onClose,
  onVerify,
}) => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [lastId, setLastId] = useState<string | null>(null);
  if (donation && donation.id !== lastId) {
    setLastId(donation.id);
    setOtp('');
    setError('');
  }

  if (!donation) return null;

  const requiresOtp = Boolean(donation.pickupOtp);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (requiresOtp && !/^\d{4}$/.test(otp.trim())) {
      setError('Enter the 4-digit pickup OTP shared by the NGO volunteer.');
      return;
    }
    setBusy(true);
    const ok = await onVerify(donation.id, otp.trim());
    setBusy(false);
    if (ok) {
      onClose();
    } else {
      setError('Incorrect 4-digit pickup OTP. Please verify with the NGO.');
    }
  };

  return (
    <ModalDialog
      open={Boolean(donation)}
      onClose={onClose}
      title="Confirm Pickup Handover"
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {donation.foodName} ({donation.quantity} {donation.unit})
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Claimed by: <strong>{donation.claimedByOrg ?? 'Partner NGO'}</strong>
          </p>
        </div>

        {requiresOtp ? (
          <div>
            <label
              htmlFor="pickup-otp-input"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              <KeyRound size={14} className="text-[#166534] dark:text-emerald-400" />
              4-Digit Pickup OTP from NGO
            </label>
            <input
              id="pickup-otp-input"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="e.g. 4829"
              autoFocus
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-center font-mono text-2xl font-extrabold tracking-[0.45em] text-zinc-900 focus:border-[#166534] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Ask the NGO volunteer for the 4-digit code shown on their My Claims page.
            </p>
          </div>
        ) : (
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Confirm that this donation has been physically handed over to{' '}
            <strong>{donation.claimedByOrg ?? 'the NGO'}</strong>.
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={busy}>
            Verify &amp; Complete Handover
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
};
