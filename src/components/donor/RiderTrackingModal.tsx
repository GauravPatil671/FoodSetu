import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  User,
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
  initialView?: 'info' | 'chat';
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

export const RiderTrackingModal: React.FC<RiderTrackingModalProps> = ({
  donation,
  ngoName,
  ngoPhone,
  initialView = 'info',
  onClose,
}) => {
  const { currentUser, registeredUsers, claimRequests, isDatabaseConnected, addToast } = useApp();
  const [activeView, setActiveView] = useState<'info' | 'chat'>(initialView);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Reset tab when opening a different donation without setState-in-effect
  const [lastDonationId, setLastDonationId] = useState<string | null>(null);
  if (donation && donation.id !== lastDonationId) {
    setLastDonationId(donation.id);
    setActiveView(initialView);
  }

  const donationId = donation?.id ?? null;

  // Load initial messages & subscribe to live realtime updates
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

    // Demo Mode: load from localStorage & sync across tabs
    setMessages(loadDemoChat(donationId));
    const onStorage = (e: StorageEvent) => {
      if (e.key === getDemoChatKey(donationId)) {
        setMessages(loadDemoChat(donationId));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [donationId, isDatabaseConnected]);

  // Auto-scroll to newest message
  useEffect(() => {
    if (activeView === 'chat') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, activeView]);

  const ngoProfile = useMemo(() => {
    if (!donation) return null;
    if (donation.claimedById) {
      const byId = registeredUsers.find((u) => u.id === donation.claimedById);
      if (byId) return byId;
    }
    const acceptedReq = claimRequests.find(
      (r) => r.donationId === donation.id && r.status === 'Accepted'
    );
    if (acceptedReq) {
      return {
        fullName: undefined,
        organizationName: acceptedReq.ngoName,
        phone: acceptedReq.ngoPhone,
        email: acceptedReq.ngoEmail,
        location: acceptedReq.ngoLocation,
      };
    }
    return null;
  }, [donation, registeredUsers, claimRequests]);

  if (!donation) return null;

  const isNgoViewer = currentUser?.accountType === 'ngo';
  const partnerName =
    ngoProfile?.organizationName || ngoName || donation.claimedByOrg || 'Partner NGO';
  const partnerPhone =
    (isNgoViewer ? donation.donorPhone : ngoProfile?.phone || ngoPhone) || '';
  const partnerEmail =
    (isNgoViewer ? donation.donorEmail : ngoProfile?.email) || '';
  const partnerLocation =
    (isNgoViewer ? donation.pickupLocation : ngoProfile?.location) || '';
  const contactPerson = isNgoViewer
    ? donation.donorName
    : 'fullName' in (ngoProfile ?? {})
    ? (ngoProfile as { fullName?: string }).fullName
    : undefined;

  const handleSendChat = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || !currentUser || sending) return;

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

    // Demo Mode persistence
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: currentUser.id,
      senderRole: currentUser.accountType,
      senderName: currentUser.organizationName,
      message: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => {
      const next = [...prev, newMsg];
      try {
        localStorage.setItem(getDemoChatKey(donation.id), JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
    setChatInput('');
  };

  const telHref = partnerPhone ? `tel:${partnerPhone.replace(/\s+/g, '')}` : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-ngo-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-[#111513]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200/80 bg-[#122D22] px-5 py-4 text-white dark:border-zinc-800">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              {isNgoViewer ? 'Donor Contact' : 'NGO Pickup Contact'}
            </p>
            <h2 id="contact-ngo-title" className="font-[Manrope] text-base font-bold">
              {isNgoViewer ? donation.donorName : partnerName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-emerald-100/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-stone-200/80 bg-stone-50/70 px-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <button
            type="button"
            onClick={() => setActiveView('info')}
            className={`border-b-2 px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              activeView === 'info'
                ? 'border-[#166534] text-[#166534] dark:border-emerald-400 dark:text-emerald-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400'
            }`}
          >
            {isNgoViewer ? 'Donor Information' : 'NGO Information'}
          </button>
          <button
            type="button"
            onClick={() => setActiveView('chat')}
            className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              activeView === 'chat'
                ? 'border-[#166534] text-[#166534] dark:border-emerald-400 dark:text-emerald-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400'
            }`}
          >
            <MessageSquare size={13} />
            Chat {isNgoViewer ? 'Donor' : 'NGO'}
            {messages.length > 0 && (
              <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-[#166534] dark:bg-emerald-950/60 dark:text-emerald-300">
                {messages.length}
              </span>
            )}
          </button>
        </div>

        {activeView === 'info' ? (
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Donation Batch
              </p>
              <p className="mt-0.5 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {donation.foodName} ({donation.quantity} {donation.unit})
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-3 rounded-xl border border-stone-200/80 p-3 dark:border-zinc-800">
                <Building2 size={16} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
                <div>
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Organization
                  </p>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {isNgoViewer ? donation.donorName : partnerName}
                  </p>
                </div>
              </div>

              {contactPerson && !isNgoViewer && (
                <div className="flex items-start gap-3 rounded-xl border border-stone-200/80 p-3 dark:border-zinc-800">
                  <User size={16} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      Contact Person
                    </p>
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {contactPerson}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 rounded-xl border border-stone-200/80 p-3 dark:border-zinc-800">
                <Phone size={16} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
                <div>
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Phone Number
                  </p>
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {partnerPhone || 'Not provided'}
                  </p>
                </div>
              </div>

              {partnerEmail && (
                <div className="flex items-start gap-3 rounded-xl border border-stone-200/80 p-3 dark:border-zinc-800">
                  <Mail size={16} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      Email
                    </p>
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {partnerEmail}
                    </p>
                  </div>
                </div>
              )}

              {partnerLocation && (
                <div className="flex items-start gap-3 rounded-xl border border-stone-200/80 p-3 dark:border-zinc-800">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-[#166534] dark:text-emerald-400" />
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      Location
                    </p>
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {partnerLocation}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              {telHref ? (
                <a href={telHref} className="flex-1">
                  <Button variant="primary" fullWidth leftIcon={<Phone size={15} />}>
                    Call {isNgoViewer ? 'Donor' : 'NGO'}
                  </Button>
                </a>
              ) : (
                <Button variant="primary" fullWidth disabled leftIcon={<Phone size={15} />}>
                  No Phone Available
                </Button>
              )}
              <Button
                variant="outline"
                className="flex-1"
                leftIcon={<MessageSquare size={15} />}
                onClick={() => setActiveView('chat')}
              >
                Chat {isNgoViewer ? 'Donor' : 'NGO'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col p-5" style={{ height: '340px' }}>
            <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
              {loadingChat ? (
                <p className="py-10 text-center text-xs text-zinc-400">
                  Loading messages...
                </p>
              ) : messages.length === 0 ? (
                <p className="py-10 text-center text-xs text-zinc-400">
                  No messages yet. Say hello to coordinate pickup!
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine =
                    msg.senderId === currentUser?.id ||
                    msg.senderRole === currentUser?.accountType;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <span className="mb-0.5 text-[10px] font-medium text-zinc-400">
                        {isMine ? 'You' : msg.senderName}
                      </span>
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          isMine
                            ? 'bg-[#166534] text-white'
                            : 'bg-stone-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100'
                        }`}
                      >
                        {msg.message}
                      </div>
                      <span className="mt-1 text-[10px] text-zinc-400">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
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
              onSubmit={handleSendChat}
              className="mt-3 flex gap-2 border-t border-stone-200/80 pt-3 dark:border-zinc-800"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Message ${isNgoViewer ? donation.donorName : partnerName}...`}
                className="flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <Button type="submit" size="sm" loading={sending} leftIcon={<Send size={13} />}>
                Send
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
