import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Clock,
  ExternalLink,
  Filter,
  HeartHandshake,
  MapPin,
  Maximize2,
  Package,
  Phone,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  FOOD_CATEGORIES,
  type PartnerNgoLocation,
} from '../../data/mockData';
import type { FoodCategory, FoodDonation } from '../../types';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';
import { ClaimConfirmModal } from './ClaimConfirmModal';
import { formatDisplayTime } from '../../utils/formatters';

interface LiveFoodRescueMapProps {
  compact?: boolean;
  onMapClick?: () => void;
  mode?: 'ngo' | 'donor';
}

// Mumbai hub coordinates (Bandra / Andheri)
const HUB_COORDS: Record<'ngo' | 'donor', [number, number]> = {
  ngo: [19.0596, 72.8295], // Asha Kiran Foundation, Bandra West
  donor: [19.1136, 72.8697], // Annapurna Heritage Kitchen, Andheri East
};

function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

// Deterministic realistic lat/lng around the hub based on distanceKm
function getCoordinates(
  id: string,
  distanceKm: number,
  index: number,
  hub: [number, number]
): [number, number] {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 360;
  }
  const angleRad = (((hash + index * 53) % 360) * Math.PI) / 180;
  // ~111 km per degree latitude
  const latOffset = (distanceKm / 111) * Math.sin(angleRad);
  const lngOffset =
    (distanceKm / (111 * Math.cos((hub[0] * Math.PI) / 180))) *
    Math.cos(angleRad);
  return [hub[0] + latOffset, hub[1] + lngOffset];
}

export const LiveFoodRescueMap: React.FC<LiveFoodRescueMapProps> = ({
  compact = false,
  onMapClick,
  mode = 'ngo',
}) => {
  const { donations, requestClaim, partnerNgos } = useApp();
  const [claimTarget, setClaimTarget] = useState<FoodDonation | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'All'>('All');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(10);
  const [showClaimed, setShowClaimed] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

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

  const filteredNgos = useMemo(() => {
    return partnerNgos
      .filter((n) => n.distanceKm <= maxDistanceKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [partnerNgos, maxDistanceKm]);

  const selectedDonation = useMemo(() => {
    if (!filteredDonations.length) return null;
    return (
      filteredDonations.find((d) => d.id === selectedId) ?? filteredDonations[0]
    );
  }, [filteredDonations, selectedId]);

  const selectedNgo: PartnerNgoLocation | null = useMemo(() => {
    if (!filteredNgos.length) return null;
    return filteredNgos.find((n) => n.id === selectedId) ?? filteredNgos[0];
  }, [filteredNgos, selectedId]);

  const hubCoords = HUB_COORDS[mode];

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: HUB_COORDS.ngo,
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    const markersLayer = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Update map center when mode changes
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(hubCoords, 13, { animate: true });
    }
  }, [mode, hubCoords]);

  // Update tile layer for light / dark mode
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    tileLayerRef.current = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
  }, []);

  // Render hub + pins whenever data, selection, or mode changes
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    // Hub marker
    const hubLabel = mode === 'donor' ? 'Your Kitchen' : 'Your NGO';
    const hubIcon = L.divIcon({
      className: 'foodsetu-pin-wrapper',
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
          <div style="width:16px;height:16px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(37,99,235,0.5);"></div>
          <span style="margin-top:3px;white-space:nowrap;border-radius:6px;background:#ffffff;padding:1px 6px;font-size:10px;font-weight:700;color:#1d4ed8;box-shadow:0 1px 4px rgba(0,0,0,0.15);border:1px solid #bfdbfe;">${hubLabel}</span>
        </div>
      `,
      iconSize: [0, 0],
    });
    L.marker(hubCoords, { icon: hubIcon, zIndexOffset: 100 }).addTo(layer);

    if (mode === 'ngo') {
      filteredDonations.forEach((donation, idx) => {
        const coords = getCoordinates(
          donation.id,
          donation.distanceKm,
          idx,
          hubCoords
        );
        const isSelected = selectedDonation?.id === donation.id;
        const isRecommended = idx === 0 && donation.status === 'Available';
        const isAvailable = donation.status === 'Available';

        const bg = isSelected
          ? '#18181b'
          : isAvailable
          ? '#166534'
          : '#d97706';
        const border = isRecommended ? '#f59e0b' : '#ffffff';

        const pinIcon = L.divIcon({
          className: 'foodsetu-pin-wrapper',
          html: `
            <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);cursor:pointer;">
              ${
                isRecommended
                  ? `<span style="margin-bottom:2px;border-radius:4px;background:#f59e0b;color:#18181b;padding:1px 5px;font-size:9px;font-weight:800;letter-spacing:0.03em;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.2);">RECOMMENDED</span>`
                  : ''
              }
              <div style="display:flex;align-items:center;gap:4px;border-radius:8px;background:${bg};color:#ffffff;padding:4px 8px;font-size:11px;font-weight:700;white-space:nowrap;border:2px solid ${border};box-shadow:0 3px 10px rgba(0,0,0,0.22);">
                <span>${donation.quantity} ${donation.unit}</span>
              </div>
              <span style="margin-top:2px;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:4px;background:rgba(255,255,255,0.95);color:#18181b;padding:1px 5px;font-size:10px;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,0.12);">${donation.donorName}</span>
            </div>
          `,
          iconSize: [0, 0],
        });

        const marker = L.marker(coords, {
          icon: pinIcon,
          zIndexOffset: isSelected ? 500 : isRecommended ? 300 : 200,
        });
        marker.on('click', () => setSelectedId(donation.id));
        marker.addTo(layer);
      });
    } else {
      filteredNgos.forEach((ngo, idx) => {
        const coords = getCoordinates(ngo.id, ngo.distanceKm, idx, hubCoords);
        const isSelected = selectedNgo?.id === ngo.id;
        const isRecommended = idx === 0;

        const bg = isSelected ? '#18181b' : '#166534';
        const border = isRecommended ? '#f59e0b' : '#ffffff';

        const pinIcon = L.divIcon({
          className: 'foodsetu-pin-wrapper',
          html: `
            <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);cursor:pointer;">
              ${
                isRecommended
                  ? `<span style="margin-bottom:2px;border-radius:4px;background:#f59e0b;color:#18181b;padding:1px 5px;font-size:9px;font-weight:800;letter-spacing:0.03em;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.2);">RECOMMENDED</span>`
                  : ''
              }
              <div style="display:flex;align-items:center;gap:4px;border-radius:8px;background:${bg};color:#ffffff;padding:4px 8px;font-size:11px;font-weight:700;white-space:nowrap;border:2px solid ${border};box-shadow:0 3px 10px rgba(0,0,0,0.22);">
                <span>${ngo.capacityMeals} meals cap.</span>
              </div>
              <span style="margin-top:2px;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:4px;background:rgba(255,255,255,0.95);color:#18181b;padding:1px 5px;font-size:10px;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,0.12);">${ngo.name}</span>
            </div>
          `,
          iconSize: [0, 0],
        });

        const marker = L.marker(coords, {
          icon: pinIcon,
          zIndexOffset: isSelected ? 500 : isRecommended ? 300 : 200,
        });
        marker.on('click', () => setSelectedId(ngo.id));
        marker.addTo(layer);
      });
    }
  }, [
    mode,
    hubCoords,
    filteredDonations,
    filteredNgos,
    selectedDonation,
    selectedNgo,
  ]);

  const handleClaim = (donation: FoodDonation) => {
    setClaimTarget(donation);
  };

  return (
    <div className="space-y-4">
      {/* Filter & Control Bar (horizontally scrollable on mobile) */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto rounded-xl border border-stone-200/90 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/50">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            Live Rescue Map
          </div>

          {mode === 'ngo' && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <Filter size={13} />
              <select
                aria-label="Filter by food category"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as FoodCategory | 'All')
                }
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <option value="All">All Categories</option>
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}

          <select
            aria-label="Filter by maximum distance"
            value={maxDistanceKm}
            onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value={10}>Any distance</option>
            <option value={1}>Within 1 km</option>
            <option value={2.5}>Within 2.5 km</option>
            <option value={5}>Within 5 km</option>
          </select>

          {mode === 'ngo' && (
            <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={showClaimed}
                onChange={(e) => setShowClaimed(e.target.checked)}
                className="rounded accent-[#166534]"
              />
              Show claimed
            </label>
          )}
        </div>

        {onMapClick && (
          <button
            type="button"
            onClick={onMapClick}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-stone-100 cursor-pointer dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Maximize2 size={13} />
            <span>Expand Map</span>
          </button>
        )}
      </div>

      {/* Map + Details Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Real Interactive Leaflet Map */}
        <div
          className={`relative isolate overflow-hidden rounded-xl border border-stone-200/90 bg-stone-100 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900 ${
            compact ? 'h-[300px] sm:h-[400px]' : 'h-[340px] sm:h-[500px]'
          }`}
        >
          <div ref={mapContainerRef} className="h-full w-full" />

          {/* Map Legend */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-lg border border-stone-200/90 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-zinc-800 shadow-xs backdrop-blur-xs dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-200">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              {mode === 'donor' ? 'Your Kitchen' : 'Your NGO'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#166534]" />
              {mode === 'donor' ? 'Partner NGO' : 'Available'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Recommended
            </span>
          </div>
        </div>

        {/* Selected Details + Nearby List */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {mode === 'donor' ? (
            selectedNgo ? (
              <div className="rounded-xl border border-stone-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/50">
                        Active Partner
                      </span>
                      {filteredNgos[0]?.id === selectedNgo.id && (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                          Recommended
                        </span>
                      )}
                      <span className="text-xs font-semibold text-[#166534] dark:text-emerald-400">
                        {formatDistance(selectedNgo.distanceKm)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-[Manrope] text-lg font-bold text-zinc-900 dark:text-zinc-100">
                      {selectedNgo.name}
                    </h3>
                    <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {selectedNgo.organizationType}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Focus: {selectedNgo.focusArea}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-lg border border-stone-100 bg-stone-50 p-3 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300">
                  <div className="flex items-center gap-1.5">
                    <Utensils size={14} className="text-[#166534] dark:text-emerald-400" />
                    <span>
                      Cap: <strong>{selectedNgo.capacityMeals} meals</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-[#166534] dark:text-emerald-400" />
                    <span>
                      <strong>{selectedNgo.activeVolunteers}</strong> volunteers
                    </span>
                  </div>
                  <div className="col-span-2 flex items-start gap-1.5">
                    <MapPin size={14} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
                    <span>{selectedNgo.address}</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5">
                    <Phone size={14} className="text-[#166534] dark:text-emerald-400" />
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
              <div className="flex h-full items-center justify-center rounded-xl border border-stone-200/90 bg-white p-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-[#111513] dark:text-zinc-400">
                No partner NGOs within this distance. Try increasing the distance filter.
              </div>
            )
          ) : selectedDonation ? (
            <div className="rounded-xl border border-stone-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-[#111513]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={selectedDonation.status} />
                    {filteredDonations[0]?.id === selectedDonation.id &&
                      selectedDonation.status === 'Available' && (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                          Recommended
                        </span>
                      )}
                    <span className="text-xs font-semibold text-[#166534] dark:text-emerald-400">
                      {formatDistance(selectedDonation.distanceKm)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-[Manrope] text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    {selectedDonation.foodName}
                  </h3>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {selectedDonation.donorName} ({selectedDonation.donorOrgType})
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {selectedDonation.description}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-lg border border-stone-100 bg-stone-50 p-3 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300">
                <div className="flex items-center gap-1.5">
                  <Package size={14} className="text-[#166534] dark:text-emerald-400" />
                  <span>
                    <strong>
                      {selectedDonation.quantity} {selectedDonation.unit}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={14} className="text-[#166534] dark:text-emerald-400" />
                  <span>
                    By {formatDisplayTime(selectedDonation.collectionDeadline)}
                  </span>
                </div>
                <div className="col-span-2 flex items-start gap-1.5">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
                  <span>{selectedDonation.pickupLocation}</span>
                </div>
                <div className="col-span-2 flex items-center gap-1.5">
                  <Phone size={14} className="text-[#166534] dark:text-emerald-400" />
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
            <div className="flex h-full items-center justify-center rounded-xl border border-stone-200/90 bg-white p-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-[#111513] dark:text-zinc-400">
              No donations match your current map filters. Try increasing the
              distance or clearing the category filter.
            </div>
          )}

          {/* Quick Nearby List */}
          <div className="rounded-xl border border-stone-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-[#111513]">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {mode === 'donor'
                ? `Nearby Partner NGOs (${filteredNgos.length})`
                : `Nearby Donors (${filteredDonations.length})`}
            </h4>
            <div className="mt-2.5 max-h-[185px] space-y-1.5 overflow-y-auto pr-1">
              {mode === 'donor'
                ? filteredNgos.map((n, idx) => {
                    const isSelected = selectedNgo?.id === n.id;
                    const isRecommended = idx === 0;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setSelectedId(n.id)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                          isSelected
                            ? 'border-[#166534]/40 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-950/40'
                            : 'border-transparent bg-stone-50 hover:bg-stone-100 dark:bg-zinc-900/60 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                              {n.name}
                            </p>
                            {isRecommended && (
                              <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                                Recommended
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {n.capacityMeals} meals cap. · {n.activeVolunteers} volunteers
                          </p>
                        </div>
                        <span className="ml-2 shrink-0 text-xs font-semibold text-[#166534] dark:text-emerald-400">
                          {formatDistance(n.distanceKm)}
                        </span>
                      </button>
                    );
                  })
                : filteredDonations.map((d, idx) => {
                    const isSelected = selectedDonation?.id === d.id;
                    const isRecommended = idx === 0 && d.status === 'Available';
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedId(d.id)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                          isSelected
                            ? 'border-[#166534]/40 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-950/40'
                            : 'border-transparent bg-stone-50 hover:bg-stone-100 dark:bg-zinc-900/60 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                              {d.donorName}
                            </p>
                            {isRecommended && (
                              <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                                Recommended
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {d.quantity} {d.unit} · {d.foodName}
                          </p>
                        </div>
                        <span className="ml-2 shrink-0 text-xs font-semibold text-[#166534] dark:text-emerald-400">
                          {formatDistance(d.distanceKm)}
                        </span>
                      </button>
                    );
                  })}
            </div>
          </div>
        </div>
      </div>

      <ClaimConfirmModal
        donation={claimTarget}
        onClose={() => setClaimTarget(null)}
        onSubmit={async (id, qty, note) => {
          await requestClaim(id, qty, note);
        }}
      />
    </div>
  );
};
