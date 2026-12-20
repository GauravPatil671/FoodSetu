import React from 'react';
import { Calendar, Clock, MapPin, Package, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { FoodDonation } from '../../types';
import { StatusBadge } from './StatusBadge';
import { formatDateTime, formatDisplayTime } from '../../utils/formatters';

interface DonationCardProps {
  donation: FoodDonation;
  detailsTo?: string;
  actionSlot?: React.ReactNode;
  showDonor?: boolean;
}

export const DonationCard: React.FC<DonationCardProps> = ({
  donation,
  detailsTo,
  actionSlot,
  showDonor = true,
}) => {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-[#202820]/8 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F8FAF7]">
        <img
          src={donation.imageUrl}
          alt={donation.foodName}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#202820] shadow-xs backdrop-blur-xs">
            {donation.category}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          <StatusBadge status={donation.status} size="sm" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {showDonor && (
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#176B45]">
            <span className="truncate">{donation.donorName}</span>
            <span className="shrink-0 rounded-md bg-[#F8FAF7] px-2 py-0.5 text-[#202820]/65">
              {donation.distanceKm} km away
            </span>
          </div>
        )}

        <h3 className="mt-1.5 font-[Manrope] text-lg font-bold leading-snug text-[#202820] line-clamp-2">
          {donation.foodName}
        </h3>

        <dl className="mt-4 space-y-2 text-xs text-[#202820]/70">
          <div className="flex items-center gap-2">
            <Package size={15} className="shrink-0 text-[#4CAF78]" aria-hidden="true" />
            <dt className="sr-only">Quantity</dt>
            <dd className="font-semibold text-[#202820]">
              {donation.quantity} {donation.unit}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={15} className="shrink-0 text-[#4CAF78]" aria-hidden="true" />
            <dt className="sr-only">Prepared at</dt>
            <dd>Prepared at {formatDisplayTime(donation.prepTime)}</dd>
          </div>
          <div className="flex items-start gap-2">
            <MapPin size={15} className="mt-0.5 shrink-0 text-[#4CAF78]" aria-hidden="true" />
            <dt className="sr-only">Pickup location</dt>
            <dd className="line-clamp-1">{donation.pickupLocation}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={15} className="shrink-0 text-[#F4A340]" aria-hidden="true" />
            <dt className="sr-only">Collection deadline</dt>
            <dd className="font-medium text-[#b76c14]">
              Collect by {formatDateTime(donation.collectionDeadline)}
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-5">
          {actionSlot ? (
            actionSlot
          ) : detailsTo ? (
            <Link
              to={detailsTo}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#176B45] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115234]"
            >
              <span>View Details</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
};
