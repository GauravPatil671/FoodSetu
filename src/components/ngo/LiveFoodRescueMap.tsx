import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  Globe,
  HeartHandshake,
  MapPin,
  Maximize2,
  Package,
  Phone,
  Search,
  Sparkles,
  Star,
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
  hideFilters?: boolean;
  onMapClick?: () => void;
  mode?: 'ngo' | 'donor';
}

// Bengaluru hub coordinates (Koramangala / Indiranagar)
const HUB_COORDS: Record<'ngo' | 'donor', [number, number]> = {
  ngo: [12.9352, 77.6245], // Asha Kiran Foundation, Koramangala 4th Block
  donor: [12.9719, 77.6412], // Annapurna Heritage Kitchen, Indiranagar 100ft Rd
};

function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

// Deterministic scattered lat/lng around the hub based on distanceKm (independent of filter index)
function getCoordinates(
  id: string,
  distanceKm: number,
  hub: [number, number]
): [number, number] {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const angleDeg = ((hash >>> 0) * 137.508) % 360;
  const angleRad = (angleDeg * Math.PI) / 180;
  // ~111 km per degree latitude
  const latOffset = (distanceKm / 111) * Math.sin(angleRad);
  const lngOffset =
    (distanceKm / (111 * Math.cos((hub[0] * Math.PI) / 180))) *
    Math.cos(angleRad);
  return [hub[0] + latOffset, hub[1] + lngOffset];
}

export const LiveFoodRescueMap: React.FC<LiveFoodRescueMapProps> = ({
  compact = false,
  hideFilters = false,
  onMapClick,
  mode = 'ngo',
}) => {
  const { donations, claimRequests, currentUser, partnerNgos, requestClaim } = useApp();
  const pendingDonationIds = useMemo(() => {
    if (!currentUser) return new Set<string>();
    return new Set(
      claimRequests
        .filter((r) => r.ngoId === currentUser.id && r.status === 'Pending')
        .map((r) => r.donationId)
    );
  }, [claimRequests, currentUser]);
  const [claimTarget, setClaimTarget] = useState<FoodDonation | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'All'>('All');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(9999);
  const [showClaimed, setShowClaimed] = useState<boolean>(false);
  const [nowMs] = useState(() => Date.now());

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const uniqueLocations = useMemo(() => {
    const areas = Array.from(new Set(donations.map((d) => d.cityArea).filter(Boolean)));
    return areas.sort();
  }, [donations]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return donations
      .filter((d) => {
        if (!showClaimed) {
          if (d.status !== 'Available') return false;
          const deadlineMs = new Date(d.collectionDeadline).getTime();
          if (!Number.isNaN(deadlineMs) && deadlineMs <= nowMs) return false;
        }
        if (showClaimed && (d.status === 'Collected' || d.status === 'Completed')) return false;
        if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
        if (locationFilter !== 'All' && d.cityArea !== locationFilter) return false;
        if (maxDistanceKm < 9999 && d.distanceKm > maxDistanceKm) return false;
        if (!q) return true;
        return (
          d.foodName.toLowerCase().includes(q) ||
          d.donorName.toLowerCase().includes(q) ||
          d.pickupLocation.toLowerCase().includes(q) ||
          d.cityArea.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [donations, showClaimed, categoryFilter, locationFilter, maxDistanceKm, searchQuery, nowMs]);

  const filteredNgos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return partnerNgos.filter((n) => {
      if (maxDistanceKm < 9999 && n.distanceKm > maxDistanceKm) return false;
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        n.address.toLowerCase().includes(q) ||
        n.organizationType.toLowerCase().includes(q) ||
        n.focusArea.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [partnerNgos, maxDistanceKm, searchQuery]);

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
      center: hubCoords,
      zoom: 13,
      zoomControl: true,
      attributionControl: false,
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
          hubCoords
        );
        const isSelected = selectedDonation?.id === donation.id;
        const isRecommended = idx === 0 && donation.status === 'Available';

        const border = isRecommended ? '#f59e0b' : isSelected ? '#18181b' : '#166534';
        const avatarHtml = donation.imageUrl
          ? `<img src="${donation.imageUrl}" alt="${donation.donorName}" style="width:100%;height:100%;object-fit:cover;border-radius:9999px;" />`
          : `<span style="font-size:12px;font-weight:800;color:#ffffff;">${donation.donorName.slice(0, 2).toUpperCase()}</span>`;

        const pinIcon = L.divIcon({
          className: 'foodsetu-pin-wrapper',
          html: `
            <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-85%);cursor:pointer;">
              ${
                isRecommended
                  ? `<span style="margin-bottom:2px;border-radius:4px;background:#f59e0b;color:#18181b;padding:1px 5px;font-size:9px;font-weight:800;letter-spacing:0.03em;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.2);">RECOMMENDED</span>`
                  : ''
              }
              <div style="width:42px;height:42px;border-radius:9999px;background:#166534;border:3px solid ${border};overflow:hidden;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.28);">
                ${avatarHtml}
              </div>
              <span style="margin-top:3px;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:4px;background:rgba(255,255,255,0.96);color:#18181b;padding:1px 6px;font-size:10px;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,0.15);">${donation.donorName}</span>
              <span style="margin-top:1px;border-radius:4px;background:#122D22;color:#fbbf24;padding:1px 5px;font-size:9px;font-weight:700;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.15);">${donation.quantity} ${donation.unit}</span>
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
        const coords = getCoordinates(ngo.id, ngo.distanceKm, hubCoords);
        const isSelected = selectedNgo?.id === ngo.id;
        const isRecommended = idx === 0;

        const border = isRecommended ? '#f59e0b' : isSelected ? '#18181b' : '#166534';
        const initials = ngo.name
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase();

        const ngoPinContent = ngo.logoUrl
          ? `<img src="${ngo.logoUrl}" alt="${ngo.name}" style="width:100%;height:100%;object-fit:cover;border-radius:9999px;" />`
          : `<span>${initials}</span>`;

        const pinIcon = L.divIcon({
          className: 'foodsetu-pin-wrapper',
          html: `
            <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-85%);cursor:pointer;">
              ${
                isRecommended
                  ? `<span style="margin-bottom:2px;border-radius:4px;background:#f59e0b;color:#18181b;padding:1px 5px;font-size:9px;font-weight:800;letter-spacing:0.03em;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.2);">RECOMMENDED</span>`
                  : ''
              }
              <div style="width:42px;height:42px;border-radius:9999px;background:#122D22;border:3px solid ${border};overflow:hidden;display:flex;align-items:center;justify-content:center;color:#fbbf24;font-size:13px;font-weight:800;box-shadow:0 4px 12px rgba(0,0,0,0.28);">
                ${ngoPinContent}
              </div>
              <span style="margin-top:3px;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:4px;background:rgba(255,255,255,0.96);color:#18181b;padding:1px 6px;font-size:10px;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,0.15);">${ngo.name}</span>
              <span style="margin-top:1px;border-radius:4px;background:#122D22;color:#fbbf24;padding:1px 5px;font-size:9px;font-weight:700;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.15);">${ngo.capacityMeals} meals cap.</span>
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
      {/* Filter & Control Bar */}
      {!hideFilters && (
        <div className="flex flex-col gap-3 rounded-xl border border-stone-200/90 bg-white p-3.5 shadow-2xs lg:flex-row lg:items-center lg:justify-between dark:border-zinc-800 dark:bg-[#111513]">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/50">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            Live Rescue Map
          </div>

          <div className="relative min-w-[220px] flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={mode === 'donor' ? 'Search nearby NGOs...' : 'Search food, donor, or area...'}
              className="min-h-[40px] w-full rounded-lg border border-stone-200 bg-stone-50 pl-9 pr-3 text-sm text-zinc-800 focus:border-[#166534] focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            />
          </div>

          {mode === 'ngo' && (
            <>
              <div className="flex items-center gap-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                <Filter size={14} />
                <select
                  aria-label="Filter by food category"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(e.target.value as FoodCategory | 'All')
                  }
                  className="min-h-[40px] rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm font-medium text-zinc-800 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <option value="All">All Categories</option>
                  {FOOD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Filter by location"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="min-h-[40px] rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm font-medium text-zinc-800 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <option value="All">All Locations</option>
                {uniqueLocations.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </>
          )}

          <select
            aria-label="Filter by maximum distance"
            value={maxDistanceKm}
            onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
            className="min-h-[40px] rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm font-medium text-zinc-800 focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value={9999}>Any distance</option>
            <option value={1}>Within 1 km</option>
            <option value={2.5}>Within 2.5 km</option>
            <option value={5}>Within 5 km</option>
          </select>

          {mode === 'ngo' && (
            <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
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
      )}

      {/* Map + Details Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Real Interactive Leaflet Map */}
        <div
          className={`relative overflow-hidden rounded-xl border border-stone-200/90 bg-stone-100 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900 ${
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
              <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs dark:border-zinc-800 dark:bg-[#111513]">
                {selectedNgo.bannerUrl && (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-stone-100 dark:bg-zinc-900">
                    <img
                      src={selectedNgo.bannerUrl}
                      alt={selectedNgo.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/60 dark:text-emerald-300">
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

                  <div className="mt-3 flex items-center gap-3">
                    {selectedNgo.logoUrl ? (
                      <img
                        src={selectedNgo.logoUrl}
                        alt={`${selectedNgo.name} logo`}
                        className="h-11 w-11 shrink-0 rounded-full border border-stone-200 object-cover dark:border-zinc-700"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#122D22] font-[Manrope] text-xs font-bold text-amber-400">
                        {selectedNgo.name
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')
                          .toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3 className="font-[Manrope] text-lg font-bold leading-tight text-zinc-900 dark:text-zinc-100">
                        {selectedNgo.name}
                      </h3>
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {selectedNgo.organizationType}
                      </p>
                    </div>
                  </div>

                  {/* 5-Star Average Rating */}
                  <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          className={
                            star <= Math.round(selectedNgo.ratingAvg)
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-stone-300 dark:text-zinc-700'
                          }
                        />
                      ))}
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {selectedNgo.ratingAvg.toFixed(1)}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400">
                      ({selectedNgo.ratingCount} ratings)
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    Focus: {selectedNgo.focusArea}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-stone-200/70 bg-stone-50/70 p-3.5 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300">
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
                    {selectedNgo.website && (
                      <div className="col-span-2 flex items-center gap-1.5">
                        <Globe size={14} className="text-[#166534] dark:text-emerald-400" />
                        <a
                          href={selectedNgo.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#166534] underline-offset-2 hover:underline dark:text-emerald-400"
                        >
                          {selectedNgo.website.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    <Link to={`/donor/add?ngo=${selectedNgo.id}`}>
                      <Button
                        variant="primary"
                        className="w-full bg-[#122D22] hover:bg-[#1B4131]"
                        leftIcon={<HeartHandshake size={16} />}
                      >
                        Donate to {selectedNgo.name}
                      </Button>
                    </Link>
                  </div>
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
                  <div className="mt-2 flex items-center gap-1.5 text-xs">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={13}
                          className={
                            star <= 5
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-stone-300 dark:text-zinc-700'
                          }
                        />
                      ))}
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">4.8</span>
                    <span className="text-zinc-500 dark:text-zinc-400">(24 ratings)</span>
                  </div>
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
                  pendingDonationIds.has(selectedDonation.id) ? (
                    <Button
                      variant="outline"
                      className="flex-1 cursor-not-allowed border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300"
                      leftIcon={<CheckCircle2 size={16} />}
                      disabled
                    >
                      Requested
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      className="flex-1"
                      leftIcon={<Sparkles size={16} />}
                      onClick={() => handleClaim(selectedDonation)}
                    >
                      Claim Donation
                    </Button>
                  )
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
