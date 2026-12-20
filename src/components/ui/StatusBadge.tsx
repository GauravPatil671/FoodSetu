import React from 'react';
import { AlertCircle, CheckCircle2, Clock, Sparkles, Truck, XCircle } from 'lucide-react';
import type { DonationStatus } from '../../types';

interface StatusBadgeProps {
  status: DonationStatus;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<
  DonationStatus,
  { bg: string; text: string; border: string; icon: React.ReactNode }
> = {
  Available: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    icon: <Sparkles size={13} aria-hidden="true" />,
  },
  Pending: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: <Clock size={13} aria-hidden="true" />,
  },
  Reserved: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-900',
    border: 'border-emerald-300',
    icon: <CheckCircle2 size={13} aria-hidden="true" />,
  },
  'Picked Up': {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    icon: <Truck size={13} aria-hidden="true" />,
  },
  Completed: {
    bg: 'bg-sky-50',
    text: 'text-sky-900',
    border: 'border-sky-300',
    icon: <CheckCircle2 size={13} aria-hidden="true" />,
  },
  Rejected: {
    bg: 'bg-red-50',
    text: 'text-red-800',
    border: 'border-red-200',
    icon: <XCircle size={13} aria-hidden="true" />,
  },
  Expired: {
    bg: 'bg-zinc-100',
    text: 'text-zinc-700',
    border: 'border-zinc-300',
    icon: <AlertCircle size={13} aria-hidden="true" />,
  },
  Claimed: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: <Clock size={13} aria-hidden="true" />,
  },
  Collected: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    icon: <CheckCircle2 size={13} aria-hidden="true" />,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${style.bg} ${style.text} ${style.border} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      }`}
    >
      {style.icon}
      <span>{status}</span>
    </span>
  );
};
