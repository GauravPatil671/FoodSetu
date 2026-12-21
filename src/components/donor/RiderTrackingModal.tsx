import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  ArrowLeft,
  Crosshair,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { FoodDonation } from '../../types';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui/Button';

interface RiderTrackingModalProps {
  donation: FoodDonation | null;
  ngoName?: string;
  ngoPhone?: string;
  initialView?: 'tracking' | 'chat' | 'issue';
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'donor' | 'rider';
  text: string;
  time: string;
}

// Pickup & route waypoints in Bengaluru (Indiranagar -> Koramangala)
const PICKUP_COORDS: [number, number] = [12.9719, 77.6412];
const ROUTE_POINTS: [number, number][] = [
  [12.9525, 77.6285],
  [12.9568, 77.6312],
  [12.9612, 77.6345],
  [12.9655, 77.6378],
  [12.9688, 77.6396],
  PICKUP_COORDS,
];

export const RiderTrackingModal: React.FC<RiderTrackingModalProps> = ({
  donation,
  ngoName,
  ngoPhone,
  initialView = 'tracking',
  onClose,
}) => {
  const { addToast } = useApp();
  const [progress, setProgress] = useState(0); // 0 -> 1 along ROUTE_POINTS
  const [activeView, setActiveView] = useState<'tracking' | 'chat' | 'issue'>(initialView);
  const [issueText, setIssueText] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'rider',
      text: 'Hi! I have left the NGO hub and am on my way to pick up the donation.',
      time: 'Just now',
    },
  ]);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);

  const riderName = 'Rohan Deshmukh';
  const riderPhone = ngoPhone || '+91 98450 77123';
  const partnerNgo = ngoName || donation?.claimedByOrg || 'Partner NGO';

  const etaMins = Math.max(1, Math.ceil((1 - progress) * 6));
  const progressPct = Math.min(100, Math.round(15 + progress * 85));

  // Smoothly advance rider along the route every 120ms
  useEffect(() => {
    if (!donation) return;
    setActiveView(initialView);
    setProgress(0);
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev < 1 ? Math.min(1, prev + 0.012) : 1));
    }, 150);
    return () => window.clearInterval(timer);
  }, [donation?.id]);

  // Compute interpolated lat/lng from progress (0..1)
  const currentRiderCoords: [number, number] = useMemo(() => {
    const totalSegments = ROUTE_POINTS.length - 1;
    const scaled = progress * totalSegments;
    const idx = Math.min(totalSegments - 1, Math.floor(scaled));
    const t = scaled - idx;
    const [lat1, lng1] = ROUTE_POINTS[idx];
    const [lat2, lng2] = ROUTE_POINTS[idx + 1];
    return [lat1 + (lat2 - lat1) * t, lng1 + (lng2 - lng1) * t];
  }, [progress]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!donation || activeView !== 'tracking' || !mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: ROUTE_POINTS[1],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    // Route polyline
    L.polyline(ROUTE_POINTS, {
      color: '#D97706',
      weight: 4,
      opacity: 0.9,
    }).addTo(map);

    // Pickup location marker
    const pickupIcon = L.divIcon({
      className: 'foodsetu-pin-wrapper',
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-90%);">
          <div style="width:28px;height:28px;border-radius:9999px;background:#122D22;border:3px solid #ffffff;display:flex;align-items:center;justify-content:center;color:#fbbf24;font-size:12px;font-weight:800;box-shadow:0 3px 8px rgba(0,0,0,0.3);">P</div>
          <span style="margin-top:2px;border-radius:4px;background:#ffffff;color:#18181b;padding:1px 6px;font-size:10px;font-weight:700;box-shadow:0 1px 4px rgba(0,0,0,0.18);">PICKUP</span>
        </div>
      `,
      iconSize: [0, 0],
    });
    L.marker(PICKUP_COORDS, { icon: pickupIcon }).addTo(map);

    // Rider marker
    const riderIcon = L.divIcon({
      className: 'foodsetu-pin-wrapper',
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
          <div style="width:32px;height:32px;border-radius:9999px;background:#F59E0B;border:3px solid #ffffff;display:flex;align-items:center;justify-content:center;color:#18181b;font-size:11px;font-weight:800;box-shadow:0 3px 10px rgba(245,158,11,0.5);">RD</div>
        </div>
      `,
      iconSize: [0, 0],
    });
    const riderMarker = L.marker(ROUTE_POINTS[0], { icon: riderIcon }).addTo(map);

    mapRef.current = map;
    riderMarkerRef.current = riderMarker;

    return () => {
      map.remove();
      mapRef.current = null;
      riderMarkerRef.current = null;
    };
  }, [donation, activeView]);

  // Move rider marker when currentRiderCoords updates
  useEffect(() => {
    if (riderMarkerRef.current) {
      riderMarkerRef.current.setLatLng(currentRiderCoords);
    }
  }, [currentRiderCoords]);

  const handleRecenter = () => {
    if (mapRef.current) {
      mapRef.current.setView(currentRiderCoords, 14, { animate: true });
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    const nextMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'donor',
      text: trimmed,
      time: 'Now',
    };
    setMessages((prev) => [...prev, nextMsg]);
    setChatInput('');

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `m-reply-${Date.now()}`,
          sender: 'rider',
          text: 'Got it, thank you! See you at the pickup gate shortly.',
          time: 'Now',
        },
      ]);
    }, 900);
  };

  const handleReportIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    addToast({
      type: 'info',
      title: 'Issue reported',
      message: 'Support and the partner NGO have been notified.',
    });
    setIssueText('');
    setActiveView('tracking');
  };

  const orderCode = useMemo(
    () => (donation ? donation.id.toUpperCase() : ''),
    [donation]
  );

  if (!donation) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Rider Tracking"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#F6F7F4] shadow-2xl sm:rounded-3xl dark:bg-[#090B0A]">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3.5 dark:border-zinc-800 dark:bg-[#111513]">
          <div className="flex items-center gap-3">
            {activeView !== 'tracking' ? (
              <button
                type="button"
                onClick={() => setActiveView('tracking')}
                aria-label="Back to live tracking"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 hover:bg-stone-100 cursor-pointer dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <ArrowLeft size={18} />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close rider tracking"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 hover:bg-stone-100 cursor-pointer dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <X size={18} />
              </button>
            )}
            <div>
              <p className="font-[Manrope] text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {activeView === 'chat'
                  ? `Chat with ${riderName}`
                  : activeView === 'issue'
                  ? 'Report Pickup Issue'
                  : `Pickup #${orderCode}`}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {donation.quantity} {donation.unit} • {partnerNgo}
              </p>
            </div>
          </div>

          {activeView === 'tracking' ? (
            <button
              type="button"
              onClick={() => setActiveView('issue')}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              <ShieldAlert size={13} />
              <span>Report Issue</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 hover:bg-stone-100 cursor-pointer dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Full-Window View Switcher */}
        {activeView === 'chat' ? (
          <div className="flex h-[460px] flex-col bg-white dark:bg-[#111513]">
            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === 'donor' ? 'items-end' : 'items-start'
                  }`}
                >
                  <span
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      m.sender === 'donor'
                        ? 'bg-[#122D22] text-white'
                        : 'bg-stone-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {m.text}
                  </span>
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSendMessage}
              className="flex gap-2 border-t border-stone-200 p-3.5 dark:border-zinc-800"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Send pickup instructions..."
                className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:border-[#166534] focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
              <Button type="submit" size="sm" variant="primary" leftIcon={<Send size={13} />}>
                Send
              </Button>
            </form>
          </div>
        ) : activeView === 'issue' ? (
          <form
            onSubmit={handleReportIssue}
            className="flex h-[460px] flex-col justify-between bg-white p-5 dark:bg-[#111513]"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/70 p-3 text-xs font-semibold text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                <AlertTriangle size={16} />
                <span>Report an issue with Pickup #{orderCode}</span>
              </div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Issue Description
              </label>
              <textarea
                rows={6}
                required
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder="Describe the issue (e.g., rider delayed, wrong gate, food packaging concern)..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-900 focus:border-red-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div className="flex gap-2.5 pt-3">
              <Button type="submit" size="md" variant="danger" className="flex-1">
                Submit Issue
              </Button>
              <Button
                type="button"
                size="md"
                variant="outline"
                onClick={() => setActiveView('tracking')}
              >
                Back
              </Button>
            </div>
          </form>
        ) : (
        <div className="flex-1 overflow-y-auto">
          {/* Live Map */}
          <div className="relative h-[230px] w-full bg-stone-200 dark:bg-zinc-900">
            <div ref={mapContainerRef} className="h-full w-full" />
            <button
              type="button"
              onClick={handleRecenter}
              title="Recenter on rider"
              className="absolute bottom-3 left-3 z-[400] flex h-9 w-9 items-center justify-center rounded-full bg-white text-amber-600 shadow-md ring-1 ring-black/10 hover:bg-stone-50 cursor-pointer dark:bg-zinc-900"
            >
              <Crosshair size={16} />
            </button>
          </div>

          {/* Arrival & Progress Sheet */}
          <div className="space-y-4 p-4">
            <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-[#111513]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-[Manrope] text-lg font-extrabold text-zinc-900 dark:text-zinc-50">
                  {progress >= 1
                    ? 'Rider has arrived at pickup!'
                    : `Arriving in ${etaMins} mins`}
                </p>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  ON TIME
                </span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#166534] to-[#F59E0B] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <p className="mt-2.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                Pickup from <strong className="text-zinc-800 dark:text-zinc-200">{donation.pickupLocation}</strong>
              </p>
            </div>

            {/* Rider Card */}
            <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-[#111513]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#122D22] font-[Manrope] text-sm font-bold text-amber-400">
                    RD
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <strong className="text-zinc-900 dark:text-zinc-100">{riderName}</strong> ({partnerNgo}) is on the way to pick up your donation, and will assist over a call if needed.
                  </p>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${riderPhone.replace(/\s+/g, '')}`}
                  onClick={() =>
                    addToast({
                      type: 'info',
                      title: 'Calling rider',
                      message: `Dialing ${riderName} (${riderPhone})...`,
                    })
                  }
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#122D22] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1B4131]"
                >
                  <Phone size={14} />
                  <span>Call Rider</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveView('chat')}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 text-xs font-semibold text-zinc-800 transition-colors hover:bg-stone-100 cursor-pointer dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <MessageSquare size={14} />
                  <span>Chat with Rider</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};
