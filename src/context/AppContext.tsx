import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import type {
  AccountType,
  AppNotification,
  ClaimRequest,
  FoodCategory,
  FoodDonation,
  ToastNotification,
  UserProfile,
  VegType,
} from '../types';
import {
  CATEGORY_IMAGES,
  DEMO_ADMIN_EMAIL,
  DEMO_USERS,
  INITIAL_DONATIONS,
  PARTNER_NGOS,
  type PartnerNgoLocation,
} from '../data/mockData';
import {
  isSupabaseConfigured,
  supabase,
  uploadDataUrlIfNeeded,
} from '../lib/supabase';
import {
  mapClaimRequestRow,
  mapDonationRow,
  mapNotificationRow,
  mapPartnerNgoRow,
  mapProfileRow,
  type ClaimRequestRow,
  type DonationRow,
  type NotificationRow,
  type PartnerNgoRow,
  type ProfileRow,
} from '../lib/mappers';

interface RegisterPayload {
  fullName: string;
  organizationName: string;
  email: string;
  password: string;
  phone: string;
  location: string;
  accountType: AccountType;
}

interface AddDonationPayload {
  foodName: string;
  description: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  prepDate: string;
  prepTime: string;
  pickupLocation: string;
  collectionDeadline: string;
  imageUrl?: string;
  imageUrls?: string[];
  vegType?: VegType;
  targetNgoId?: string;
  targetNgoName?: string;
}

interface PersistedState {
  currentUser: UserProfile | null;
  donations: FoodDonation[];
  registeredUsers: UserProfile[];
  claimRequests?: ClaimRequest[];
  notifications?: AppNotification[];
}

interface AppContextValue {
  currentUser: UserProfile | null;
  donations: FoodDonation[];
  claimRequests: ClaimRequest[];
  notifications: AppNotification[];
  partnerNgos: PartnerNgoLocation[];
  registeredUsers: UserProfile[];
  toasts: ToastNotification[];
  isLoading: boolean;
  isAuthReady: boolean;
  isDatabaseConnected: boolean;
  login: (
    email: string,
    password: string,
    rememberMe: boolean,
    accountTypeHint?: AccountType
  ) => Promise<{ ok: boolean; user?: UserProfile; error?: string }>;
  demoLogin: (accountType: 'donor' | 'ngo') => Promise<UserProfile>;
  resetPassword: (email: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    payload: RegisterPayload
  ) => Promise<{ ok: boolean; user?: UserProfile; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  addDonation: (payload: AddDonationPayload) => Promise<FoodDonation>;
  updateDonation: (
    donationId: string,
    updates: Partial<Pick<AddDonationPayload, 'foodName' | 'description' | 'category' | 'quantity' | 'unit' | 'pickupLocation' | 'collectionDeadline'>>
  ) => Promise<boolean>;
  claimDonation: (donationId: string) => Promise<{ ok: boolean; message: string }>;
  requestClaim: (
    donationId: string,
    requestedQuantity: number,
    note?: string
  ) => Promise<{ ok: boolean; message: string }>;
  cancelClaimRequest: (requestId: string) => Promise<void>;
  acceptClaimRequest: (requestId: string) => Promise<void>;
  rejectClaimRequest: (requestId: string) => Promise<void>;
  markPickedUp: (donationId: string) => Promise<void>;
  confirmHandover: (donationId: string, otp?: string) => Promise<boolean>;
  submitFeedback: (
    donationId: string,
    role: 'donor' | 'ngo',
    feedback: string
  ) => Promise<void>;
  acceptDirectOffer: (donationId: string) => Promise<void>;
  rejectDirectOffer: (donationId: string) => Promise<void>;
  markAllNotificationsRead: (role: AccountType) => void;
  markCollected: (donationId: string) => Promise<void>;
  cancelDonation: (donationId: string) => Promise<void>;
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'foodsetu_app_state_v1';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isDemoUser(user: UserProfile | null | undefined): boolean {
  if (!user) return false;
  return !UUID_REGEX.test(user.id);
}

const DONATION_SELECT = `
  *,
  donor:profiles!donations_donor_id_fkey(organization_name, organization_type, phone, email),
  claimer:profiles!donations_claimed_by_id_fkey(organization_name)
`;

const CLAIM_REQUEST_SELECT = `
  *,
  ngo:profiles!claim_requests_ngo_id_fkey(organization_name, phone, email, location)
`;

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL_CLAIM_REQUESTS: ClaimRequest[] = [
  {
    id: 'req-demo-1',
    donationId: 'don-101',
    ngoId: 'user-ngo-1',
    ngoName: 'Asha Kiran Foundation',
    ngoPhone: '+91 99012 74520',
    ngoEmail: 'aarav@ashakiran.example',
    ngoLocation: 'Koramangala 4th Block, Bengaluru',
    requestedQuantity: 65,
    note: 'Our volunteer van can arrive within 30 minutes.',
    status: 'Pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
];

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-demo-donor-1',
    role: 'donor',
    title: 'New Claim Request',
    message:
      'Asha Kiran Foundation requested 65 Meals of Vegetable Pulao, Dal Tadka & Rotis.',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 'notif-demo-ngo-1',
    role: 'ngo',
    title: 'New Surplus Nearby',
    message:
      'Annapurna Heritage Kitchen posted 65 Meals of Vegetable Pulao, Dal Tadka & Rotis.',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
];

function loadInitialState(): PersistedState {
  if (isSupabaseConfigured) {
    return {
      currentUser: null,
      donations: [],
      registeredUsers: [],
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.donations) && parsed.donations.length > 0) {
        return {
          currentUser: parsed.currentUser ?? null,
          donations: parsed.donations,
          registeredUsers:
            Array.isArray(parsed.registeredUsers) && parsed.registeredUsers.length > 0
              ? parsed.registeredUsers
              : [DEMO_USERS.donor, DEMO_USERS.ngo],
          claimRequests:
            Array.isArray(parsed.claimRequests) && parsed.claimRequests.length > 0
              ? parsed.claimRequests
              : INITIAL_CLAIM_REQUESTS,
          notifications:
            Array.isArray(parsed.notifications) && parsed.notifications.length > 0
              ? parsed.notifications
              : INITIAL_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // Ignore malformed localStorage and fall back to defaults
  }
  return {
    currentUser: null,
    donations: INITIAL_DONATIONS,
    registeredUsers: [DEMO_USERS.donor, DEMO_USERS.ngo],
    claimRequests: INITIAL_CLAIM_REQUESTS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [partnerNgos, setPartnerNgos] = useState<PartnerNgoLocation[]>(PARTNER_NGOS);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(!isSupabaseConfigured);
  const isDemoUserRef = useRef(isDemoUser(state.currentUser));

  useEffect(() => {
    isDemoUserRef.current = isDemoUser(state.currentUser);
  }, [state.currentUser]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastNotification, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  // Persist local demo state only when Supabase is not configured
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const fetchSupabaseData = useCallback(async (userId?: string) => {
    if (!supabase) return null;

    const [
      { data: donationsData },
      { data: profilesData },
      { data: claimRequestsData },
      { data: notificationsData },
      { data: partnerNgosData },
    ] = await Promise.all([
      supabase
        .from('donations')
        .select(DONATION_SELECT)
        .order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('*')
        .order('joined_date', { ascending: false }),
      supabase
        .from('claim_requests')
        .select(CLAIM_REQUEST_SELECT)
        .order('created_at', { ascending: false }),
      supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('partner_ngos')
        .select('*')
        .order('distance_km', { ascending: true }),
    ]);

    const mappedDonations = Array.isArray(donationsData)
      ? (donationsData as DonationRow[]).map(mapDonationRow)
      : [];
    const mappedProfiles = Array.isArray(profilesData)
      ? (profilesData as ProfileRow[]).map(mapProfileRow)
      : [];
    const mappedClaimRequests = Array.isArray(claimRequestsData)
      ? (claimRequestsData as ClaimRequestRow[]).map(mapClaimRequestRow)
      : [];
    const mappedNotifications = Array.isArray(notificationsData)
      ? (notificationsData as NotificationRow[]).map(mapNotificationRow)
      : [];

    if (Array.isArray(partnerNgosData) && partnerNgosData.length > 0) {
      setPartnerNgos((partnerNgosData as PartnerNgoRow[]).map(mapPartnerNgoRow));
    }

    const activeProfile = userId
      ? mappedProfiles.find((p) => p.id === userId) ?? null
      : null;

    setState((prev) => ({
      currentUser: userId ? activeProfile ?? prev.currentUser : prev.currentUser,
      donations: mappedDonations,
      registeredUsers: mappedProfiles,
      claimRequests: mappedClaimRequests,
      notifications: mappedNotifications,
    }));

    return activeProfile;
  }, []);

  // Initialize Supabase session & live realtime sync
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let mounted = true;

    const bootstrap = async () => {
      try {
        const { data } = await supabase!.auth.getSession();
        const uid = data.session?.user?.id;
        if (uid && mounted) {
          await fetchSupabaseData(uid);
        }
      } finally {
        if (mounted) {
          setIsAuthReady(true);
        }
      }
    };
    void bootstrap();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;
        const uid = session?.user?.id;
        if (uid) {
          await fetchSupabaseData(uid);
        } else {
          setState((prev) =>
            isDemoUser(prev.currentUser)
              ? prev
              : { currentUser: null, donations: [], registeredUsers: [] }
          );
        }
      }
    );

    const handleRealtimeChange = () => {
      if (isDemoUserRef.current) return;
      void fetchSupabaseData();
    };

    const channel = supabase
      .channel('foodsetu-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'donations' },
        handleRealtimeChange
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'claim_requests' },
        handleRealtimeChange
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        handleRealtimeChange
      )
      .subscribe();

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
      void supabase!.removeChannel(channel);
    };
  }, [fetchSupabaseData]);

  const simulateDelay = (ms = 320) => new Promise((resolve) => setTimeout(resolve, ms));

  const login = async (
    email: string,
    password: string,
    _rememberMe: boolean,
    accountTypeHint?: AccountType
  ) => {
    setIsLoading(true);
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password || password.length < 6) {
      setIsLoading(false);
      return {
        ok: false,
        error: 'Please enter a valid email and a password of at least 6 characters.',
      };
    }

    // Live Supabase Auth
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error || !data.user) {
        setIsLoading(false);
        return {
          ok: false,
          error: error?.message || 'Invalid email or password.',
        };
      }

      const profile = await fetchSupabaseData(data.user.id);
      if (!profile) {
        setIsLoading(false);
        return {
          ok: false,
          error: 'Account profile could not be loaded. Ensure supabase/schema.sql has been run.',
        };
      }

      setIsLoading(false);
      addToast({
        type: 'success',
        title: 'Welcome back',
        message: `Signed in as ${profile.organizationName}.`,
      });
      return { ok: true, user: profile };
    }

    // Local Demo Fallback
    await simulateDelay(400);

    if (normalizedEmail === DEMO_ADMIN_EMAIL.toLowerCase()) {
      setIsLoading(false);
      return {
        ok: false,
        error: 'Admin login requires an authenticated Supabase admin account.',
      };
    }

    const existing = state.registeredUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (existing) {
      setState((prev) => ({ ...prev, currentUser: existing }));
      setIsLoading(false);
      addToast({
        type: 'success',
        title: 'Welcome back',
        message: `Signed in as ${existing.organizationName}.`,
      });
      return { ok: true, user: existing };
    }

    const inferredRole: 'donor' | 'ngo' =
      accountTypeHint === 'ngo' || accountTypeHint === 'donor'
        ? accountTypeHint
        : normalizedEmail.includes('ngo') ||
            normalizedEmail.includes('trust') ||
            normalizedEmail.includes('foundation')
          ? 'ngo'
          : 'donor';

    const baseTemplate = DEMO_USERS[inferredRole];
    const namePart = normalizedEmail.split('@')[0].replace(/[._-]+/g, ' ');
    const formattedName = namePart
      .split(' ')
      .filter(Boolean)
      .map((s) => s[0].toUpperCase() + s.slice(1))
      .join(' ');

    const sessionUser: UserProfile = {
      ...baseTemplate,
      id: `user-${Date.now()}`,
      fullName: formattedName || baseTemplate.fullName,
      email: normalizedEmail,
    };

    setState((prev) => ({
      ...prev,
      currentUser: sessionUser,
      registeredUsers: [...prev.registeredUsers, sessionUser],
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Signed in successfully',
      message: `Redirecting to your ${inferredRole === 'donor' ? 'Donor' : 'NGO'} dashboard.`,
    });
    return { ok: true, user: sessionUser };
  };

  const demoLogin = async (accountType: 'donor' | 'ngo') => {
    setIsLoading(true);
    await simulateDelay(260);
    const demoUser =
      (isDemoUser(state.currentUser)
        ? state.registeredUsers.find((u) => u.id === DEMO_USERS[accountType].id)
        : undefined) ?? DEMO_USERS[accountType];

    setState((prev) => {
      const alreadyInDemo = isDemoUser(prev.currentUser);
      return {
        currentUser: demoUser,
        donations:
          alreadyInDemo && prev.donations.length > 0
            ? prev.donations
            : INITIAL_DONATIONS,
        registeredUsers:
          alreadyInDemo && prev.registeredUsers.length > 0
            ? prev.registeredUsers
            : [DEMO_USERS.donor, DEMO_USERS.ngo],
        claimRequests:
          alreadyInDemo && (prev.claimRequests?.length ?? 0) > 0
            ? prev.claimRequests
            : INITIAL_CLAIM_REQUESTS,
        notifications:
          alreadyInDemo && (prev.notifications?.length ?? 0) > 0
            ? prev.notifications
            : INITIAL_NOTIFICATIONS,
      };
    });

    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut();
    }

    setIsLoading(false);
    addToast({
      type: 'info',
      title: `Demo ${accountType === 'donor' ? 'Donor' : 'NGO'} Mode`,
      message: `Signed in as ${demoUser.organizationName}.`,
    });
    return demoUser;
  };

  const register = async (payload: RegisterPayload) => {
    setIsLoading(true);
    const normalizedEmail = payload.email.trim().toLowerCase();
    const safeAccountType: 'donor' | 'ngo' =
      payload.accountType === 'ngo' ? 'ngo' : 'donor';

    // Live Supabase Registration
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: payload.password,
        options: {
          data: {
            full_name: payload.fullName.trim(),
            organization_name: payload.organizationName.trim(),
            organization_type:
              safeAccountType === 'donor'
                ? 'Food Establishment'
                : 'Recipient NGO / Trust',
            phone: payload.phone.trim(),
            location: payload.location.trim(),
            account_type: safeAccountType,
          },
        },
      });

      if (error || !data.user) {
        setIsLoading(false);
        return {
          ok: false,
          error: error?.message || 'Could not create account.',
        };
      }

      if (!data.session) {
        setIsLoading(false);
        addToast({
          type: 'info',
          title: 'Confirm your email',
          message: 'Account created! Please check your inbox to verify before signing in.',
        });
        return {
          ok: false,
          error: 'Please verify your email address from the confirmation link we sent you, then log in.',
        };
      }

      const profile = await fetchSupabaseData(data.user.id);
      setIsLoading(false);
      if (!profile) {
        return {
          ok: false,
          error: 'Profile setup pending. Please try logging in again.',
        };
      }
      addToast({
        type: 'success',
        title: 'Account created',
        message: `Welcome to FoodSetu, ${profile.organizationName}!`,
      });
      return { ok: true, user: profile };
    }

    // Local Demo Fallback
    await simulateDelay(420);

    const alreadyExists =
      normalizedEmail === DEMO_ADMIN_EMAIL.toLowerCase() ||
      state.registeredUsers.some((u) => u.email.toLowerCase() === normalizedEmail);

    if (alreadyExists) {
      setIsLoading(false);
      return {
        ok: false,
        error: 'An account with this email already exists. Please log in instead.',
      };
    }

    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      fullName: payload.fullName.trim(),
      organizationName: payload.organizationName.trim(),
      organizationType:
        safeAccountType === 'donor'
          ? 'Food Establishment'
          : 'Recipient NGO / Trust',
      email: normalizedEmail,
      phone: payload.phone.trim(),
      location: payload.location.trim(),
      accountType: safeAccountType,
      avatarUrl: '',
      joinedDate: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      currentUser: newUser,
      registeredUsers: [...prev.registeredUsers, newUser],
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Account created',
      message: `Welcome to FoodSetu, ${newUser.organizationName}!`,
    });
    return { ok: true, user: newUser };
  };

  const resetPassword = async (email: string) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      addToast({
        type: 'error',
        title: 'Invalid email',
        message: 'Please enter a valid organization email address.',
      });
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) {
        addToast({
          type: 'error',
          title: 'Reset failed',
          message: error.message,
        });
        return { ok: false, error: error.message };
      }
      addToast({
        type: 'success',
        title: 'Reset email sent',
        message: `Check ${trimmed} for your password reset link.`,
      });
      return { ok: true };
    }

    addToast({
      type: 'info',
      title: 'Reset instructions simulated',
      message: `Demo mode: password reset link prepared for ${trimmed}.`,
    });
    return { ok: true };
  };

  const logout = () => {
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut();
    }
    setState((prev) => ({ ...prev, currentUser: null }));
    addToast({
      type: 'info',
      title: 'Logged out',
      message: 'You have been signed out safely.',
    });
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    setIsLoading(true);

    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const uploadedAvatar = updates.avatarUrl
        ? await uploadDataUrlIfNeeded(
            'avatars',
            state.currentUser.id,
            updates.avatarUrl,
            state.currentUser.avatarUrl
          )
        : state.currentUser.avatarUrl;

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: updates.fullName ?? state.currentUser.fullName,
          organization_name:
            updates.organizationName ?? state.currentUser.organizationName,
          phone: updates.phone ?? state.currentUser.phone,
          location: updates.location ?? state.currentUser.location,
          avatar_url: uploadedAvatar,
          updated_at: new Date().toISOString(),
        })
        .eq('id', state.currentUser.id);

      setIsLoading(false);
      if (error) {
        addToast({
          type: 'error',
          title: 'Update failed',
          message: error.message,
        });
        return;
      }

      await fetchSupabaseData(state.currentUser.id);
      addToast({
        type: 'success',
        title: 'Profile updated',
        message: 'Your organization details have been saved.',
      });
      return;
    }

    await simulateDelay(300);
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updatedUser = { ...prev.currentUser, ...updates };
      return {
        ...prev,
        currentUser: updatedUser,
        registeredUsers: prev.registeredUsers.map((u) =>
          u.id === updatedUser.id ? updatedUser : u
        ),
        donations: prev.donations.map((d) =>
          d.donorId === updatedUser.id
            ? {
                ...d,
                donorName: updatedUser.organizationName,
                donorPhone: updatedUser.phone,
                donorEmail: updatedUser.email,
              }
            : d
        ),
      };
    });
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Profile updated',
      message: 'Your organization details have been saved.',
    });
  };

  const addDonation = async (payload: AddDonationPayload) => {
    setIsLoading(true);
    const activeDonor = state.currentUser ?? DEMO_USERS.donor;
    const cityArea =
      payload.pickupLocation.split(',').slice(-2, -1)[0]?.trim() ||
      payload.pickupLocation.split(',')[0]?.trim() ||
      'Central Zone';

    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const imageUrl = await uploadDataUrlIfNeeded(
        'food-images',
        state.currentUser.id,
        payload.imageUrl,
        CATEGORY_IMAGES[payload.category]
      );

      const { data, error } = await supabase
        .from('donations')
        .insert({
          donor_id: state.currentUser.id,
          food_name: payload.foodName.trim(),
          description: payload.description.trim(),
          category: payload.category,
          quantity: payload.quantity,
          unit: payload.unit,
          prep_date: payload.prepDate,
          prep_time: payload.prepTime,
          pickup_location: payload.pickupLocation.trim(),
          city_area: cityArea,
          collection_deadline: new Date(payload.collectionDeadline).toISOString(),
          image_url: imageUrl,
          status: 'Available',
          distance_km: Number((1.2 + Math.random() * 4.5).toFixed(1)),
          dietary_notes: 'Freshly listed surplus',
          packaging_type: 'Hygienic food-grade containers',
          target_ngo_id:
            payload.targetNgoId && UUID_REGEX.test(payload.targetNgoId)
              ? payload.targetNgoId
              : null,
          target_ngo_name: payload.targetNgoName?.trim() || null,
        })
        .select(DONATION_SELECT)
        .single();

      setIsLoading(false);
      if (error || !data) {
        addToast({
          type: 'error',
          title: 'Could not publish donation',
          message: error?.message || 'Please try again.',
        });
        throw new Error(error?.message || 'Insert failed');
      }

      const mapped = mapDonationRow(data as DonationRow);
      setState((prev) => ({
        ...prev,
        donations: [mapped, ...prev.donations.filter((d) => d.id !== mapped.id)],
      }));
      addToast({
        type: 'success',
        title: 'Donation published',
        message: `${mapped.foodName} is now visible to nearby NGOs.`,
      });
      return mapped;
    }

    await simulateDelay(380);
    const newDonation: FoodDonation = {
      id: `don-${Date.now().toString().slice(-5)}`,
      donorId: activeDonor.id,
      donorName: activeDonor.organizationName,
      donorOrgType: activeDonor.organizationType,
      donorPhone: activeDonor.phone,
      donorEmail: activeDonor.email,
      foodName: payload.foodName.trim(),
      description: payload.description.trim(),
      category: payload.category,
      quantity: payload.quantity,
      unit: payload.unit,
      prepDate: payload.prepDate,
      prepTime: payload.prepTime,
      pickupLocation: payload.pickupLocation.trim(),
      cityArea,
      collectionDeadline: payload.collectionDeadline,
      imageUrl: payload.imageUrl || CATEGORY_IMAGES[payload.category],
      imageUrls: payload.imageUrls,
      vegType: payload.vegType,
      status: 'Available',
      createdAt: new Date().toISOString(),
      distanceKm: Number((1.2 + Math.random() * 4.5).toFixed(1)),
      dietaryNotes: 'Freshly listed surplus',
      packagingType: 'Hygienic food-grade containers',
    };

    setState((prev) => ({
      ...prev,
      donations: [newDonation, ...prev.donations],
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Donation published',
      message: `${newDonation.foodName} is now visible to nearby NGOs.`,
    });
    return newDonation;
  };

  const updateDonation = async (
    donationId: string,
    updates: Partial<Pick<AddDonationPayload, 'foodName' | 'description' | 'category' | 'quantity' | 'unit' | 'pickupLocation' | 'collectionDeadline'>>
  ): Promise<boolean> => {
    setIsLoading(true);
    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const dbUpdates: Record<string, unknown> = {};
      if (updates.foodName !== undefined) dbUpdates.food_name = updates.foodName.trim();
      if (updates.description !== undefined) dbUpdates.description = updates.description.trim();
      if (updates.category !== undefined) dbUpdates.category = updates.category;
      if (updates.quantity !== undefined) dbUpdates.quantity = updates.quantity;
      if (updates.unit !== undefined) dbUpdates.unit = updates.unit;
      if (updates.pickupLocation !== undefined) {
        dbUpdates.pickup_location = updates.pickupLocation.trim();
      }
      if (updates.collectionDeadline !== undefined) {
        dbUpdates.collection_deadline = new Date(updates.collectionDeadline).toISOString();
      }

      const { error } = await supabase
        .from('donations')
        .update(dbUpdates)
        .eq('id', donationId)
        .eq('donor_id', state.currentUser.id)
        .eq('status', 'Available');

      setIsLoading(false);
      if (error) {
        addToast({
          type: 'error',
          title: 'Update failed',
          message: error.message,
        });
        return false;
      }

      await fetchSupabaseData(state.currentUser.id);
      addToast({
        type: 'success',
        title: 'Donation updated',
        message: 'Your listing details have been updated.',
      });
      return true;
    }

    await simulateDelay(260);
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId && d.status === 'Available'
          ? {
              ...d,
              ...(updates.foodName !== undefined ? { foodName: updates.foodName.trim() } : {}),
              ...(updates.description !== undefined ? { description: updates.description.trim() } : {}),
              ...(updates.category !== undefined ? { category: updates.category } : {}),
              ...(updates.quantity !== undefined ? { quantity: updates.quantity } : {}),
              ...(updates.unit !== undefined ? { unit: updates.unit } : {}),
              ...(updates.pickupLocation !== undefined ? { pickupLocation: updates.pickupLocation.trim() } : {}),
              ...(updates.collectionDeadline !== undefined ? { collectionDeadline: updates.collectionDeadline } : {}),
            }
          : d
      ),
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Donation updated',
      message: 'Your listing details have been updated.',
    });
    return true;
  };

  const claimDonation = async (donationId: string) => {
    setIsLoading(true);
    const activeNgo = state.currentUser ?? DEMO_USERS.ngo;

    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { data, error } = await supabase.rpc('claim_donation', {
        p_donation_id: donationId,
      });

      if (error || !data) {
        setIsLoading(false);
        const message =
          error?.message || 'This donation has already been claimed by an organization.';
        addToast({
          type: 'error',
          title: 'Could not claim donation',
          message,
        });
        return { ok: false, message };
      }

      await fetchSupabaseData(state.currentUser?.id);
      setIsLoading(false);
      addToast({
        type: 'success',
        title: 'Donation claimed!',
        message: `Pickup reserved for ${activeNgo.organizationName}. Please collect before the deadline.`,
      });
      return { ok: true, message: 'Donation claimed successfully.' };
    }

    await simulateDelay(350);
    const target = state.donations.find((d) => d.id === donationId);

    if (!target) {
      setIsLoading(false);
      addToast({
        type: 'error',
        title: 'Donation not found',
        message: 'This food listing could not be found.',
      });
      return { ok: false, message: 'Donation not found.' };
    }

    if (target.status !== 'Available') {
      setIsLoading(false);
      addToast({
        type: 'error',
        title: 'Already claimed',
        message: 'This donation has already been claimed by an organization.',
      });
      return { ok: false, message: 'Donation is already claimed.' };
    }

    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Claimed',
              claimedById: activeNgo.id,
              claimedByOrg: activeNgo.organizationName,
              claimedAt: new Date().toISOString(),
              pickupOtp: String(Math.floor(1000 + Math.random() * 9000)),
            }
          : d
      ),
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Donation claimed!',
      message: `Pickup reserved for ${activeNgo.organizationName}. Please collect before the deadline.`,
    });
    return { ok: true, message: 'Donation claimed successfully.' };
  };

  const markCollected = async (donationId: string) => {
    setIsLoading(true);

    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { error } = await supabase
        .from('donations')
        .update({
          status: 'Collected',
          collected_at: new Date().toISOString(),
        })
        .eq('id', donationId);

      setIsLoading(false);
      if (error) {
        addToast({
          type: 'error',
          title: 'Update failed',
          message: error.message,
        });
        return;
      }

      await fetchSupabaseData(state.currentUser?.id);
      addToast({
        type: 'success',
        title: 'Marked as collected',
        message: 'Great job! This surplus food collection is now complete.',
      });
      return;
    }

    await simulateDelay(300);
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Collected',
              collectedAt: new Date().toISOString(),
            }
          : d
      ),
    }));
    setIsLoading(false);
    addToast({
      type: 'success',
      title: 'Marked as collected',
      message: 'Great job! This surplus food collection is now complete.',
    });
  };

  const cancelDonation = async (donationId: string) => {
    setIsLoading(true);

    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { error } = await supabase.from('donations').delete().eq('id', donationId);
      setIsLoading(false);
      if (error) {
        addToast({
          type: 'error',
          title: 'Delete failed',
          message: error.message,
        });
        return;
      }

      setState((prev) => ({
        ...prev,
        donations: prev.donations.filter((d) => d.id !== donationId),
      }));
      addToast({
        type: 'info',
        title: 'Listing removed',
        message: 'The donation listing has been removed.',
      });
      return;
    }

    await simulateDelay(260);
    setState((prev) => ({
      ...prev,
      donations: prev.donations.filter((d) => d.id !== donationId),
    }));
    setIsLoading(false);
    addToast({
      type: 'info',
      title: 'Listing removed',
      message: 'The donation listing has been removed.',
    });
  };

  const resetDemoData = () => {
    if (isSupabaseConfigured && !isDemoUser(state.currentUser)) {
      void fetchSupabaseData(state.currentUser?.id);
      addToast({
        type: 'info',
        title: 'Data refreshed',
        message: 'Synced latest listings from Supabase.',
      });
      return;
    }
    setState((prev) => ({
      ...prev,
      donations: INITIAL_DONATIONS,
      claimRequests: [],
    }));
    addToast({
      type: 'info',
      title: 'Sample data restored',
      message: 'Demo food donation listings have been reset.',
    });
  };

  const requestClaim = async (
    donationId: string,
    requestedQuantity: number,
    note?: string
  ): Promise<{ ok: boolean; message: string }> => {
    const ngo = state.currentUser;
    if (!ngo) return { ok: false, message: 'Please log in as an NGO first.' };

    const target = state.donations.find((d) => d.id === donationId);
    if (!target || (target.status !== 'Available' && target.status !== 'Pending')) {
      return { ok: false, message: 'This donation is no longer open for requests.' };
    }

    // Live Supabase claim request persistence + donor notification
    if (isSupabaseConfigured && supabase && !isDemoUser(ngo)) {
      const { data: insertedReq, error } = await supabase
        .from('claim_requests')
        .insert({
          donation_id: donationId,
          ngo_id: ngo.id,
          requested_quantity: requestedQuantity,
          note: note?.trim() || null,
          status: 'Pending',
        })
        .select(CLAIM_REQUEST_SELECT)
        .single();

      if (error || !insertedReq) {
        const isDuplicate = error?.code === '23505';
        addToast({
          type: isDuplicate ? 'info' : 'error',
          title: isDuplicate ? 'Request already pending' : 'Could not send request',
          message: isDuplicate
            ? 'You already have a pending claim request for this donation.'
            : error?.message || 'Please ensure claim_requests table migration has been run.',
        });
        return {
          ok: false,
          message: isDuplicate ? 'Request already pending.' : error?.message || 'Failed.',
        };
      }

      // Donor notification is created server-side by trg_claim_request_notify trigger.
      const mappedReq = mapClaimRequestRow(insertedReq as ClaimRequestRow);
      setState((prev) => ({
        ...prev,
        claimRequests: [
          mappedReq,
          ...(prev.claimRequests ?? []).filter((r) => r.id !== mappedReq.id),
        ],
      }));

      addToast({
        type: 'success',
        title: 'Claim request sent',
        message: `Sent to ${target.donorName} for approval.`,
      });
      return { ok: true, message: 'Claim request submitted.' };
    }

    const existing = (state.claimRequests ?? []).find(
      (r) => r.donationId === donationId && r.ngoId === ngo.id && r.status === 'Pending'
    );
    if (existing) {
      addToast({
        type: 'info',
        title: 'Request already pending',
        message: 'You already have a pending claim request for this donation.',
      });
      return { ok: false, message: 'Request already pending.' };
    }

    const newReq: ClaimRequest = {
      id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      donationId,
      ngoId: ngo.id,
      ngoName: ngo.organizationName,
      ngoPhone: ngo.phone,
      ngoEmail: ngo.email,
      ngoLocation: ngo.location,
      requestedQuantity,
      note: note?.trim() || undefined,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    const pushNotif = (role: AccountType, title: string, message: string): AppNotification => ({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    });

    setState((prev) => ({
      ...prev,
      claimRequests: [newReq, ...(prev.claimRequests ?? [])],
      notifications: [
        pushNotif('ngo', 'Claim Request Sent', `Requested ${requestedQuantity} ${target.unit} of ${target.foodName} from ${target.donorName}.`),
        pushNotif('donor', 'New Claim Request', `${ngo.organizationName} requested ${requestedQuantity} ${target.unit} of ${target.foodName}.`),
        ...(prev.notifications ?? []),
      ],
    }));

    addToast({
      type: 'success',
      title: 'Claim request sent',
      message: `Sent to ${target.donorName} for approval.`,
    });
    return { ok: true, message: 'Claim request submitted.' };
  };

  const cancelClaimRequest = async (requestId: string) => {
    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { error } = await supabase
        .from('claim_requests')
        .update({ status: 'Cancelled' })
        .eq('id', requestId);

      if (error) {
        addToast({
          type: 'error',
          title: 'Could not cancel request',
          message: error.message,
        });
        return;
      }
      await fetchSupabaseData();
      addToast({
        type: 'info',
        title: 'Request cancelled',
        message: 'Your pending claim request has been cancelled.',
      });
      return;
    }

    setState((prev) => ({
      ...prev,
      claimRequests: (prev.claimRequests ?? []).map((r) =>
        r.id === requestId
          ? { ...r, status: 'Cancelled', updatedAt: new Date().toISOString() }
          : r
      ),
    }));
    addToast({
      type: 'info',
      title: 'Request cancelled',
      message: 'Your pending claim request has been cancelled.',
    });
  };

  const acceptClaimRequest = async (requestId: string) => {
    const req = (state.claimRequests ?? []).find((r) => r.id === requestId);
    if (!req) return;

    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { data, error } = await supabase.rpc('accept_claim_request', {
        p_request_id: requestId,
      });

      if (error || !data) {
        addToast({
          type: 'error',
          title: 'Could not accept request',
          message: error?.message || 'This request or donation is no longer available.',
        });
        await fetchSupabaseData();
        return;
      }

      await fetchSupabaseData();
      addToast({
        type: 'success',
        title: 'Request accepted',
        message: `Donation claimed by ${req.ngoName}. Other pending requests were declined.`,
      });
      return;
    }

    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      claimRequests: (prev.claimRequests ?? []).map((r) => {
        if (r.id === requestId) return { ...r, status: 'Accepted', updatedAt: now };
        if (r.donationId === req.donationId && r.status === 'Pending') {
          return { ...r, status: 'Rejected', updatedAt: now };
        }
        return r;
      }),
      donations: prev.donations.map((d) =>
        d.id === req.donationId
          ? {
              ...d,
              status: 'Reserved',
              claimedById: req.ngoId,
              claimedByOrg: req.ngoName,
              claimedAt: now,
              pickupOtp: String(Math.floor(1000 + Math.random() * 9000)),
            }
          : d
      ),
      notifications: [
        {
          id: `notif-${Date.now()}-acc`,
          role: 'ngo',
          title: 'Claim Request Accepted',
          message: `Your request for ${req.requestedQuantity} units was accepted! Food is now Reserved for ${req.ngoName}.`,
          read: false,
          createdAt: now,
        },
        ...(prev.notifications ?? []),
      ],
    }));

    addToast({
      type: 'success',
      title: 'Request accepted',
      message: `Donation reserved for ${req.ngoName}. Other pending requests were declined.`,
    });
  };

  const rejectClaimRequest = async (requestId: string) => {
    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { error } = await supabase
        .from('claim_requests')
        .update({ status: 'Rejected' })
        .eq('id', requestId);

      if (error) {
        addToast({
          type: 'error',
          title: 'Could not reject request',
          message: error.message,
        });
        return;
      }

      // NGO decline notification is created server-side by trg_claim_request_notify trigger.
      await fetchSupabaseData();
      addToast({
        type: 'info',
        title: 'Request rejected',
        message: 'The NGO claim request has been declined.',
      });
      return;
    }

    setState((prev) => ({
      ...prev,
      claimRequests: (prev.claimRequests ?? []).map((r) =>
        r.id === requestId
          ? { ...r, status: 'Rejected', updatedAt: new Date().toISOString() }
          : r
      ),
    }));
    addToast({
      type: 'info',
      title: 'Request rejected',
      message: 'The NGO claim request has been declined.',
    });
  };

  const markPickedUp = async (donationId: string) => {
    const now = new Date().toISOString();
    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { error } = await supabase
        .from('donations')
        .update({ status: 'Picked Up', picked_up_at: now })
        .eq('id', donationId);

      if (error) {
        addToast({
          type: 'error',
          title: 'Could not update status',
          message: error.message,
        });
        return;
      }

      await fetchSupabaseData();
      addToast({
        type: 'success',
        title: 'Marked as Picked Up',
        message: 'Waiting for donor to confirm handover.',
      });
      return;
    }
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId ? { ...d, status: 'Picked Up', pickedUpAt: now } : d
      ),
    }));
    addToast({
      type: 'success',
      title: 'Marked as Picked Up',
      message: 'Waiting for donor to confirm handover.',
    });
  };

  const confirmHandover = async (donationId: string, otp?: string): Promise<boolean> => {
    const now = new Date().toISOString();
    const target = state.donations.find((d) => d.id === donationId);

    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { data, error } = await supabase.rpc('verify_pickup_handover', {
        p_donation_id: donationId,
        p_otp: otp?.trim() ?? '',
      });

      if (error || !data) {
        addToast({
          type: 'error',
          title: 'Invalid pickup OTP',
          message: error?.message || 'Could not confirm handover. Check the 4-digit OTP.',
        });
        return false;
      }

      await fetchSupabaseData();
      addToast({
        type: 'success',
        title: 'Handover confirmed',
        message: '4-digit OTP verified. Donation marked as Completed!',
      });
      return true;
    }

    if (target?.pickupOtp && target.pickupOtp !== otp?.trim()) {
      addToast({
        type: 'error',
        title: 'Invalid pickup OTP',
        message: 'Please enter the exact 4-digit pickup code shown to the NGO.',
      });
      return false;
    }

    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId
          ? { ...d, status: 'Completed', collectedAt: now, completedAt: now }
          : d
      ),
    }));
    addToast({
      type: 'success',
      title: 'Handover confirmed',
      message: 'Donation marked as Completed. You can now leave feedback.',
    });
    return true;
  };

  const submitFeedback = async (
    donationId: string,
    role: 'donor' | 'ngo',
    feedback: string
  ) => {
    const trimmed = feedback.trim();
    if (!trimmed) return;
    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const updatePayload =
        role === 'donor' ? { donor_feedback: trimmed } : { ngo_feedback: trimmed };
      const { error } = await supabase
        .from('donations')
        .update(updatePayload)
        .eq('id', donationId);

      if (error) {
        addToast({
          type: 'error',
          title: 'Could not save feedback',
          message: error.message,
        });
        return;
      }

      await fetchSupabaseData();
      addToast({
        type: 'success',
        title: 'Feedback saved',
        message: 'Thank you for sharing your pickup feedback.',
      });
      return;
    }
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId
          ? role === 'donor'
            ? { ...d, donorFeedback: trimmed }
            : { ...d, ngoFeedback: trimmed }
          : d
      ),
    }));
    addToast({
      type: 'success',
      title: 'Feedback saved',
      message: 'Thank you for sharing your pickup feedback.',
    });
  };

  const acceptDirectOffer = async (donationId: string) => {
    const ngo = state.currentUser;
    if (!ngo) return;
    if (isSupabaseConfigured && supabase && !isDemoUser(ngo)) {
      const { data, error } = await supabase.rpc('respond_direct_offer', {
        p_donation_id: donationId,
        p_accept: true,
      });

      if (error || !data) {
        addToast({
          type: 'error',
          title: 'Could not accept offer',
          message: error?.message || 'This offer is no longer available.',
        });
        return;
      }

      await fetchSupabaseData();
      addToast({
        type: 'success',
        title: 'Donation accepted',
        message: 'Food is now Reserved for your NGO.',
      });
      return;
    }
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: 'Reserved',
              claimedById: ngo.id,
              claimedByOrg: ngo.organizationName,
              claimedAt: now,
              pickupOtp: String(Math.floor(1000 + Math.random() * 9000)),
            }
          : d
      ),
      notifications: [
        {
          id: `notif-${Date.now()}-dir-acc`,
          role: 'donor',
          title: 'Direct Offer Accepted',
          message: `${ngo.organizationName} accepted your direct donation offer.`,
          read: false,
          createdAt: now,
        },
        ...(prev.notifications ?? []),
      ],
    }));
    addToast({
      type: 'success',
      title: 'Donation accepted',
      message: 'Food is now Reserved for your NGO.',
    });
  };

  const rejectDirectOffer = async (donationId: string) => {
    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      const { data, error } = await supabase.rpc('respond_direct_offer', {
        p_donation_id: donationId,
        p_accept: false,
      });

      if (error || !data) {
        addToast({
          type: 'error',
          title: 'Could not decline offer',
          message: error?.message || 'This offer is no longer available.',
        });
        return;
      }

      await fetchSupabaseData();
      addToast({
        type: 'info',
        title: 'Offer declined',
        message: 'You declined the direct donation offer.',
      });
      return;
    }
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === donationId ? { ...d, status: 'Rejected' } : d
      ),
      notifications: [
        {
          id: `notif-${Date.now()}-dir-rej`,
          role: 'donor',
          title: 'Direct Offer Declined',
          message: 'The selected NGO declined your direct donation offer.',
          read: false,
          createdAt: now,
        },
        ...(prev.notifications ?? []),
      ],
    }));
    addToast({
      type: 'info',
      title: 'Offer declined',
      message: 'You declined the direct donation offer.',
    });
  };

  const markAllNotificationsRead = (role: AccountType) => {
    setState((prev) => ({
      ...prev,
      notifications: (prev.notifications ?? []).map((n) =>
        n.role === role ? { ...n, read: true } : n
      ),
    }));

    if (isSupabaseConfigured && supabase && state.currentUser && !isDemoUser(state.currentUser)) {
      void supabase
        .from('notifications')
        .update({ read: true })
        .eq('recipient_id', state.currentUser.id)
        .eq('role', role)
        .eq('read', false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser: state.currentUser,
        donations: state.donations,
        claimRequests: state.claimRequests ?? [],
        notifications: state.notifications ?? [],
        partnerNgos,
        registeredUsers: state.registeredUsers,
        toasts,
        isLoading,
        isAuthReady,
        isDatabaseConnected: isSupabaseConfigured && !isDemoUser(state.currentUser),
        login,
        demoLogin,
        resetPassword,
        register,
        logout,
        updateProfile,
        addDonation,
        updateDonation,
        claimDonation,
        requestClaim,
        cancelClaimRequest,
        acceptClaimRequest,
        rejectClaimRequest,
        markPickedUp,
        confirmHandover,
        submitFeedback,
        acceptDirectOffer,
        rejectDirectOffer,
        markAllNotificationsRead,
        markCollected,
        cancelDonation,
        addToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
