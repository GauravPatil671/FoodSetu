import React, { useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  Filter,
  MapPin,
  Navigation,
  Package,
  Phone,
  Sparkles,
  Utensils,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Users,
  HeartHandshake,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  FOOD_CATEGORIES,
  PARTNER_NGOS,
  type PartnerNgoLocation,
} from '../../data/mockData';
import type { FoodCategory, FoodDonation } from '../../types';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';
import { formatDisplayTime } from '../../utils/formatters';

interface LiveFoodRescueMapProps {
  compact?: boolean;
  onMapClick?: () => void;
  mode?: 'ngo' | 'donor';
}

function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

// Deterministic polar-to-cartesian placement around the center (50%, 50%)
function getPinPosition(id: string, distanceKm: number, index: number, zoom: number) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 360;
  }
  const angleDeg = (hash + index * 47) % 360;
  const angleRad = (angleDeg * Math.PI) / 180;

  // Map distanceKm (0.3 - 6 km) to radius percentage (12% - 42%) scaled by zoom
  const normalizedDist = Math.min(Math.max(distanceKm, 0.3), 6) / 6;
  const radiusPct = (12 + normalizedDist * 30) * zoom;

  const x = Math.min(92, Math.max(8, 50 + Math.cos(angleRad) * radiusPct));
  const y = Math.min(90, Math.max(10, 50 + Math.sin(angleRad) * radiusPct));

  return { x, y };
}

export const LiveFoodRescueMap: React.FC<LiveFoodRescueMapProps> = ({
  compact = false,
  onMapClick,
  mode = 'ngo',
}) => {
  const { donations, currentUser, claimDonation } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'All'>('All');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(10);
  const [showClaimed, setShowClaimed] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);

  const filteredDonations = useMemo(() => {
    return donations
      .filter((d) => {
        if (!showClaimed && d.status !== 'Available') return false;
        if (showClaimed && d.status === 'Collected') return false;
        if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
        if (d.distanceKm > maxDistanceKm) return false;
        return true;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [donations, showClaimed, categoryFilter, maxDistanceKm]);

  const selectedDonation = useMemo(() => {
    if (!filteredDonations.length) return null;
    return (
      filteredDonations.find((d) => d.id === selectedId) ?? filteredDonations[0]
    );
  }, [filteredDonations, selectedId]);

  const filteredNgos = useMemo(() => {
    return PARTNER_NGOS.filter((n) => n.distanceKm <= maxDistanceKm).sort(
      (a, b) => a.distanceKm - b.distanceKm
    );
  }, [maxDistanceKm]);

  const selectedNgo: PartnerNgoLocation | null = useMemo(() => {
    if (!filteredNgos.length) return null;
    return filteredNgos.find((n) => n.id === selectedId) ?? filteredNgos[0];
  }, [filteredNgos, selectedId]);

  const handleClaim = (donation: FoodDonation) => {
    claimDonation(donation.id);
  };

  return (
    <div className="space-y-4">
      {/* Filter & Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-xs ring-1 ring-[#202820]/8">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            Live Rescue Map
          </div>

          {mode === 'ngo' && (
            <>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#202820]/70">
                <Filter size={14} />
                <select
                  aria-label="Filter by food category"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as FoodCategory | 'All')
                  }
                  className="rounded-lg border border-[#202820]/15 bg-[#F8FAF7] px-2.5 py-1.5 text-xs font-medium text-[#202820] focus:border-[#2E7D32] focus:outline-none"
                >
                  <option value="All">All Categories</option>
                  {FOOD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <select
            aria-label="Filter by maximum distance"
            value={maxDistanceKm}
            onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
            className="rounded-lg border border-[#202820]/15 bg-[#F8FAF7] px-2.5 py-1.5 text-xs font-medium text-[#202820] focus:border-[#2E7D32] focus:outline-none"
          >
            <option value={10}>Any distance</option>
            <option value={1}>Within 1 km</option>
            <option value={2.5}>Within 2.5 km</option>
            <option value={5}>Within 5 km</option>
          </select>

          {mode === 'ngo' && (
            <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#202820]/12 bg-[#F8FAF7] px-2.5 py-1.5 text-xs font-medium text-[#202820]/80">
              <input
                type="checkbox"
                checked={showClaimed}
                onChange={(e) => setShowClaimed(e.target.checked)}
                className="rounded accent-[#2E7D32]"
              />
              Show claimed
            </label>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.15).toFixed(2))))}
            className="rounded-lg border border-[#202820]/12 bg-white p-1.5 text-[#202820]/70 hover:bg-[#F8FAF7]"
            title="Zoom in"
          >
            <ZoomIn size={16} />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            className="rounded-lg border border-[#202820]/12 bg-white p-1.5 text-[#202820]/70 hover:bg-[#F8FAF7]"
            title="Zoom out"
          >
            <ZoomOut size={16} />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="rounded-lg border border-[#202820]/12 bg-white p-1.5 text-[#202820]/70 hover:bg-[#F8FAF7]"
            title="Reset zoom"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Map + Details Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Interactive Map Canvas */}
        <div
          onClick={onMapClick}
          role={onMapClick ? 'button' : undefined}
          tabIndex={onMapClick ? 0 : undefined}
          onKeyDown={
            onMapClick
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onMapClick();
                  }
                }
              : undefined
          }
          className={`relative overflow-hidden rounded-2xl bg-[#EEF3EC] shadow-xs ring-1 ring-[#202820]/10 lg:col-span-7 ${
            compact ? 'h-[400px]' : 'h-[500px]'
          } ${onMapClick ? 'cursor-pointer transition-shadow hover:ring-2 hover:ring-[#2E7D32]/50' : ''}`}
        >
          {/* Realistic City Street Map SVG */}
          <svg
            className="h-full w-full select-none"
            viewBox="0 0 800 500"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Base Land */}
            <rect width="800" height="500" fill="#E5E9E2" />

            {/* City Blocks */}
            <g fill="#EFEFEA" stroke="#DCE1D8" strokeWidth="1">
              <rect x="20" y="20" width="130" height="90" rx="6" />
              <rect x="175" y="25" width="190" height="85" rx="6" />
              <rect x="420" y="20" width="165" height="95" rx="6" />
              <rect x="615" y="25" width="165" height="100" rx="6" />
              <rect x="25" y="140" width="125" height="110" rx="6" />
              <rect x="175" y="145" width="195" height="95" rx="6" />
              <rect x="425" y="145" width="160" height="100" rx="6" />
              <rect x="615" y="150" width="165" height="105" rx="6" />
              <rect x="20" y="275" width="135" height="100" rx="6" />
              <rect x="180" y="275" width="190" height="105" rx="6" />
              <rect x="420" y="275" width="165" height="110" rx="6" />
              <rect x="615" y="280" width="165" height="100" rx="6" />
              <rect x="25" y="405" width="135" height="75" rx="6" />
              <rect x="185" y="405" width="185" height="75" rx="6" />
              <rect x="425" y="410" width="160" height="70" rx="6" />
              <rect x="615" y="405" width="165" height="75" rx="6" />
            </g>

            {/* Parks & Green Spaces */}
            <g fill="#CBE4C4" stroke="#B4D4AC" strokeWidth="1">
              <path d="M 90 155 Q 155 135 190 175 Q 200 220 140 230 Q 85 220 90 155 Z" />
              <path d="M 590 305 Q 680 290 715 340 Q 705 395 620 390 Q 570 365 590 305 Z" />
              <rect x="515" y="45" width="95" height="55" rx="14" />
            </g>

            {/* Water / Lake */}
            <path
              d="M 625 65 Q 690 45 735 80 Q 765 115 720 140 Q 655 150 620 115 Q 605 85 625 65 Z"
              fill="#BBDDF2"
              stroke="#9BC6E3"
              strokeWidth="1.5"
            />

            {/* Secondary Streets */}
            <g stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85">
              <line x1="0" y1="70" x2="800" y2="75" />
              <line x1="0" y1="195" x2="800" y2="205" />
              <line x1="0" y1="335" x2="800" y2="330" />
              <line x1="90" y1="0" x2="95" y2="500" />
              <line x1="285" y1="0" x2="280" y2="500" />
              <line x1="505" y1="0" x2="510" y2="500" />
              <line x1="700" y1="0" x2="695" y2="500" />
            </g>

            {/* Major Arterial Roads (Casing + Fill) */}
            <g strokeLinecap="round" fill="none">
              <path d="M 0 128 Q 380 115 800 138" stroke="#D2C8A8" strokeWidth="11" />
              <path d="M 0 128 Q 380 115 800 138" stroke="#F8E7B5" strokeWidth="7" />

              <path d="M 0 262 Q 400 248 800 265" stroke="#D4D8D1" strokeWidth="10" />
              <path d="M 0 262 Q 400 248 800 265" stroke="#FFFFFF" strokeWidth="6.5" />

              <path d="M 0 395 Q 410 408 800 392" stroke="#D4D8D1" strokeWidth="9" />
              <path d="M 0 395 Q 410 408 800 392" stroke="#FFFFFF" strokeWidth="6" />

              <path d="M 165 0 Q 172 250 158 500" stroke="#D4D8D1" strokeWidth="10" />
              <path d="M 165 0 Q 172 250 158 500" stroke="#FFFFFF" strokeWidth="6.5" />

              <path d="M 398 0 Q 412 250 402 500" stroke="#D2C8A8" strokeWidth="11" />
              <path d="M 398 0 Q 412 250 402 500" stroke="#F8E7B5" strokeWidth="7" />

              <path d="M 602 0 Q 595 250 606 500" stroke="#D4D8D1" strokeWidth="10" />
              <path d="M 602 0 Q 595 250 606 500" stroke="#FFFFFF" strokeWidth="6.5" />
            </g>

            {/* Neighborhood Labels */}
            <g
              fill="#6C756B"
              fontSize="11"
              fontWeight="600"
              fontFamily="Inter, system-ui, sans-serif"
              letterSpacing="0.06em"
              opacity="0.85"
            >
              <text x="54" y="45">INDIRANAGAR</text>
              <text x="455" y="45">DOMLUR</text>
              <text x="645" y="102" fill="#467291">HALASURU LAKE</text>
              <text x="205" y="295">KORAMANGALA</text>
              <text x="465" y="445">HSR LAYOUT</text>
            </g>

            {/* Distance Rings around Hub */}
            <circle
              cx="400"
              cy="250"
              r={85 * zoom}
              fill="none"
              stroke="#2E7D32"
              strokeWidth="1.25"
              strokeDasharray="5 5"
              opacity="0.35"
            />
            <circle
              cx="400"
              cy="250"
              r={175 * zoom}
              fill="none"
              stroke="#2E7D32"
              strokeWidth="1.25"
              strokeDasharray="5 5"
              opacity="0.22"
            />
          </svg>

          {/* Center Hub Marker */}
          <div
            className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
            title={
              currentUser?.organizationName ||
              (mode === 'donor' ? 'Your Kitchen' : 'Your NGO Location')
            }
          >
            <div className="relative flex flex-col items-center">
              <span className="absolute -inset-2 animate-ping rounded-full bg-blue-500/30" />
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white shadow-md ring-4 ring-white">
                <Navigation size={16} />
              </div>
              <span className="mt-1 whitespace-nowrap rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-blue-700 shadow-xs ring-1 ring-blue-200">
                {mode === 'donor' ? 'Your Kitchen' : 'Your NGO'}
              </span>
            </div>
          </div>

          {/* Pins: Donors (NGO mode) or NGOs (Donor mode) */}
          {mode === 'ngo'
            ? filteredDonations.map((donation, idx) => {
                const { x, y } = getPinPosition(
                  donation.id,
                  donation.distanceKm,
                  idx,
                  zoom
                );
                const isSelected = selectedDonation?.id === donation.id;
                const isAvailable = donation.status === 'Available';
                const isRecommended = idx === 0 && isAvailable;

                return (
                  <button
                    key={donation.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(donation.id);
                    }}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                      isSelected ? 'z-30 scale-110' : 'hover:z-30 hover:scale-105'
                    }`}
                  >
                    <div className="relative flex flex-col items-center">
                      {isRecommended && (
                        <span className="mb-0.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#202820] shadow-xs">
                          ★ Recommended
                        </span>
                      )}
                      <div
                        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-md ring-2 transition-colors ${
                          isSelected
                            ? 'bg-[#202820] text-white ring-amber-300'
                            : isRecommended
                            ? 'bg-[#2E7D32] text-white ring-amber-300'
                            : isAvailable
                            ? 'bg-[#2E7D32] text-white ring-white'
                            : 'bg-amber-500 text-white ring-white'
                        }`}
                      >
                        <Utensils size={12} />
                        <span>
                          {donation.quantity} {donation.unit}
                        </span>
                      </div>
                      <div
                        className={`mt-0.5 max-w-[140px] truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold shadow-xs ${
                          isSelected
                            ? 'bg-[#202820] text-white'
                            : 'bg-white/95 text-[#202820]'
                        }`}
                      >
                        {donation.donorName} · {formatDistance(donation.distanceKm)}
                      </div>
                    </div>
                  </button>
                );
              })
            : filteredNgos.map((ngo, idx) => {
                const { x, y } = getPinPosition(ngo.id, ngo.distanceKm, idx, zoom);
                const isSelected = selectedNgo?.id === ngo.id;
                const isRecommended = idx === 0;

                return (
                  <button
                    key={ngo.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(ngo.id);
                    }}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={`group absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                      isSelected ? 'z-30 scale-110' : 'hover:z-30 hover:scale-105'
                    }`}
                  >
                    <div className="relative flex flex-col items-center">
                      {isRecommended && (
                        <span className="mb-0.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#202820] shadow-xs">
                          ★ Recommended
                        </span>
                      )}
                      <div
                        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-md ring-2 transition-colors ${
                          isSelected
                            ? 'bg-[#202820] text-white ring-amber-300'
                            : isRecommended
                            ? 'bg-[#2E7D32] text-white ring-amber-300'
                            : 'bg-[#2E7D32] text-white ring-white'
                        }`}
                      >
                        <HeartHandshake size={12} />
                        <span>{ngo.capacityMeals} meals cap.</span>
                      </div>
                      <div
                        className={`mt-0.5 max-w-[140px] truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold shadow-xs ${
                          isSelected
                            ? 'bg-[#202820] text-white'
                            : 'bg-white/95 text-[#202820]'
                        }`}
                      >
                        {ngo.name} · {formatDistance(ngo.distanceKm)}
                      </div>
                    </div>
                  </button>
                );
              })}

          {/* Map Legend */}
          <div className="absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 rounded-xl bg-white/90 px-3 py-2 text-[11px] font-medium text-[#202820] shadow-xs backdrop-blur-xs ring-1 ring-[#202820]/10">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              {mode === 'donor' ? 'Your Kitchen' : 'Your NGO'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2E7D32]" />
              {mode === 'donor' ? 'Partner NGO' : 'Available'}
            </span>
            {mode === 'ngo' && showClaimed && (
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Claimed
              </span>
            )}
          </div>
        </div>

        {/* Selected Details + Nearby List */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {mode === 'donor' ? (
            selectedNgo ? (
              <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#202820]/10">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        Active Partner
                      </span>
                      <span className="rounded-full bg-[#F8FAF7] px-2.5 py-0.5 text-xs font-semibold text-[#2E7D32] ring-1 ring-[#2E7D32]/20">
                        {formatDistance(selectedNgo.distanceKm)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-[Manrope] text-lg font-bold text-[#202820]">
                      {selectedNgo.name}
                    </h3>
                    <p className="text-xs font-medium text-[#202820]/65">
                      {selectedNgo.organizationType}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#202820]/75">
                  Focus: {selectedNgo.focusArea}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[#F8FAF7] p-3 text-xs text-[#202820]/80">
                  <div className="flex items-center gap-1.5">
                    <Utensils size={14} className="text-[#2E7D32]" />
                    <span>
                      Cap: <strong>{selectedNgo.capacityMeals} meals</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-[#2E7D32]" />
                    <span>
                      <strong>{selectedNgo.activeVolunteers}</strong> volunteers
                    </span>
                  </div>
                  <div className="col-span-2 flex items-start gap-1.5">
                    <MapPin size={14} className="mt-0.5 shrink-0 text-[#2E7D32]" />
                    <span>{selectedNgo.address}</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5">
                    <Phone size={14} className="text-[#2E7D32]" />
                    <span>{selectedNgo.phone}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <Link to="/donor/add">
                    <Button
                      variant="primary"
                      className="w-full"
                      leftIcon={<HeartHandshake size={16} />}
                    >
                      Donate Food to Nearby NGOs
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center rounded-2xl bg-white p-6 text-center text-sm text-[#202820]/60 ring-1 ring-[#202820]/8">
                No partner NGOs within this distance. Try increasing the distance filter.
              </div>
            )
          ) : selectedDonation ? (
            <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#202820]/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={selectedDonation.status} />
                    <span className="rounded-full bg-[#F8FAF7] px-2.5 py-0.5 text-xs font-semibold text-[#2E7D32] ring-1 ring-[#2E7D32]/20">
                      {formatDistance(selectedDonation.distanceKm)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-[Manrope] text-lg font-bold text-[#202820]">
                    {selectedDonation.foodName}
                  </h3>
                  <p className="text-xs font-medium text-[#202820]/65">
                    {selectedDonation.donorName} ({selectedDonation.donorOrgType})
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#202820]/75">
                {selectedDonation.description}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[#F8FAF7] p-3 text-xs text-[#202820]/80">
                <div className="flex items-center gap-1.5">
                  <Package size={14} className="text-[#2E7D32]" />
                  <span>
                    <strong>
                      {selectedDonation.quantity} {selectedDonation.unit}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={14} className="text-[#2E7D32]" />
                  <span>
                    By {formatDisplayTime(selectedDonation.collectionDeadline)}
                  </span>
                </div>
                <div className="col-span-2 flex items-start gap-1.5">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-[#2E7D32]" />
                  <span>{selectedDonation.pickupLocation}</span>
                </div>
                <div className="col-span-2 flex items-center gap-1.5">
                  <Phone size={14} className="text-[#2E7D32]" />
                  <span>{selectedDonation.donorPhone}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {selectedDonation.status === 'Available' && (
                  <Button
                    variant="primary"
                    className="flex-1"
                    leftIcon={<Sparkles size={16} />}
                    onClick={() => handleClaim(selectedDonation)}
                  >
                    Claim Donation
                  </Button>
                )}
                <Link
                  to={`/ngo/donations/${selectedDonation.id}`}
                  className="flex-1"
                >
                  <Button
                    variant="outline"
                    className="w-full"
                    rightIcon={<ExternalLink size={15} />}
                  >
                    Full Details
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center rounded-2xl bg-white p-6 text-center text-sm text-[#202820]/60 ring-1 ring-[#202820]/8">
              No donations match your current map filters. Try increasing the
              distance or clearing the category filter.
            </div>
          )}

          {/* Quick Nearby List */}
          <div className="rounded-2xl bg-white p-4 shadow-xs ring-1 ring-[#202820]/8">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#202820]/55">
              {mode === 'donor'
                ? `Nearby Partner NGOs (${filteredNgos.length})`
                : `Nearby Donors (${filteredDonations.length})`}
            </h4>
            <div className="mt-2.5 max-h-[190px] space-y-2 overflow-y-auto pr-1">
              {mode === 'donor'
                ? filteredNgos.map((n) => {
                    const isSelected = selectedNgo?.id === n.id;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedId(n.id)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors ${
                          isSelected
                            ? 'bg-[#2E7D32]/10 ring-1 ring-[#2E7D32]/30'
                            : 'bg-[#F8FAF7] hover:bg-[#EDF3EB]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#202820]">
                            {n.name}
                          </p>
                          <p className="truncate text-xs text-[#202820]/65">
                            {n.capacityMeals} meals cap. · {n.activeVolunteers} volunteers
                          </p>
                        </div>
                        <span className="ml-2 shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#2E7D32] ring-1 ring-[#202820]/10">
                          {formatDistance(n.distanceKm)}
                        </span>
                      </button>
                    );
                  })
                : filteredDonations.map((d) => {
                const isSelected = selectedDonation?.id === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedId(d.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#2E7D32]/10 ring-1 ring-[#2E7D32]/30'
                        : 'bg-[#F8FAF7] hover:bg-[#EDF3EB]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#202820]">
                        {d.donorName}
                      </p>
                      <p className="truncate text-xs text-[#202820]/65">
                        {d.quantity} {d.unit} · {d.foodName}
                      </p>
                    </div>
                    <span className="ml-2 shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#2E7D32] ring-1 ring-[#202820]/10">
                      {formatDistance(d.distanceKm)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
