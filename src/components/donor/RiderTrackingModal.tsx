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
import type { AccountType, FoodDonation } from '../../types';
import { useApp } from '../../context/AppContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { Button } from '../ui/Button';

interface RiderTrackingModalProps {
  donation: FoodDonation | null;
  ngoName?: string;
  ngoPhone?: string;
  initialView?: 'tracking' | 'chat' | 'issue' | 'info';
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderRole: AccountType;
  senderName: string;
  message: string;
  createdAt: string;
}

interface DonationMessageRow {
  id: string;
  donation_id: string;
  sender_id: string;
  sender_role: AccountType;
  sender_name: string;
  message: string;
  created_at: string;
}

function mapChatRow(row: DonationMessageRow): ChatMessage {
  return {
    id: row.id,
    senderId: row.sender_id,
    senderRole: row.sender_role,
    senderName: row.sender_name,
    message: row.message,
    createdAt: row.created_at,
  };
}

function getDemoChatKey(donationId: string): string {
  return `foodsetu_demo_chat_${donationId}`;
}

function loadDemoChat(donationId: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(getDemoChatKey(donationId));
    if (raw) {
      const parsed = JSON.parse(raw) as ChatMessage[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore malformed localStorage
  }
  return [];
}

// Pickup & route waypoints in Mumbai (Bandra West -> Dadar)
const PICKUP_COORDS: [number, number] = [19.0596, 72.8295];
const ROUTE_POINTS: [number, number][] = [
  [19.0178, 72.8478],
  [19.0265, 72.8435],
  [19.0352, 72.8398],
  [19.0441, 72.8362],
  [19.0525, 72.8325],
  PICKUP_COORDS,
];

export const RiderTrackingModal: React.FC<RiderTrackingModalProps> = ({
  donation,
  ngoName,
  ngoPhone,
  initialView = 'tracking',
  onClose,
}) => {
  const { currentUser, isDatabaseConnected, addToast } = useApp();
  const resolvedInitialView: 'tracking' | 'chat' | 'issue' =
    initialView === 'info' ? 'chat' : initialView;

  const [progress, setProgress] = useState(0);
  const [activeView, setActiveView] = useState<'tracking' | 'chat' | 'issue'>(
    resolvedInitialView
  );
  const [issueText, setIssueText] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [lastDonationId, setLastDonationId] = useState<string | null>(null);
  if (donation && donation.id !== lastDonationId) {
    setLastDonationId(donation.id);
    setActiveView(resolvedInitialView);
    setProgress(0);
  }

  const riderName = 'Rohan Deshmukh';
  const riderPhone = ngoPhone || donation?.donorPhone || '+91 98450 77123';
  const partnerNgo = ngoName || donation?.claimedByOrg || 'Partner NGO';

  const etaMins = Math.max(1, Math.ceil((1 - progress) * 6));
  const progressPct = Math.min(100, Math.round(15 + progress * 85));

  const donationId = donation?.id ?? null;

  // Smoothly advance rider along the route every 150ms
  useEffect(() => {
    if (!donationId) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev < 1 ? Math.min(1, prev + 0.012) : 1));
    }, 150);
    return () => window.clearInterval(timer);
  }, [donationId]);

  // Load & subscribe to real-time Supabase chat (or localStorage in Demo Mode)
  useEffect(() => {
    if (!donationId) return;

    if (isSupabaseConfigured && supabase && isDatabaseConnected) {
      let active = true;
      setLoadingChat(true);

      const loadMessages = async () => {
        const { data, error } = await supabase!
          .from('donation_messages')
          .select('*')
          .eq('donation_id', donationId)
          .order('created_at', { ascending: true });

        if (!active) return;
        setLoadingChat(false);
        if (!error && Array.isArray(data)) {
          setMessages((data as DonationMessageRow[]).map(mapChatRow));
        }
      };

      void loadMessages();

      const channel = supabase
        .channel(`donation-chat-${donationId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'donation_messages',
            filter: `donation_id=eq.${donationId}`,
          },
          (payload) => {
            const incoming = mapChatRow(payload.new as DonationMessageRow);
            setMessages((prev) =>
              prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
            );
          }
        )
        .subscribe();

      return () => {
        active = false;
        void supabase!.removeChannel(channel);
      };
    }

    setMessages(loadDemoChat(donationId));
    const onStorage = (e: StorageEvent) => {
      if (e.key === getDemoChatKey(donationId)) {
        setMessages(loadDemoChat(donationId));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [donationId, isDatabaseConnected]);

  useEffect(() => {
    if (activeView === 'chat') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, activeView]);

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
      center: ROUTE_POINTS[2],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    L.polyline(ROUTE_POINTS, {
      color: '#D97706',
      weight: 4,
      opacity: 0.9,
    }).addTo(map);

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

  useEffect(() => {
    if (riderMarkerRef.current) {
      riderMarkerRef.current.setLatLng(currentRiderCoords);
    }
  }, [currentRiderCoords]);

  const handleRecenter = () => {
    if (mapRef.current) {
      mapRef.current.setView(currentRiderCoords, 13, { animate: true });
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || !donation || !currentUser || sending) return;

    if (isSupabaseConfigured && supabase && isDatabaseConnected) {
      setSending(true);
      const { data, error } = await supabase
        .from('donation_messages')
        .insert({
          donation_id: donation.id,
          sender_id: currentUser.id,
          sender_role: currentUser.accountType,
          sender_name: currentUser.organizationName,
          message: trimmed,
        })
        .select('*')
        .single();

      setSending(false);
      if (error || !data) {
        addToast({
          type: 'error',
          title: 'Message failed',
          message: error?.message || 'Ensure supabase/chat_messages.sql has been run.',
        });
        return;
      }

      const mapped = mapChatRow(data as DonationMessageRow);
      setMessages((prev) =>
        prev.some((m) => m.id === mapped.id) ? prev : [...prev, mapped]
      );
      setChatInput('');
      return;
    }

    const nextMsg: ChatMessage = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: currentUser.id,
      senderRole: currentUser.accountType,
      senderName: currentUser.organizationName,
      message: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => {
      const next = [...prev, nextMsg];
      try {
        localStorage.setItem(getDemoChatKey(donation.id), JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
    setChatInput('');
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
    () => (donation ? donation.id.slice(0, 8).toUpperCase() : ''),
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
                  ? `Chat with ${partnerNgo}`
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
              {loadingChat ? (
                <p className="py-10 text-center text-xs text-zinc-400">Loading messages...</p>
              ) : messages.length === 0 ? (
                <p className="py-10 text-center text-xs text-zinc-400">
                  No messages yet. Say hello to coordinate pickup!
                </p>
              ) : (
                messages.map((m) => {
                  const isMine =
                    m.senderId === currentUser?.id ||
                    m.senderRole === currentUser?.accountType;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <span className="mb-0.5 text-[10px] font-medium text-zinc-400">
                        {isMine ? 'You' : m.senderName}
                      </span>
                      <span
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          isMine
                            ? 'bg-[#122D22] text-white'
                            : 'bg-stone-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        {m.message}
                      </span>
                      <span className="mt-1 text-[10px] text-zinc-400">
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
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
              <Button
                type="submit"
                size="sm"
                variant="primary"
                loading={sending}
                leftIcon={<Send size={13} />}
              >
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
                  Pickup from{' '}
                  <strong className="text-zinc-800 dark:text-zinc-200">
                    {donation.pickupLocation}
                  </strong>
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
                      <strong className="text-zinc-900 dark:text-zinc-100">{riderName}</strong> (
                      {partnerNgo}) is on the way to pick up your donation, and will assist over a
                      call if needed.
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
