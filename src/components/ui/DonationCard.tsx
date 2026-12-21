import React, { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Package,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { FoodDonation } from '../../types';
import { formatDateTime } from '../../utils/formatters';

interface DonationCardProps {
  donation: FoodDonation;
  detailsTo?: string;
  actionSlot?: React.ReactNode;
  showDonor?: boolean;
  isRecommended?: boolean;
  isPendingRequest?: boolean;
  onClaim?: (id: string) => void;
}

export const DonationCard: React.FC<DonationCardProps> = ({
  donation,
  detailsTo,
  actionSlot,
  showDonor = true,
  isRecommended = false,
  isPendingRequest = false,
  onClaim,
}) => {
  const navigate = useNavigate();
  const [imgIndex, setImgIndex] = useState(0);
  const images =
    donation.imageUrls && donation.imageUrls.length > 0
      ? donation.imageUrls
      : [donation.imageUrl];
  const hasMultipleImages = images.length > 1;
  const activeImage = images[imgIndex] ?? images[0];

  const distanceLabel =
    donation.distanceKm < 1
      ? `${Math.round(donation.distanceKm * 1000)} m away`
      : `${donation.distanceKm.toFixed(1)} km away`;

  const isNonVeg = donation.vegType === 'Non-Vegetarian';

  return (
    <article
      onClick={detailsTo ? () => navigate(detailsTo) : undefined}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs transition-all hover:border-stone-300 hover:shadow-sm dark:border-zinc-800 dark:bg-[#111513] dark:hover:border-zinc-700 ${
        detailsTo ? 'cursor-pointer' : ''
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 dark:bg-zinc-900">
        <img
          src={activeImage}
          alt={donation.foodName}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {hasMultipleImages && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                setImgIndex((prev) => (prev - 1 + images.length) % images.length);
              }}
              className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-xs backdrop-blur-xs transition-colors hover:bg-black/75 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                setImgIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-xs backdrop-blur-xs transition-colors hover:bg-black/75 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
              {imgIndex + 1} / {images.length}
            </span>
          </>
        )}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-800 shadow-2xs backdrop-blur-xs dark:bg-zinc-900/90 dark:text-zinc-200">
              {donation.category}
            </span>
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 shadow-2xs backdrop-blur-xs dark:bg-zinc-900/90 dark:text-zinc-300">
              {distanceLabel}
            </span>
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-800 shadow-2xs backdrop-blur-xs dark:bg-zinc-900/90 dark:text-zinc-200">
              {donation.quantity} {donation.unit}
            </span>
          </div>

          {isRecommended && donation.status === 'Available' ? (
            <span className="shrink-0 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs">
              Recommended
            </span>
          ) : (
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-2xs ${
                donation.status === 'Available'
                  ? 'bg-emerald-50/95 text-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-300'
                  : donation.status === 'Claimed'
                  ? 'bg-amber-50/95 text-amber-800 dark:bg-amber-950/90 dark:text-amber-300'
                  : 'bg-zinc-100/95 text-zinc-700 dark:bg-zinc-800/90 dark:text-zinc-300'
              }`}
            >
              <CheckCircle2 size={11} />
              {donation.status}
            </span>
          )}
        </div>
        {/* Veg / Non-Veg Badge on Image */}
        <div className="absolute bottom-3 left-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold shadow-2xs backdrop-blur-xs dark:bg-zinc-900/90 ${
              isNonVeg
                ? 'text-red-700 dark:text-red-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isNonVeg ? 'bg-red-600' : 'bg-emerald-600'
              }`}
            />
            {isNonVeg ? 'Non-Veg' : 'Veg'}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-[Manrope] text-base font-bold leading-snug text-zinc-900 line-clamp-1 dark:text-zinc-100">
          {donation.foodName}
        </h3>

        {showDonor && (
          <p className="mt-0.5 truncate text-xs font-semibold text-[#166534] dark:text-emerald-400">
            {donation.donorName}
          </p>
        )}

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {donation.description}
        </p>

        <dl className="mt-3.5 space-y-1.5 border-t border-stone-100 pt-3 text-xs text-zinc-600 dark:border-zinc-800/80 dark:text-zinc-400">
          <div className="flex items-center gap-2">
            <Calendar size={13} className="shrink-0 text-zinc-400" aria-hidden="true" />
            <dt className="sr-only">Collection deadline</dt>
            <dd>By {formatDateTime(donation.collectionDeadline)}</dd>
          </div>
          <div className="flex items-start gap-2">
            <MapPin size={13} className="mt-0.5 shrink-0 text-zinc-400" aria-hidden="true" />
            <dt className="sr-only">Pickup location</dt>
            <dd className="line-clamp-1">{donation.pickupLocation}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Package size={13} className="shrink-0 text-zinc-400" aria-hidden="true" />
            <dt className="sr-only">Quantity</dt>
            <dd className="font-medium text-zinc-800 dark:text-zinc-200">
              {donation.quantity} {donation.unit}
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-4">
          {actionSlot ? (
            actionSlot
          ) : (
            <div className="flex items-center gap-2">
              {onClaim && donation.status === 'Available' && (
                isPendingRequest ? (
                  <button
                    type="button"
                    disabled
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 cursor-not-allowed dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300"
                  >
                    <CheckCircle2 size={14} />
                    <span>Requested</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onClaim(donation.id);
                    }}
                    className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#F59E0B] px-3 py-2 text-xs font-bold text-zinc-950 transition-colors hover:bg-[#D97706] cursor-pointer"
                  >
                    <Package size={14} />
                    <span>Claim Batch</span>
                  </button>
                )
              )}
              {detailsTo && (
                <Link
                  to={detailsTo}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 ${
                    onClaim && donation.status === 'Available' ? '' : 'w-full'
                  }`}
                >
                  <span>View Details</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
