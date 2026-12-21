import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Mail,
  MapPin,
  Maximize2,
  Package,
  Phone,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ClaimConfirmModal } from '../../components/ngo/ClaimConfirmModal';
import {
  formatDateTime,
  formatDisplayDate,
  formatDisplayTime,
} from '../../utils/formatters';

export const DonationDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { donations, claimRequests, requestClaim, isLoading, currentUser } = useApp();
  const navigate = useNavigate();

  const [claimOpen, setClaimOpen] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const donation = donations.find((d) => d.id === id);

  if (!donation) {
    return (
      <EmptyState
        title="Donation listing not found"
        description="This surplus food listing may have been removed or the link is incorrect."
        action={
          <Link to="/ngo/browse">
            <Button variant="primary" leftIcon={<ArrowLeft size={16} />}>
              Back to Browse Donations
            </Button>
          </Link>
        }
      />
    );
  }

  const isAvailable = donation.status === 'Available';
  const claimedByCurrentUser = donation.claimedById === currentUser?.id;
  const hasPendingRequest = Boolean(
    currentUser &&
      claimRequests.some(
        (r) =>
          r.donationId === donation.id &&
          r.ngoId === currentUser.id &&
          r.status === 'Pending'
      )
  );

  const handleClaim = () => {
    if (!isAvailable || hasPendingRequest) return;
    setClaimOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#202820]/12 bg-white px-3.5 py-2 text-sm font-semibold text-[#202820] transition-colors hover:bg-[#F8FAF7] cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <StatusBadge status={donation.status} />
      </div>

      {hasPendingRequest && (
        <div
          role="status"
          className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-[#176B45]" />
            <div>
              <p className="font-[Manrope] text-base font-bold">
                Donation Claimed Successfully!
              </p>
              <p className="mt-0.5 text-sm text-emerald-900/80">
                Pickup is reserved for <strong>{currentUser?.organizationName}</strong>.
                Please coordinate collection before{' '}
                <strong>{formatDateTime(donation.collectionDeadline)}</strong>.
              </p>
            </div>
          </div>
          <Link to="/ngo/claims" className="shrink-0">
            <Button variant="primary" size="sm">
              Go to My Claims
            </Button>
          </Link>
        </div>
      )}

      <div className="grid gap-7 lg:grid-cols-12">
        {/* Left column: Image Gallery & Description */}
        <div className="space-y-6 lg:col-span-7">
          {(() => {
            const images =
              donation.imageUrls && donation.imageUrls.length > 0
                ? donation.imageUrls
                : [donation.imageUrl];
            const currentImg = images[activeImageIdx] ?? images[0];
            return (
              <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-xs ring-1 ring-[#202820]/8 dark:bg-[#111513] dark:ring-zinc-800">
                <div className="relative">
                  <img
                    src={currentImg}
                    alt={donation.foodName}
                    onClick={() => setLightboxOpen(true)}
                    className="aspect-[16/10] w-full cursor-zoom-in rounded-2xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="View full image"
                    className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-lg bg-black/60 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-black/80 cursor-pointer"
                  >
                    <Maximize2 size={13} />
                    <span>View Full</span>
                  </button>
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() =>
                          setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
                        }
                        className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-black/75 cursor-pointer"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={() =>
                          setActiveImageIdx((prev) => (prev + 1) % images.length)
                        }
                        className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-black/75 cursor-pointer"
                      >
                        <ChevronRight size={20} />
                      </button>
                      <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-xs">
                        {activeImageIdx + 1} / {images.length}
                      </span>
                    </>
                  )}
                </div>
                {images.length > 1 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                          idx === activeImageIdx
                            ? 'border-[#166534] ring-2 ring-[#166534]/30'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${donation.foodName} ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8 sm:p-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#176B45]/10 px-3 py-1 text-xs font-semibold text-[#176B45]">
                <Tag size={13} aria-hidden="true" />
                {donation.category}
              </span>
              <span className="rounded-full bg-[#F8FAF7] px-3 py-1 text-xs font-medium text-[#202820]/70">
                {donation.distanceKm} km from your hub
              </span>
            </div>

            <h1 className="mt-3 font-[Manrope] text-2xl font-extrabold tracking-tight text-[#202820] sm:text-3xl">
              {donation.foodName}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#202820]/80 sm:text-base">
              {donation.description}
            </p>

            {(donation.dietaryNotes || donation.packagingType) && (
              <div className="mt-5 grid gap-3 rounded-2xl bg-[#F8FAF7] p-4 sm:grid-cols-2">
                {donation.dietaryNotes && (
                  <div className="flex items-start gap-2.5 text-xs">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#176B45]" />
                    <div>
                      <p className="font-semibold text-[#202820]">Dietary & Handling</p>
                      <p className="mt-0.5 text-[#202820]/70">{donation.dietaryNotes}</p>
                    </div>
                  </div>
                )}
                {donation.packagingType && (
                  <div className="flex items-start gap-2.5 text-xs">
                    <Package size={16} className="mt-0.5 shrink-0 text-[#176B45]" />
                    <div>
                      <p className="font-semibold text-[#202820]">Packaging</p>
                      <p className="mt-0.5 text-[#202820]/70">{donation.packagingType}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Logistics, Donor Info & Claim CTA */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8">
            <h2 className="font-[Manrope] text-lg font-bold text-[#202820]">
              Pickup & Quantity Details
            </h2>

            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Package size={18} className="mt-0.5 shrink-0 text-[#176B45]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#202820]/55">Quantity Available</dt>
                  <dd className="font-bold text-[#202820]">
                    {donation.quantity} {donation.unit}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock size={18} className="mt-0.5 shrink-0 text-[#176B45]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#202820]/55">
                    Preparation Date & Time
                  </dt>
                  <dd className="font-semibold text-[#202820]">
                    {formatDisplayDate(donation.prepDate)} at{' '}
                    {formatDisplayTime(donation.prepTime)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar size={18} className="mt-0.5 shrink-0 text-[#F4A340]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#202820]/55">Collection Deadline</dt>
                  <dd className="font-bold text-[#b76c14]">
                    {formatDateTime(donation.collectionDeadline)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#176B45]" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#202820]/55">Pickup Location</dt>
                  <dd className="font-medium text-[#202820]">{donation.pickupLocation}</dd>
                </div>
              </div>
            </dl>

            <div className="mt-6 border-t border-[#202820]/8 pt-5">
              {isAvailable ? (
                hasPendingRequest ? (
                  <Button
                    variant="outline"
                    size="lg"
                    fullWidth
                    disabled
                    leftIcon={<CheckCircle2 size={16} />}
                    className="cursor-not-allowed border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300"
                  >
                    Requested
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={isLoading}
                    onClick={handleClaim}
                  >
                    Claim Donation
                  </Button>
                )
              ) : (
                <div className="space-y-3">
                  <Button variant="outline" size="lg" fullWidth disabled>
                    {donation.status === 'Collected'
                      ? 'Already Collected'
                      : 'Already Claimed'}
                  </Button>
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                    <Info size={16} className="mt-0.5 shrink-0" />
                    <span>
                      {claimedByCurrentUser
                        ? `Claimed by your organization (${donation.claimedByOrg}). Track status in My Claims.`
                        : `This donation has already been claimed${
                            donation.claimedByOrg ? ` by ${donation.claimedByOrg}` : ''
                          } and cannot be claimed again.`}
                    </span>
                  </div>
                  {claimedByCurrentUser &&
                    donation.pickupOtp &&
                    donation.status !== 'Collected' &&
                    donation.status !== 'Completed' && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-950">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                            Pickup Handover OTP
                          </p>
                          <p className="text-[11px] text-emerald-700">
                            Share this 4-digit code with the donor at handover
                          </p>
                        </div>
                        <span className="rounded-lg bg-[#122D22] px-3.5 py-1.5 font-mono text-lg font-extrabold tracking-[0.22em] text-amber-300">
                          {donation.pickupOtp}
                        </span>
                      </div>
                    )}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-[#202820]/8">
            <h2 className="font-[Manrope] text-lg font-bold text-[#202820]">
              Donor Organization
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Building2 size={18} className="mt-0.5 shrink-0 text-[#176B45]" />
                <div>
                  <p className="font-bold text-[#202820]">{donation.donorName}</p>
                  <p className="text-xs text-[#202820]/60">{donation.donorOrgType}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#202820]/75">
                <Phone size={15} className="shrink-0 text-[#4CAF78]" />
                <span>{donation.donorPhone}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#202820]/75">
                <Mail size={15} className="shrink-0 text-[#4CAF78]" />
                <span>{donation.donorEmail}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ClaimConfirmModal
        donation={claimOpen ? donation : null}
        onClose={() => setClaimOpen(false)}
        onSubmit={async (donationId, qty, note) => {
          await requestClaim(donationId, qty, note);
        }}
      />

      {lightboxOpen && (() => {
        const images =
          donation.imageUrls && donation.imageUrls.length > 0
            ? donation.imageUrls
            : [donation.imageUrl];
        const currentImg = images[activeImageIdx] ?? images[0];
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Full image preview"
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full image"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            >
              <X size={20} />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
                  }}
                  className="absolute left-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIdx((prev) => (prev + 1) % images.length);
                  }}
                  className="absolute right-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}

            <img
              src={currentImg}
              alt={donation.foodName}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90dvh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
            />
          </div>
        );
      })()}
    </div>
  );
};
